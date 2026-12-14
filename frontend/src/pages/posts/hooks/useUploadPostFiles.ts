import { useState } from "react";
import { useAuth } from "@/context/useAuth";

import type {
	PostFileUpload,
	UploadedPostFile,
	UploadProgress,
} from "../types/post";

interface UploadFileResponse {
	savedFile: UploadedPostFile;
}

export function useUploadPostFiles() {
	const { apiFetch, apiUpload } = useAuth();

	const [uploads, setUploads] = useState<PostFileUpload[]>([]);
	const [isUploading, setIsUploading] = useState(false);

	//update one file without changing the others.
	function updateUpload(
		localId: string,
		updates: Partial<PostFileUpload>,
	) {
		setUploads((previous) =>
			previous.map((item) =>
				item.localId === localId ? { ...item, ...updates } : item,
			),
		);
	}

	//add the  selected files to the local upload list.
	function addFiles(files: File[]) {
		const newUploads: PostFileUpload[] = files.map((file) => ({
			localId: crypto.randomUUID(),
			file,
			progress: 0,
			status: "pending",
		}));

		setUploads((previous) => [...previous, ...newUploads]);
	}

	//upload one file to the backend.
	async function uploadSingleFile(
		item: PostFileUpload,
		): Promise<UploadedPostFile | null> {
			updateUpload(item.localId, {
				status: "uploading",
				progress: 0,
				error: undefined,
			});

			const formData = new FormData();
			formData.append("file", item.file);

			try {
				const response = await apiUpload<UploadFileResponse>(
					"/files",
					formData,
					{
						onProgress: (progress) => {
							updateUpload(item.localId, { progress });
						},
					},
				);

				const uploadedFile = response.savedFile;

				updateUpload(item.localId, {
					status: "uploaded",
					progress: 100,
					uploadedFile,
					error: undefined,
				});

				return uploadedFile;
			} catch (error) {
				const errorMessage =
					error instanceof Error
						? error.message
						: "Could not upload this file.";

				updateUpload(item.localId, {
					status: "failed",
					error: errorMessage,
				});

				return null;
			}
		}

	//upload every file that is still pending.
	async function uploadPendingFiles(): Promise<string[] | null> {
		if (isUploading) {
			return null;
		}

		if (uploads.some((item) => item.status === "failed")) {
			return null;
		}

		const pendingUploads = uploads.filter(
			(item) => item.status === "pending",
		);

		setIsUploading(true);

		try {
				const fileIds = uploads
					.filter((item) =>
							item.status === "uploaded" && item.uploadedFile)
					.map((item) => item.uploadedFile!.id);

				//upload pending files one by one.
				for (const item of pendingUploads) 
				{
					const uploadedFile = await uploadSingleFile(item);

					if (!uploadedFile) {
						return null;
					}

					fileIds.push(uploadedFile.id);
				}

				return fileIds;
		} finally {
			setIsUploading(false);
		}
	}

	//retry one failed upload.
	async function retryFile(localId: string) 
	{
		if (isUploading)
		{
			return;
		}

		const item = uploads.find(
			(upload) => upload.localId === localId);

		if (!item || item.status !== "failed") 
		{
			return;
		}

		setIsUploading(true);

		try {
				await uploadSingleFile(item);
		} finally {
			setIsUploading(false);
		}
	}

	//remove a selected file.
	//if it was uploaded, also delete its temporary backend record.
	async function removeFile(localId: string) {
		if (isUploading)
		{
			throw new Error("Wait until the upload finishes before removing files.");
		}

		const item = uploads.find(
			(upload) => upload.localId === localId);

		if (!item) 
		{
			return;
		}

		if (item.uploadedFile) {
			const response = await apiFetch(`/files/${item.uploadedFile.id}`,
				{ method: "DELETE" },
			);

			if (!response.ok) 
			{
				throw new Error("Could not remove the uploaded file.");
			}
		}

		setUploads((previous) =>
			previous.filter((upload) => upload.localId !== localId),
		);
	}

	function resetUploads() {
		setUploads([]);
	}

	const uploadProgress: UploadProgress = Object.fromEntries(
		uploads.map((item) => [item.localId, item.progress]),
	);

	// Get the database IDs of successfully uploaded files.
	const uploadedFileIds = uploads
		.filter((item) => item.uploadedFile)
		.map((item) => item.uploadedFile!.id);

	const hasFailedUploads = uploads.some(
		(item) => item.status === "failed",
	);

	return {
		uploads,
		addFiles,
		uploadPendingFiles,
		retryFile,
		removeFile,
		resetUploads,
		uploadProgress,
		uploadedFileIds,
		isUploading,
		hasFailedUploads,
	};
}