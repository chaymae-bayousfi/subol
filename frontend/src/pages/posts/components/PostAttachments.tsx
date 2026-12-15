
import { useEffect,useMemo, useState } from "react";
import { getPostFile } from "../services/post.service";
import type { PostAttachment } from "../types/post";
import { useAuth } from "@/context/useAuth";

interface PostAttachmentsProps {
	postId: string;
	files: PostAttachment[];
	accessToken: string;
}

export default function PostAttachments({
		postId,
		files,
		accessToken,
	}: PostAttachmentsProps)
{
	const imageFiles = useMemo(
		() => files.filter((file) => file.mimeType.startsWith("image/")), [files]);

	const documentFiles = useMemo(
			() => files.filter((file) => !file.mimeType.startsWith("image/")),[files]);

	const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
	const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
	const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
	const {apiFetch} = useAuth();

	useEffect(() => {
		let cancelled = false;
		const createdUrls: string[] = [];

		async function loadImages() {
			const urls: Record<string, string> = {};
			const errors: Record<string, boolean> = {};

			await Promise.all(
				imageFiles.map(async (file) => {
					try {
						const blob = await getPostFile(
							postId,
							file.id,
							apiFetch
						);

						if (cancelled)
							return;

						const url = URL.createObjectURL(blob);
						createdUrls.push(url);
						urls[file.id] = url;
					} catch {
						errors[file.id] = true;
					}
				})
			);

			if (!cancelled) {
				setImageUrls(urls);
				setImageErrors(errors);
			}
		}

		loadImages();

		return () => {
			cancelled = true;
			createdUrls.forEach((url) => URL.revokeObjectURL(url));
		};
	}, [postId, imageFiles, apiFetch]);

	//close preview with Escape and navigate with arrow keys
	useEffect(() => {
		if (selectedIndex === null)
			return;

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setSelectedIndex(null);
			}

			if (event.key === "ArrowRight") {
				setSelectedIndex((previous) =>
					previous === null
					? null
					: (previous + 1) % imageFiles.length
				);
			}

			if (event.key === "ArrowLeft") {
				setSelectedIndex((previous) =>
					previous === null
					? null
					: (previous - 1 + imageFiles.length) % imageFiles.length
				);
			}
		}

		window.addEventListener("keydown", handleKeyDown);

		return () => {
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, [selectedIndex, imageFiles.length]);

	if (files.length === 0)
		return null;

	const visibleImages = imageFiles.slice(0, 4);

	return (
		<div className="mt-4 space-y-3">

			{/* Image gallery */}
			{imageFiles.length > 0 && (
				<div
					className={`grid w-full min-w-0 gap-2 ${
						imageFiles.length === 1 ? "grid-cols-1" : "grid-cols-2"
					}`}
				>
				{visibleImages.map((file, index) => {
					const url = imageUrls[file.id];
					const hasMore = index === 3 && imageFiles.length > 4;

					return (
						<button
							key={file.id}
							type="button"
							disabled={!url || !!imageErrors[file.id]}
							onClick={() => setSelectedIndex(index)}
							className={`relative min-w-0 overflow-hidden rounded-xl bg-[#0c0f0e] ${
								imageFiles.length === 1
									? "aspect-video"
									: "aspect-square"
							}`}
						>
							{url ? (
								<img
									src={url}
									alt={file.originalName}
									className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
								/>
								) : (
								<div className="flex h-full items-center justify-center text-sm text-[#8c928c]">
									{imageErrors[file.id]
									? "Image unavailable"
									: "Loading image..."}
								</div>
							)}

							{hasMore && url && (
							<div className="absolute inset-0 flex items-center justify-center bg-black/60 text-2xl font-semibold text-white">
								+{imageFiles.length - 4}
							</div>
							)}
						</button>
					);
				})}
				</div>
			)}

			{/* Documents */}
			{documentFiles.length > 0 && (
				<div className="flex min-w-0 flex-col gap-2">
					{documentFiles.map((file) => (
						<PostAttachmentItem
							key={`${postId}-${file.id}`}
							postId={postId}
							file={file}
							accessToken={accessToken}
						/>
					))}
				</div>
			)}

		{/* Image preview */}
		{selectedIndex !== null && imageUrls[imageFiles[selectedIndex]?.id] && (
			<div
				className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2 sm:p-4"
				onClick={() => setSelectedIndex(null)}
			>
			{/* Close button */}
					<button
						type="button"
						onClick={() => setSelectedIndex(null)}
						className="absolute right-3 top-3 z-10 rounded-full bg-black/50 p-2 text-2xl text-white hover:text-[#ffb68c] sm:right-5 sm:top-5 sm:text-3xl"
					>
					&times;
				</button>

			{/* Previous arrow button */}
			{imageFiles.length > 1 && (
				<button
					type="button"
					onClick={(event) => {
						event.stopPropagation();
						setSelectedIndex(
						(selectedIndex - 1 + imageFiles.length) %
							imageFiles.length
						);
					}}
					className="absolute left-2 z-10 rounded-full bg-[#323534]/90 px-3 py-2 text-xl text-white hover:bg-[#454a47] sm:left-4 sm:px-4 sm:text-2xl"
					aria-label="Previous image"
					>
					&#8249;
				</button>
			)}

			{/* Selected image */}
				<img
					src={imageUrls[imageFiles[selectedIndex].id]}
					alt={imageFiles[selectedIndex].originalName}
					onClick={(event) => event.stopPropagation()}
					className="max-h-[80vh] max-w-[90vw] rounded-lg object-contain sm:max-h-[85vh] sm:max-w-[85vw]"
				/>

			{/* Next arrow button */}
			  {imageFiles.length > 1 && (
				<button
					type="button"
					onClick={(event) => {
						event.stopPropagation();
						setSelectedIndex(
						(selectedIndex + 1) % imageFiles.length
						);
					}}
					className="absolute right-2 z-10 rounded-full bg-[#323534]/90 px-3 py-2 text-xl text-white hover:bg-[#454a47] sm:right-4 sm:px-4 sm:text-2xl"
					aria-label="Next image"
				>
				&#8250;
				</button>
			)}

			{/* Image counter */}
			<p className="absolute bottom-5 text-sm text-white">
				{selectedIndex + 1} / {imageFiles.length}
			</p>
			</div>
		)}
		</div>
	);
}

