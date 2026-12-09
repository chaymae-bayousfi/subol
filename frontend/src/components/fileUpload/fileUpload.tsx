

interface UploadProgressProps {
	progress: number;
	label?: string;
}

export default function UploadProgress({
	progress,
	label = "Uploading...",
}: UploadProgressProps) {
	return (
			<div className="mt-3 w-full" >
				<div className="mb-1 flex justify-between text-xs text-[#8c928c]">
					<span>{label}</span>
					<span>{progress}%</span>
				</div>

				<div className="h-2 w-full overflow-hidden rounded-full bg-[#282b29]">
					<div
						className="h-full rounded-full bg-[#accfb6] transition-all duration-200"
						style={{ width: `${progress}%` }}
						/>
				</div>
			</div>
	);
}
