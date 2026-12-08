import { useState, useRef } from "react";

interface PostFilePickerProps {
	onFilesSelected: (files: File[]) => void;
	disabled?: boolean;
	currentFileCount: number;
}

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp",
	"application/pdf",
	"text/plain",
];

export default function PostFilePicker({
		onFilesSelected,
		disabled = false,
		currentFileCount,
	}: PostFilePickerProps)
{

	const [errors, setErrors] = useState<String[]>([]);

	const inputRef = useRef<HTMLInputElement>(null);

	const remainingSlots = MAX_FILES - currentFileCount;

	function handleFileChange(event: React.ChangeEvent<HTMLInputElement>)
	{
		const selectedFiles = Array.from(event.target.files ?? []);


		event.target.value = "";

		if (selectedFiles.length === 0)
			return;
		setErrors([]);

		if (remainingSlots <= 0) {
			setErrors([`You can attach a maximum of ${MAX_FILES} files.`]);
			return;
		}

		const validFiles: File[] = [];
		const newErrors : string[] = [];

		for (const file of selectedFiles)
		{
			if (validFiles.length >= remainingSlots) {
				newErrors.push(`You can attach a maximum of ${MAX_FILES} files.`);
				break;
			}

			if (!ALLOWED_TYPES.includes(file.type)) {
				newErrors.push(`${file.name}: This file type is not supported.`);
				continue;
			}

			if (file.size > MAX_FILE_SIZE) {
				newErrors.push(`${file.name}: The maximum file size is 5 MB.`);
				continue;
			}

			validFiles.push(file);
		}

		if (validFiles.length > 0) {
			onFilesSelected(validFiles);
		}
		setErrors(newErrors);
	}

	return (
		<div>
			<input
				ref={inputRef}
				type="file"
				multiple
				accept={ALLOWED_TYPES.join(",")}
				onChange={handleFileChange}
				disabled={disabled || remainingSlots <= 0}
				className="hidden"
			/>

			<button
				type="button"
				onClick={() => inputRef.current?.click()}
				disabled={disabled || remainingSlots <= 0}
				className="inline-flex items-center gap-2 rounded-lg border border-[#323534] bg-[#1d201f] px-3 py-2 text-sm text-[#e1e3e1] transition hover:bg-[#282b29] disabled:cursor-not-allowed disabled:opacity-50"
			>
				<span aria-hidden="true">＋</span>
				Add files
				<span className="text-[#accfb6]">
					({currentFileCount}/{MAX_FILES})
				</span>
			</button>

			{errors.length > 0 && (
				<div
					className="mt-3 rounded-lg border border-red-500/20 bg-red-500/5 p-3"
					role="alert"
				>
					<p className="mb-2 text-sm font-medium text-red-400">
						Some files couldn't be added:
					</p>

					<ul className="space-y-1">
						{errors.map((error, index) => (
							<li
								key={index}
								className="text-sm text-red-400"
							>
								{error}
							</li>
						))}
					</ul>
				</div>
			)}

		</div>
	);
}
