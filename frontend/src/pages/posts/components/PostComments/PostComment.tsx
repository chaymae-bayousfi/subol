
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Send, Pencil, Trash2, X, Check } from "lucide-react";

import type { PostComment } from "../../types/post";

import {
		getPostComments,
		createPostComment,
		updatePostComment,
		deletePostComment,
} from "../../services/post.service";
import { toast } from "sonner";

import ConfirmDeleteModal from "@/components/ui/DeleteConfirm";
import { Link } from "react-router-dom";
import type { Post } from "../../types/post";

interface PostCommentsProps {
	post: Post;
	postId: string;
	accessToken: string;
	currentUserId: string;
	onCommentAdded: () => void;
	onCommentRemoved: () => void;
}

const API_URL = "http://localhost:3000";
const COMMENTS_LIMIT = 10;

export default function PostComments({
			post,
			postId,
			accessToken,
			currentUserId,
			onCommentAdded,
			onCommentRemoved,
	}: PostCommentsProps) {

		const [comments, setComments] = useState<PostComment[]>([]);
		const [content, setContent] = useState("");

		const [isLoading, setIsLoading] = useState(true);
		const [isSubmitting, setIsSubmitting] = useState(false);

		const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
		const [editedContent, setEditedContent] = useState("");
		const [isSaving, setIsSaving] = useState(false);

		const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

		const [error, setError] = useState<string | null>(null);
		const [commentToDelete, setCommentToDelete] = useState<string | null>(null);

		const [nextCursor, setNextCursor] = useState<string | null>(null);
		const [hasNextPage, setHasNextPage] = useState(false);
		const [isLoadingMore, setIsLoadingMore] = useState(false);

		const [reloadTrigger, setReloadTrigger] = useState(0);


		function sortComments(commentsToSort: PostComment[])
		{
			return [...commentsToSort].sort((a, b) => {
				const dateDifference =
					new Date(a.createdAt).getTime() -
					new Date(b.createdAt).getTime();

				if (dateDifference !== 0) {
					return dateDifference;
				}

				return a.id.localeCompare(b.id);
			});
		}

		// fetching the first batch of comments
		useEffect(() => {
			let cancelled = false;

				async function fetchInitialComments() {
					try {
							setIsLoading(true);
							setError(null);

							setComments([]);
							setNextCursor(null);
							setHasNextPage(false);

							const result = await getPostComments(postId,accessToken,undefined,COMMENTS_LIMIT);
							if (cancelled)
								return;

							setComments(result.data);
							setNextCursor(result.pagination.nextCursor);
							setHasNextPage(result.pagination.hasNextPage);

					} catch (error) {
						if (!cancelled)
						{
							const message = error instanceof Error ? error.message : "Could not load comments.";
							setError(message);
							toast.error(message);
						}
					} finally {
						if (!cancelled) {
							setIsLoading(false);
						}
					}
				}

			fetchInitialComments();

			return () => {
				cancelled = true;
			};

		}, [postId, accessToken, reloadTrigger]);


		async function handleLoadMoreComments() {
			if (!nextCursor || !hasNextPage || isLoadingMore)
			{
				return;
			}

			try {
					setIsLoadingMore(true);
					setError(null);

					const result = await getPostComments(postId,accessToken,nextCursor,COMMENTS_LIMIT);

					setComments((previousComments) => {
						const combinedComments = [
							...previousComments,
							...result.data,
						];

						//prevent duplicate comments.
						const uniqueComments = Array.from(
							new Map(combinedComments.map((comment) => [
									comment.id,
									comment,
								]),
							).values(),
						);
						return sortComments(uniqueComments);
					});

					setNextCursor(result.pagination.nextCursor);
					setHasNextPage(result.pagination.hasNextPage);

			} catch (error) {
				setError(error instanceof Error ? error.message : "Could not load more comments.");
			} finally {
				setIsLoadingMore(false);
			}
		}

		//add a comment.
		async function handleSubmit(event: FormEvent<HTMLFormElement>)
		{
			event.preventDefault();

			const trimmedContent = content.trim();

			if (!trimmedContent || isSubmitting)
			{
				return;
			}

			try {
					setIsSubmitting(true);
					setError(null);

					const result = await createPostComment(postId,trimmedContent,accessToken);

					setComments((previousComments) => {
						const updatedComments = [
							...previousComments,
							result.comment,
						];

						const uniqueComments = Array.from(
							new Map(
								updatedComments.map((comment) => [
									comment.id,
									comment,
								]),
							).values(),
						);

						return sortComments(uniqueComments);
					});

					setContent("");
					onCommentAdded();
					toast.success("Comment added successfully");

			} catch (error) {
				const message = error instanceof Error ? error.message: "Could not add comment.";
				toast.error(message);
			} finally {
				setIsSubmitting(false);
			}
		}

		function startEditing(comment: PostComment)
		{
			setEditingCommentId(comment.id);
			setEditedContent(comment.content);
			setError(null);
		}

		function cancelEditing()
		{
			setEditingCommentId(null);
			setEditedContent("");
		}

		async function handleUpdate(commentId: string)
		{
			const trimmedContent = editedContent.trim();
			if (!trimmedContent || isSaving)
			{
				return;
			}

			try {
					setIsSaving(true);
					setError(null);

					await updatePostComment(postId, commentId,trimmedContent,accessToken);

					setComments((previousComments) =>
						previousComments.map((comment) =>
							comment.id === commentId
								? { ...comment, content: trimmedContent }
								: comment,
						),
					);

					cancelEditing();
					toast.success("Comment updated successfully!");

			} catch (error) {
				const message = error instanceof Error ? error.message: "Could not update comment.";
				setError(message);
				toast.error(message);
			} finally {
				setIsSaving(false);
			}
		}

		async function handleDelete() {
			if (!commentToDelete || deletingCommentId)
			{
				return;
			}

			const commentId = commentToDelete;

			try {
					setDeletingCommentId(commentId);
					setError(null);

					await deletePostComment(postId,commentId,accessToken);

					setComments((previousComments) =>
						previousComments.filter(
							(comment) => comment.id !== commentId,
						),
					);

					onCommentRemoved();

					setCommentToDelete(null);
					toast.success("Comment deleted successfully!");

					if (commentId === nextCursor) {
						setReloadTrigger((previous) => previous + 1);
					}

			} catch (error) {
				const message = error instanceof Error? error.message: "Could not delete comment.";
				setError(message);
				toast.error(message);
			} finally {
				setDeletingCommentId(null);
			}
		}

		return (
				<div className="mt-4 border-t border-[#323534] pt-4">

					<h3 className="mb-3 text-sm font-medium text-[#e1e3e1]">
						Comments
					</h3>

					{isLoading ? (
						<p className="text-sm text-[#8c928c]">
							Loading comments...
						</p>
					) : comments.length === 0 ? (
						<p className="mb-4 text-sm text-[#8c928c]">
							No comments yet. Be the first to comment!
						</p>
					) : (
						<div className="mb-4 space-y-4">

							{comments.map((comment) => {
								const userName =
									comment.user.profile?.userName || "Unknown user";

								const isCommentAuthor = comment.userId === currentUserId;

								const isTripCreator = Boolean(post.tripId) && post.trip?.creatorId === currentUserId;

								const canDeleteComment = isCommentAuthor || isTripCreator;
								const canEditComment = isCommentAuthor;

								const isEditing =
									editingCommentId === comment.id;

								return (
									<div key={comment.id} className="flex gap-3">

										{/* User avatar */}
										<div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#323534] text-sm text-[#accfb6]">

											{comment.user.profile?.avatarUrl ? (
												<img
													src={ comment.user.profile?.avatarUrl.startsWith("http")
														? comment.user.profile?.avatarUrl
														:	`${API_URL}${comment.user.profile.avatarUrl}`
														}
													alt={`${userName}'s avatar`}
													className="h-full w-full object-cover"
												/>
											) : (
												userName.charAt(0).toUpperCase()
											)}

										</div>

										{/* Comment content */}
										<div className="min-w-0 flex-1 rounded-xl bg-[#282b29] px-3 py-2">

											<div className="flex items-center justify-between gap-2">

												<Link
													to={
														comment.userId === currentUserId
														? post.tripId
															? `/profile?tripId=${post.tripId}`
															: "/profile"
														: post.tripId
															? `/users/${comment.userId}?tripId=${post.tripId}`
															: `/users/${comment.userId}`}
													className="group inline-flex items-center rounded-sm text-sm font-semibold tracking-wide text-[#e1e3e1] transition-colors duration-200 hover:text-[#accfb6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#accfb6]/60"
												>
													{userName}
												</Link>

									{!isEditing && (canEditComment || canDeleteComment) && (
										<div className="flex items-center gap-2">
											{/* Only the comment author can edit */}
											{canEditComment && (
												<button
													type="button"
													onClick={() => startEditing(comment)}
													className="text-[#8c928c] hover:text-[#accfb6]"
													aria-label="Edit comment"
													title="Edit comment"
												>
													<Pencil size={15} />
												</button>
											)}

											{/* Comment author OR trip creator can delete it */}
											{canDeleteComment && (
												<button
													type="button"
													onClick={() => {
														setError(null);
														setCommentToDelete(comment.id);
													}}
													className="text-[#8c928c] hover:text-red-400"
													aria-label="Delete comment"
													title={
														isTripCreator && !isCommentAuthor
															? "Delete participant's comment"
															: "Delete comment"
													}
												>
													<Trash2 size={15} />
												</button>
											)}

										</div>
									)}
											</div>

											{/* Editing mode */}
											{isEditing ? (
												<div className="mt-2">

													<textarea
														value={editedContent}
														onChange={(event) =>
															setEditedContent(event.target.value)
														}
														maxLength={1000}
														rows={2}
														className="w-full resize-y rounded-lg border border-[#323534] bg-[#191c1b] p-2 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
													/>

													<div className="mt-2 flex justify-end gap-2">

														<button
															type="button"
															onClick={cancelEditing}
															disabled={isSaving}
															className="flex items-center gap-1 text-xs text-[#8c928c] hover:text-[#e1e3e1]"
														>
															<X size={14} />
															Cancel
														</button>

														<button
															type="button"
															onClick={() => handleUpdate(comment.id)}
															disabled={!editedContent.trim() || isSaving}
															className="flex items-center gap-1 text-xs text-[#accfb6] hover:text-[#c0dcc8] disabled:opacity-50"
														>
															<Check size={14} />
															{isSaving ? "Saving..." : "Save"}
														</button>

													</div>
												</div>
											) : (
												<p className="mt-4 min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] text-[#e1e3e1]">
													{comment.content}
												</p>
											)}

											<p className="mt-2 text-xs text-[#8c928c]">
												{new Date(comment.createdAt).toLocaleString()}
											</p>

										</div>
									</div>
								);
							})}

						</div>
					)}

					{/* Load more comments */}
					{hasNextPage && !isLoading && (
						<div className="mb-4 flex justify-center">

							<button
								type="button"
								onClick={handleLoadMoreComments}
								disabled={isLoadingMore}
								className="rounded-full border border-[#323534] px-4 py-2 text-sm font-medium text-[#accfb6] transition-colors hover:bg-[#282b29] disabled:cursor-not-allowed disabled:opacity-50"
							>
								{isLoadingMore
									? "Loading comments..."
									: comments.length <= COMMENTS_LIMIT
										? "View all comments"
										: "Load more comments"}
							</button>

						</div>
					)}

					{/* Error message */}
					{error && (
						<p className="mb-3 text-sm text-red-400">
							{error}
						</p>
					)}

					{/* Retry initial request */}
					{error && comments.length === 0 && !isLoading && (
						<button
							type="button"
							onClick={() => setReloadTrigger((previous) => previous + 1)}
							className="mb-3 text-sm text-[#accfb6] hover:underline"
						>
							Try again
						</button>
					)}

					{/* Delete confirmation */}
					{commentToDelete && (
						<ConfirmDeleteModal
							title="Delete comment?"
							message="Are you sure you want to delete this comment? This action cannot be undone."
							isDeleting={deletingCommentId === commentToDelete}
							error={error}
							onConfirm={handleDelete}
							onCancel={() => {
								if (!deletingCommentId) {
									setCommentToDelete(null);
									setError(null);
								}
							}}
						/>
					)}

					{/* Add comment form */}
					<form
						onSubmit={handleSubmit}
						className="flex items-center gap-2 border-t border-[#323534] pt-3"
					>

						<input
							type="text"
							value={content}
							onChange={(event) => setContent(event.target.value)}
							placeholder="Write a comment..."
							maxLength={1000}
							className="min-w-0 flex-1 rounded-xl border border-[#323534] bg-[#191c1b] px-3 py-2 text-sm text-[#e1e3e1] outline-none placeholder:text-[#777e78] focus:border-[#accfb6]"
						/>

						<button
							type="submit"
							disabled={!content.trim() || isSubmitting}
							className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#accfb6] text-[#111413] transition-colors hover:bg-[#c0dcc8] disabled:cursor-not-allowed disabled:opacity-40"
							aria-label="Send comment"
						>
							<Send size={17} />
						</button>

					</form>

				</div>
	);
}
