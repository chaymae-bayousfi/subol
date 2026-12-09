
import { AlertTriangle, X } from "lucide-react";

interface DeletePostModalProps {
	isDeleting: boolean;
	error: string | null;
	onConfirm: () => void;
	onCancel: () => void;
}

export default function DeletePostModal({
	isDeleting,
	error,
	onConfirm,
	onCancel,
}: DeletePostModalProps) {
	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
			<div className="w-full max-w-md rounded-2xl border border-[#323534] bg-[#1d201f] p-6 shadow-xl">

				<div className="flex items-start justify-between">
					<div className="flex items-center gap-3">
						<div className="rounded-full bg-red-500/10 p-3">
							<AlertTriangle className="text-red-400" size={22} />
						</div>

						<h2 className="text-lg font-semibold text-[#e1e3e1]">
							Delete post?
						</h2>
					</div>

					<button
						type="button"
						onClick={onCancel}
						disabled={isDeleting}
						className="rounded-full p-2 text-[#8c928c] hover:bg-[#282b29]"
						aria-label="Close confirmation"
					>
						<X size={20} />
					</button>
				</div>

				<p className="mt-4 text-sm text-[#a5aaa6]">
					Are you sure you want to delete this post?
					This action cannot be undone.
				</p>

				{error && (
					<p className="mt-3 text-sm text-red-400" role="alert">
						{error}
					</p>
				)}

				<div className="mt-6 flex justify-end gap-3">
					<button
						type="button"
						onClick={onCancel}
						disabled={isDeleting}
						className="rounded-lg px-4 py-2 text-sm text-[#e1e3e1] hover:bg-[#323534] disabled:opacity-50"
					>
						Cancel
					</button>

					<button
						type="button"
						onClick={onConfirm}
						disabled={isDeleting}
						className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
					>
						{isDeleting ? "Deleting..." : "Delete post"}
					</button>
				</div>
			</div>
		</div>
	);
	}
