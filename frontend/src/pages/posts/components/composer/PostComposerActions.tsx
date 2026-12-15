
interface PostComposerActionsProps {
	onSubmit: () => void;
	disabled?: boolean;
	isSubmitting: boolean;
	isUploading: boolean;
	hasContent: boolean;
	hasFailedUploads: boolean;
}

export default function PostComposerActions({
	onSubmit,
	disabled = false,
	isSubmitting,
	isUploading,
	hasContent,
	hasFailedUploads,
}: PostComposerActionsProps) {

	const isDisabled = disabled || isSubmitting || isUploading || hasFailedUploads || !hasContent;

	let buttonText = "Publish post";

	if (isSubmitting)
	{
		buttonText = "Publishing...";
	} else if (isUploading)
	{
		buttonText = "Uploading files...";
	} else if (hasFailedUploads)
	{
		buttonText = "Retry failed uploads";
	}

	return (
		<div className="flex w-full items-center justify-end border-t border-[#323534] pt-4">
			<button
				type="button"
				onClick={onSubmit}
				disabled={isDisabled}
				className="w-full rounded-lg bg-[#accfb6] px-5 py-2.5 text-sm font-semibold text-[#111413] transition hover:bg-[#bddbc5] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
			>
			{buttonText}
			</button>
		</div>
	);
}
