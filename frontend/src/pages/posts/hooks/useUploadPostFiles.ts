import { useState } from "react";
import axios from "axios";

import type {
	PostFileUpload,
	UploadedPostFile,
	UploadProgress,
} from "../types/post";

interface UploadFileResponse {
	savedFile: UploadedPostFile;
}

const API_URL = "http://localhost:3000";

export function useUploadPostFiles(accessToken: string | null) {
	const [uploads, setUploads] = useState<PostFileUpload[]>([]);
	const [isUploading, setIsUploading] = useState(false);

	//update one file without changing the other files.
	function updateUpload(localId: string, updates: Partial<PostFileUpload>)
	{
		setUploads((previous) =>
			previous.map((item) =>
				item.localId === localId ? { ...item, ...updates } : item
		)
		);
	}

	//add selected files to our local upload list.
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
	async function uploadSingleFile(item: PostFileUpload): Promise<UploadedPostFile | null>
	{
		if (!accessToken) {
			updateUpload(item.localId, {
				status: "failed",
				error: "You must be logged in to upload files.",
			});
			return null;
		}

		updateUpload(item.localId, {
			status: "uploading",
			progress: 0,
			error: undefined,
		});

		const formData = new FormData();
		formData.append("file", item.file);

		try {
				const response = await axios.post<UploadFileResponse>(
				`${API_URL}/files`,
				formData,
				{
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},

					onUploadProgress: (event) => {
						if (event.total)
						{
							const percentage = Math.round(
								(event.loaded / event.total) * 100 );

							updateUpload(item.localId, {
								progress: percentage,
							});
						}
					},
				}
			);

			const uploadedFile = response.data.savedFile;

			updateUpload(item.localId, {
				status: "uploaded",
				progress: 100,
				uploadedFile: uploadedFile,
				error: undefined,
			});

			return uploadedFile;

		} catch (error) {
			let errorMessage = "Could not upload this file.";

			if (axios.isAxiosError(error)) {
				const serverMessage = error.response?.data?.message;

				if (Array.isArray(serverMessage)) {
					errorMessage = serverMessage.join(", ");
				} else if (typeof serverMessage === "string") {
					errorMessage = serverMessage;
				} else if (!error.response) {
					errorMessage = "Network error. Please check your connection.";
				}
			}

			updateUpload(item.localId, {
				status: "failed",
				error: errorMessage,
			});

			return null;
		}
	}

	// Upload every file that is still pending.

	async function uploadPendingFiles(): Promise<string[] | null>
	{
		if (isUploading) {
			return null;
		}

		if (!accessToken) {
			throw new Error("You must be logged in to upload files.");
		}

		if (uploads.some((item) => item.status === "failed")) {
			return null;
		}

		const pendingUploads = uploads.filter(
			(item) => item.status === "pending"
		);

		setIsUploading(true);

		try {

				const fileIds = uploads.filter((item) =>item.status === "uploaded" && item.uploadedFile).map((item) => item.uploadedFile!.id);

				//iploading  pending files one by one.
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



	async function retryFile(localId: string) {
		if (isUploading)
			return;

		const item = uploads.find(
		(upload) => upload.localId === localId
		);

		if (!item || item.status !== "failed")
			return;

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
		if (isUploading) {
			throw new Error("Wait until the upload finishes before removing files.");
		}

		const item = uploads.find(
		(upload) => upload.localId === localId
		);

		if (!item)
			return;

		if (item.uploadedFile) {
			if (!accessToken) {
				throw new Error("You must be logged in to remove uploaded files.");
			}

			await axios.delete(
				`${API_URL}/files/${item.uploadedFile.id}`,
				{
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
				}
			);
		}

		setUploads((previous) =>
			previous.filter((upload) => upload.localId !== localId)
		);
	}


	function resetUploads() {
		setUploads([]);
	}


	const uploadProgress: UploadProgress = Object.fromEntries(
		uploads.map((item) => [item.localId, item.progress])
	);

	//get the database IDs of files that uploaded successfully.
	const uploadedFileIds = uploads
		.filter((item) => item.uploadedFile)
		.map((item) => item.uploadedFile!.id);

	const hasFailedUploads = uploads.some(
		(item) => item.status === "failed"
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
