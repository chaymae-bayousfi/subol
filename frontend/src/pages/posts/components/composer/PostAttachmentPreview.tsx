import { useEffect, useMemo } from "react";
import type { PostFileUpload } from "../../types/post";

interface PostAttachmentPreviewProps {
	upload: PostFileUpload;
	onRemove: (localId: string) => void;
	onRetry: (localId: string) => void;
}

export default function PostAttachmentPreview({
		upload,
		onRemove,
		onRetry,
	}: PostAttachmentPreviewProps) {

	const isImage = upload.file.type.startsWith("image/");

	const previewUrl = useMemo(() => {
		if (!isImage)
			return null;

		return URL.createObjectURL(upload.file);
	}, [upload.file, isImage]);

	useEffect(() => {
		if (!previewUrl)
			return;

		return () => {
			URL.revokeObjectURL(previewUrl);
		};
	}, [previewUrl]);

	return (
		<div className="flex min-w-0 items-start gap-2 rounded-xl border border-[#323534] bg-[#191c1b] p-2 sm:items-center sm:gap-3 sm:p-3">
			{/* File preview */}
			{isImage && previewUrl ? (
				<img
					src={previewUrl}
					alt={upload.file.name}
					className="h-12 w-12 shrink-0 rounded-lg object-cover sm:h-16 sm:w-16"
				/>
			) : (
				<div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#282b29] text-sm font-semibold text-[#accfb6]">
					{upload.file.type === "application/pdf" ? "PDF" : "FILE"}
				</div>
			)}

			{/* File information */}
			<div className="min-w-0 flex-1">
				<p className="break-all text-xs font-medium text-[#e1e3e1] sm:break-normal sm:text-sm sm:truncate">
					{upload.file.name}
				</p>

				<p className="text-xs text-[#a0a5a1]">
					{(upload.file.size / 1024 / 1024).toFixed(2)} MB
				</p>

				{/* Upload progress */}
				{upload.status === "uploading" && (
					<div className="mt-2">
					<div className="h-1.5 overflow-hidden rounded-full bg-[#323534]">
						<div
						className="h-full rounded-full bg-[#accfb6] transition-all"
						style={{ width: `${upload.progress}%` }}
						/>
					</div>

					<p className="mt-1 text-xs text-[#a0a5a1]">
						Uploading... {upload.progress}%
					</p>
					</div>
				)}

				{upload.status === "uploaded" && (
					<p className="mt-1 text-xs text-[#accfb6]">
					Uploaded successfully
					</p>
				)}

				{upload.status === "pending" && (
					<p className="mt-1 text-xs text-[#a0a5a1]">
					Waiting to upload
					</p>
				)}

				{upload.status === "failed" && (
					<div className="mt-1">
					<p className="text-xs text-red-400">
						{upload.error || "Upload failed"}
					</p>

					<button
						type="button"
						onClick={() => onRetry(upload.localId)}
						className="mt-1 text-xs font-medium text-[#ffb68c] hover:underline"
					>
						Retry upload
					</button>
					</div>
				)}
			</div>

			{/* Remove button */}
			<button
				type="button"
				onClick={() => onRemove(upload.localId)}
				disabled={upload.status === "uploading"}
				className="shrink-0 rounded-lg p-2 text-[#a0a5a1] hover:bg-[#323534] hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
				aria-label={`Remove ${upload.file.name}`}
				title="Remove file"
			>
				✕
			</button>
			</div>
		);
}
