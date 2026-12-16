
interface PostContentInputProps {
	content: string;
	onChange: (content: string) => void;
	disabled?: boolean;
}

const MAX_CONTENT_LENGTH = 5000;

export default function PostContentInput({
	content,
	onChange,
	disabled = false,
}: PostContentInputProps) {
	const remainingCharacters = MAX_CONTENT_LENGTH - content.length;

	return (
		<div className="space-y-2">
				<textarea
					value={content}
					onChange={(event) => onChange(event.target.value)}
					disabled={disabled}
					maxLength={MAX_CONTENT_LENGTH}
					placeholder="Share your travel experience..."
					rows={5}
					className="block w-full min-w-0 resize-y rounded-lg border border-[#323534] bg-[#191c1b] p-3 text-sm text-[#e1e3e1] placeholder:text-[#858b87] outline-none transition focus:border-[#accfb6] disabled:cursor-not-allowed disabled:opacity-50 sm:p-4"
				/>

				<div className="flex min-w-0 justify-end">
				<span
					className={`text-xs ${
					remainingCharacters < 100
						? "text-[#ffb68c]"
						: "text-[#858b87]"
					}`}
				>
					{content.length}/{MAX_CONTENT_LENGTH}
				</span>
				</div>
		</div>
	);
}
