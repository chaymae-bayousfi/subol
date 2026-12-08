
import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { X, Upload, RotateCw, Trash2 } from "lucide-react";

import type { Post } from "../types/post";
import { updatePost } from "../services/post.service";
import { useUploadPostFiles } from "../hooks/useUploadPostFiles";

interface EditPostFormProps {
	post: Post;
	accessToken: string;
	onCancel: () => void;
	onSuccess: () => void | Promise<void>;
}

function EditPostForm({
	post,
	accessToken,
	onCancel,
	onSuccess,
}: EditPostFormProps) {
	const [content, setContent] = useState(post.content);
	const [removedFileIds, setRemovedFileIds] = useState<string[]>([]);
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);


	const {
		uploads,
		addFiles,
		uploadPendingFiles,
		retryFile,
		removeFile,
		resetUploads,
		isUploading,
	} = useUploadPostFiles(accessToken);


	const remainingFiles = post.files.filter(
		(file) => !removedFileIds.includes(file.id)
	);


	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const selectedFiles = Array.from(event.target.files ?? []);


		const availableSlots = 5 - remainingFiles.length - uploads.length;

		if (availableSlots <= 0) {
			setError("A post can have a maximum of 5 attachments.");
			event.target.value = "";
			return;
		}

		const filesToAdd = selectedFiles.slice(0, availableSlots);

		if (selectedFiles.length > availableSlots)
		{
			setError(`You can only add ${availableSlots} more file(s).`);
		} else
		{
			setError(null);
		}

		addFiles(filesToAdd);


		event.target.value = "";
	};



	// mark an existing attachment for removal.
	// It is not deleted from the database until Save is clicked.
	const handleRemoveExistingFile = (fileId: string) =>
	{
		setRemovedFileIds((previous) => [...previous, fileId]);
	};

	// remove a newly selected or uploaded temporary file.
	const handleRemoveNewFile = async (localId: string) => {
		await removeFile(localId);
	};

	// Clean up temporary uploads if the user cancels editing.
	const handleCancel = async () => {
	if (isUploading || isSaving)
		return;

		try {
			await Promise.all(
			uploads.map((upload) => removeFile(upload.localId)));
		} finally {
			resetUploads();
			onCancel();
		}
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

	if (isSaving || isUploading)
		return;

	setError(null);
	setIsSaving(true);

	try {
		//upload any new files that have not been uploaded yet.
		const newFileIds = await uploadPendingFiles();

		//if an upload failed, do not update the post.
		if (newFileIds === null) {
			setError("Some files could not be uploaded. Please retry them.");
			return;
		}

		//update the post text and its attachments.
		await updatePost(
			post.id,
			{
				content,
				fileIds: newFileIds,
				removeFileIds: removedFileIds,
			},
			accessToken
		);

		resetUploads();

		await onSuccess();
	} catch (err) {
		setError(err instanceof Error ? err.message : "Could not update the post.");
	} finally {
		setIsSaving(false);
	}
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="rounded-xl border border-[#323534] bg-[#1d201f] p-4 space-y-4"
		>
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-semibold text-[#e1e3e1]">
					Edit post
				</h3>

				<button
					type="button"
					onClick={handleCancel}
					disabled={isSaving || isUploading}
					className="rounded-full p-2 text-[#e1e3e1] hover:bg-[#323534] disabled:opacity-50"
					aria-label="Cancel editing"
				>
					<X size={20} />
				</button>
			</div>

			{/* Post text */}
			<textarea
				value={content}
				onChange={(event) => setContent(event.target.value)}
				placeholder="What's on your mind?"
				rows={4}
				className="w-full resize-y rounded-lg border border-[#323534] bg-[#111413] p-3 text-[#e1e3e1] outline-none focus:border-[#accfb6]"
			/>

			{/* Existing attachments */}
			{post.files.length > 0 && (
				<div className="space-y-2">
					<p className="text-sm font-medium text-[#e1e3e1]">
						Current attachments
					</p>

					{post.files.map((file) => {
						const isRemoved = removedFileIds.includes(file.id);

						return (
									<div
										key={file.id}
										className={`flex items-center justify-between rounded-lg bg-[#282b29] p-3 ${
											isRemoved ? "opacity-40" : ""
										}`}
									>
										<span className="truncate text-sm text-[#e1e3e1]">
											{file.originalName}
										</span>

										{isRemoved ? (
											<span className="text-xs text-[#ffb68c]">
												Will be removed
											</span>
										) : (
											<button
												type="button"
												onClick={() =>
													handleRemoveExistingFile(file.id)
												}
												className="ml-3 text-red-400 hover:text-red-300"
												aria-label={`Remove ${file.originalName}`}
											>
												<Trash2 size={18} />
											</button>
										)}
									</div>
								);
					})}
				</div>
			)}

			{/* Add new attachments */}
			<div className="space-y-2">
				<label className="flex cursor-pointer items-center gap-2 text-sm text-[#accfb6] hover:text-[#c3dfca]">
					<Upload size={18} />
					Add attachments

					<input
						type="file"
						multiple
						accept="image/jpeg,image/png,image/webp,application/pdf,text/plain"
						onChange={handleFileChange}
						disabled={isSaving || isUploading}
						className="hidden"
					/>
				</label>

				{uploads.map((upload) => (
					<div
						key={upload.localId}
						className="rounded-lg bg-[#282b29] p-3"
					>
						<div className="flex items-center justify-between gap-3">
							<span className="truncate text-sm text-[#e1e3e1]">
								{upload.file.name}
							</span>

							<div className="flex items-center gap-2">
								{upload.status === "failed" && (
									<button
										type="button"
										onClick={() => retryFile(upload.localId)}
										className="text-[#accfb6]"
										aria-label="Retry upload"
									>
										<RotateCw size={17} />
									</button>
								)}

								<button
									type="button"
									onClick={() =>
										handleRemoveNewFile(upload.localId)
									}
									disabled={isSaving}
									className="text-red-400 hover:text-red-300"
									aria-label="Remove new attachment"
								>
									<X size={18} />
								</button>
							</div>
						</div>

						{upload.status === "uploading" && (
							<div className="mt-2">
								<div className="h-1.5 overflow-hidden rounded-full bg-[#111413]">
									<div
										className="h-full rounded-full bg-[#accfb6]"
										style={{
											width: `${upload.progress}%`,
										}}
									/>
								</div>
								<p className="mt-1 text-xs text-[#a5aaa6]">
									Uploading: {upload.progress}%
								</p>
							</div>
						)}

						{upload.status === "uploaded" && (
							<p className="mt-1 text-xs text-[#accfb6]">
								Uploaded
							</p>
						)}

						{upload.status === "failed" && (
							<p className="mt-1 text-xs text-red-400">
								{upload.error || "Upload failed. Please retry."}
							</p>
						)}

						{upload.status === "pending" && (
							<p className="mt-1 text-xs text-[#a5aaa6]">
								Waiting to upload
							</p>
						)}
					</div>
				))}
			</div>

			{/* Error message */}
			{error && (
				<p className="text-sm text-red-400" role="alert">
					{error}
				</p>
			)}

			{/* Actions */}
			<div className="flex justify-end gap-3">
				<button
					type="button"
					onClick={handleCancel}
					disabled={isSaving || isUploading}
					className="rounded-lg px-4 py-2 text-sm text-[#e1e3e1] hover:bg-[#323534] disabled:opacity-50"
				>
					Cancel
				</button>

				<button
					type="submit"
					disabled={isSaving || isUploading}
					className="rounded-lg bg-[#accfb6] px-5 py-2 text-sm font-semibold text-[#111413] hover:bg-[#c3dfca] disabled:cursor-not-allowed disabled:opacity-50"
				>
					{isSaving ? "Saving..." : "Save changes"}
				</button>
			</div>
		</form>
		);
	}

export default EditPostForm;
