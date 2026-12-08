
import { useRef, useState } from "react";

import type {
	PostContext,
	CreatePostData,
	CreatedPost,
} from "../types/post";

import { createPost } from "../services/post.service";
import { useUploadPostFiles } from "../hooks/useUploadPostFiles";

interface UsePostComposerProps {
	context: PostContext;
	accessToken: string;
}

export function usePostComposer({
	context,
	accessToken,
}: UsePostComposerProps) {
	//post text
	const [content, setContent] = useState("");

	//post creation state
	const [isSubmitting, setIsSubmitting] = useState(false);

	//error message
	const [error, setError] = useState<string | null>(null);

	//prevent two submissions at almost the same time
	const isSubmittingRef = useRef(false);

	//file upload props
	const {
			uploads,
			addFiles,
			uploadPendingFiles,
			retryFile,
			removeFile,
			resetUploads,
			isUploading,
			hasFailedUploads,
	} = useUploadPostFiles(accessToken);

	// check if the post can be submitted
	const canSubmit = content.trim().length > 0 && !isSubmitting && !isUploading && !hasFailedUploads;

	async function submitPost(): Promise<CreatedPost | null>
	{
		if (isSubmittingRef.current || !canSubmit) {
			return null;
		}

		isSubmittingRef.current = true;
		setError(null);

		try {
				//upload pending files and get their database IDs.
				const fileIds = await uploadPendingFiles();

				// stop if any upload failed.
				if (fileIds === null)
				{
					setError("Some files could not be uploaded. Please retry them.");
					return null;
				}

				// prepare the post data.
				const postData: CreatePostData = {
					content: content.trim(),
					fileIds : fileIds,
				};

				if (context.type === "trip")
				{
					postData.tripId = context.id;
				}

				// create the post.
				setIsSubmitting(true);

				const createdPost = await createPost(postData, accessToken);

				// eeset after successful creation.
				setContent("");
				resetUploads();

				return createdPost;
		} catch (err) {
			const message = err instanceof Error ? err.message : "Something went wrong while creating the post.";
			setError(message);
			return null;
		} finally {
			setIsSubmitting(false);
			isSubmittingRef.current = false;
		}
	}

	return {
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
	};
}