//handle PDFs and other non-image attachments
interface PostAttachmentItemProps {
	postId: string;
	file: PostAttachment;
	accessToken: string;
}

function PostAttachmentItem({
	postId,
	file,
	accessToken,
}: PostAttachmentItemProps) {
	const [fileUrl, setFileUrl] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const {apiFetch} = useAuth();

	useEffect(() => {
		let cancelled = false;
		let objectUrl: string | null = null;

		async function loadFile() {
			try {
				const blob = await getPostFile(postId, file.id, apiFetch);

				if (cancelled)
					return;

				objectUrl = URL.createObjectURL(blob);
				setFileUrl(objectUrl);
			} catch {
				if (!cancelled)
					setError(true);
			} finally {
				if (!cancelled)
					setLoading(false);
			}
	}

	loadFile();

	return () => {
		cancelled = true;

		if (objectUrl) {
			URL.revokeObjectURL(objectUrl);
		}
	};
	}, [postId, file.id, accessToken, apiFetch]);

	if (loading) {
		return <p className="text-sm text-[#8c928c]">Loading attachment...</p>;
	}

	if (error || !fileUrl) {
		return (
			<p className="text-sm text-[#ffb68c]">
			Could not load this attachment.
			</p>
		);
	}

	return (
		<a
			href={fileUrl}
			target="_blank"
			rel="noopener noreferrer"
			download={
				file.mimeType === "application/pdf"
					? undefined
					: file.originalName
			}
			className="flex min-w-0 items-center gap-3 rounded-xl border border-[#323534] bg-[#191c1b] p-3 text-[#e1e3e1] hover:bg-[#282b29]"
		>
			<span className="min-w-0 flex-1 break-words text-sm font-medium">
				{file.originalName}
			</span>

			<span className="shrink-0 text-xs text-[#accfb6]">
				Open file
			</span>
		</a>
	);
}
