
import type { Post } from "../types/post";
import PostAttachments from "./PostAttachments";
import { useState } from "react";
import { Heart } from "lucide-react";
import { likePost, unlikePost, deletePost } from "../services/post.service";
import { MessageCircle , Pencil, MoreVertical, Trash2} from "lucide-react";
import PostComments from "./PostComments/PostComment";
import EditPostForm from "./EditPostForm";
import  ConfirmDeleteModal from "../../../components/ui/DeleteConfirm";

const API_URL = "http://localhost:3000";

interface PostCardProps{
	post: Post;
	accessToken : string;
	userId : string;
	onPostUpdated : () => void | Promise<void>;
	tripCreatorId? : string;
}




export default function PostCard({
	post,
	accessToken,
	userId,
	onPostUpdated,
	tripCreatorId
	} : PostCardProps)
{
	const [isLiked, setIsLiked] = useState(post.likedByMe);
	const [likesCount, setLikesCount] = useState(post._count.likes);
	const [isLiking, setIsLiking] = useState(false);
	const [likeError, setLikeError] = useState<string | null>(null);
	const [showComments, setShowComments] = useState(false);
	const [commentsCount, setCommentsCount] = useState(post._count.comments);

	const [showMenu, setShowMenu] = useState(false);
	const [isEditing, setIsEditing] = useState(false);

	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [deleteError, setDeleteError] = useState<string | null>(null);


	const isAuthor = userId === post.authorId;
	const isTripCreator =  tripCreatorId !== undefined && userId === tripCreatorId;
	const canDelete = isAuthor || isTripCreator;
	async function handleLike()
	{
		if (isLiking)
			return;

		setIsLiking(true);
		setLikeError(null);

		try {
				if (isLiked) {
						await unlikePost(post.id, accessToken);
						setIsLiked(false);
						setLikesCount((previous) => previous - 1);
				} else{
						await likePost(post.id, accessToken);
						setIsLiked(true);
						setLikesCount((previous) => previous + 1);
				}
		} catch (error) {
				setLikeError(error instanceof Error? error.message : "Something went wrong.");
		} finally {
			setIsLiking(false);
		}
}

	async function handleDeletePost()
	{
		setIsDeleting(true);
		setDeleteError(null);

		try {
				await deletePost(post.id, accessToken);

				setShowDeleteModal(false);
				await onPostUpdated();
			} catch (error) {
				setDeleteError(
					error instanceof Error
						? error.message
						: "Could not delete post."
				);
			} finally {
				setIsDeleting(false);
			}
	}



	return (
		<article className="rounded-2xl border border-[#323534] bg-[#1d201f] p-4">

				{isEditing ? (
				<EditPostForm
					post={post}
					accessToken={accessToken}
					onCancel={() => setIsEditing(false)}
					onSuccess={async () => {
						setIsEditing(false);
						await onPostUpdated();
					}}
				/>
			) : (

			<>



			{/* info of the creator of the post */}
			{/* the avatar of the creator and its name */}
			<div className="flex items-center justify-between">
				{/* Left side: avatar and user information */}
				<div className="flex items-center gap-3">
					<div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#323534]">
						{post.author.profile?.avatarUrl ? (
							<img
								src={`${API_URL}${post.author.profile.avatarUrl}`}
								alt={`${post.author.profile.userName}'s avatar`}
								className="h-full w-full object-cover"
							/>
						) : (
							<div className="flex h-full w-full items-center justify-center text-[#accfb6]">
								{post.author.profile?.userName?.charAt(0).toUpperCase() || "U"}
							</div>
						)}
					</div>

					<div>
						<p className="font-medium text-[#e1e3e1]">
							{post.author.profile?.userName || "Unknown user"}
						</p>

						<p className="text-xs text-[#8c928c]">
							{new Date(post.createdAt).toLocaleString()}
						</p>
					</div>
				</div>

				{canDelete && (
					<div className="relative">
						<button
							type="button"
							onClick={() => setShowMenu(previous => !previous)}
							className="rounded-full p-2 text-[#8c928c] hover:bg-[#282b29] hover:text-[#e1e3e1]"
							aria-label="Post options"
						>
							<MoreVertical size={20} />
						</button>

						{showMenu && (
							<div className="absolute right-0 top-full z-20 mt-2 w-40 rounded-xl border border-[#323534] bg-[#1d201f] p-1 shadow-lg">

								{isAuthor && (
									<button
										type="button"
										onClick={() => {
											setShowMenu(false);
											setIsEditing(true);
										}}
										className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#e1e3e1] hover:bg-[#282b29]"
									>
										<Pencil size={16} />
										Edit post
									</button>
								)}

								<button
									type="button"
									onClick={() => {
										setShowMenu(false);
										setDeleteError(null);
										setShowDeleteModal(true);
									}}
									className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-[#282b29]"
								>
									<Trash2 size={16} />
									Delete post
								</button>


							</div>
						)}
					</div>
				)}
			</div>
			{showDeleteModal && (
				<ConfirmDeleteModal
					title="Delete post?"
					message="Are you sure you want to delete this post? This action cannot be undone."
					isDeleting={isDeleting}
					error={deleteError}
					onConfirm={handleDeletePost}
					onCancel={() => {
						if (!isDeleting) {
							setShowDeleteModal(false);
							setDeleteError(null);
						}
					}}
				/>
			)}


			{/* post text content  */}
			<div className="mt-4 whitespace-pre-wrap text-[#e1e3e1]">
				{post.content}
			</div>

			{/* dispaly post attachment */}
			<PostAttachments  postId={post.id}
								files={post.files}
								accessToken={accessToken}
			/>


			{/* dispaly the count of comments and likes */}

			<div className="mt-4 flex items-center gap-4 border-t border-[#323534] pt-3 text-sm">

				<button
					type="button"
					onClick={handleLike}
					disabled={isLiking}
					className={`flex items-center gap-2 transition-colors disabled:opacity-50 ${
					isLiked
						? "text-[#ffb68c]"
						: "text-[#8c928c] hover:text-[#ffb68c]"
					}`}
				>
					<Heart
						size={18}
						fill={isLiked ? "currentColor" : "none"}
					/>

				<span>{likesCount} likes</span>
				</button>
				{/* comment section  */}
				<button
					type="button"
					onClick={() => setShowComments((previous) => !previous)}
					className="flex items-center gap-2 text-[#8c928c] transition-colors hover:text-[#accfb6]"
				>
				<MessageCircle size={18} />
				<span>{commentsCount} comments</span>
				</button>
			</div>

			{likeError && (
				<p className="mt-2 text-sm text-red-400">
					{likeError}
				</p>
			)}
			{showComments && (
				<PostComments
					postId={post.id}
					accessToken={accessToken}
					onCommentAdded={() => {
						setCommentsCount((previous) => previous + 1);
					}}
					currentUserId={userId}
					onCommentRemoved={() => {
						setCommentsCount((previous) => Math.max(0, previous - 1));
					}}
				/>
			)}

		</>
		)}

		</article>
	)

}
