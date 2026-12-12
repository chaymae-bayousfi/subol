import { useState } from "react";

import type {
	PostContext,
	CreatedPost,
} from "../../types/post";

import { usePostComposer } from "../../hooks/usePostComposer";

import PostContentInput from "./PostContentInput";
import PostFilePicker from "./PostFilePicker";
import PostAttachmentPreview from "./PostAttachmentPreview";
import PostComposerActions from "./PostComposerActions";
import {toast} from "sonner";

interface PostComposerProps {
	context: PostContext;
	accessToken: string;
	onPostCreated?: (post: CreatedPost) => void;
	initiallyExpanded?: boolean;
	onExpand?: () => void;
	userName?: string;
	avatarUrl?: string | null;
}

export default function PostComposer({
	context,
	accessToken,
	onPostCreated,
	initiallyExpanded = false,
	onExpand,
	userName= "You",
	avatarUrl,
}: PostComposerProps) {
	const {
		content,
		setContent,
		uploads,
		addFiles,
		retryFile,
		removeFile,
		submitPost,
		canSubmit,
		isSubmitting,
		isUploading,
		hasFailedUploads,
		error,
	} = usePostComposer({ context, accessToken });

	const [attachmentError, setAttachmentError] = useState<string | null>(null);
	const [isExpanded, setIsExpanded] = useState(initiallyExpanded);


	async function handleSubmit(){
		const createdPost = await submitPost();

		if (createdPost) {
			onPostCreated?.(createdPost);
			setIsExpanded(false);
			toast.success("Post created successfully!");
		}
	}

	async function handleRemoveFile(localId: string) {
		try {
				setAttachmentError(null);
				await removeFile(localId);
		} catch (err) {
			setAttachmentError(err instanceof Error ? err.message : "Could not remove this attachment.");
		}
	}

	const isDisabled = isSubmitting || isUploading;

	return (
		<>
			{!isExpanded ? (
				<section className="mb-6 flex w-full items-center gap-2">

					{avatarUrl ? (
						<img
							src={avatarUrl.startsWith("http")
									? avatarUrl
									: `http://localhost:3000${avatarUrl}`
							}
							alt="Your avatar"
							className="h-15 w-15 shrink-0 rounded-full border border-[#323534] object-cover"
							onError={(event) => {
								event.currentTarget.style.display = "none";
							}}
						/>
					) : (
						<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#282b29] text-sm font-medium text-[#accfb6]">
							{userName.charAt(0).toUpperCase() || "U"}
						</div>
					)}

					<button
						type="button"
						onClick={() => {
							if (onExpand) {
								onExpand();
							} else {
								setIsExpanded(true);
							}
						}}
						className="flex-1 rounded-full border border-[#323534] bg-[#191c1b] px-5 py-3 text-left text-sm text-[#8c928c] transition hover:border-[#accfb6] hover:bg-[#1d201f]"
					>
						Share something about this trip...
					</button>

				</section>
			) : (
				<section className="rounded-xl border border-[#323534] bg-[#1d201f] p-5">
					<div className="mb-4 flex items-center justify-between">
						<h2 className="text-lg font-serif text-[#e1e3e1]">
							Create a post
						</h2>

						<button
							type="button"
							onClick={() => setIsExpanded(false)}
							disabled={isDisabled}
							className="rounded-lg px-3 py-2 text-sm text-[#8c928c] transition hover:bg-[#282b29] hover:text-[#e1e3e1] disabled:opacity-50"
						>
							Close
						</button>
					</div>

					<PostContentInput
						content={content}
						onChange={setContent}
						disabled={isDisabled}
					/>

					<div className="mt-4">
						<PostFilePicker
							onFilesSelected={addFiles}
							currentFileCount={uploads.length}
							disabled={isDisabled}
						/>
					</div>

					{uploads.length > 0 && (
						<div className="mt-4 space-y-3">
							{uploads.map((upload) => (
								<PostAttachmentPreview
									key={upload.localId}
									upload={upload}
									onRemove={(localId) => {
										void handleRemoveFile(localId);
									}}
									onRetry={(localId) => {
										void retryFile(localId);
									}}
								/>
							))}
						</div>
					)}

					{(error || attachmentError) && (
						<p className="mt-3 text-sm text-red-400" role="alert">
							{attachmentError || error}
						</p>
					)}

					<div className="mt-5 flex justify-end">
						<PostComposerActions
							onSubmit={handleSubmit}
							disabled={!canSubmit}
							isSubmitting={isSubmitting}
							isUploading={isUploading}
							hasContent={content.trim().length > 0}
							hasFailedUploads={hasFailedUploads}
						/>
					</div>
				</section>
			)}
		</>
	);
}
