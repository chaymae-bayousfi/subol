import { useState, useRef } from "react";

interface ConfirmProps {
  username: string;
  action: string;
  error?: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export default function BanConfirm({ username, action, error, onCancel, onConfirm,}: ConfirmProps) {
  const isSuspend = action === "Suspend";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lockRef = useRef(false);
  const confirmStyle = isSuspend
    ? "bg-red-600 hover:bg-red-700 shadow-red-600/20"
    : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20";

  const handleConfirm = async () => {
    if (lockRef.current || isSubmitting) return;
    lockRef.current = true;
    setIsSubmitting(true);
    try {
      await onConfirm();
    } finally {
      lockRef.current = false;
      setIsSubmitting(false);
    }};
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gradient-to-br from-[#06130F] to-[#040F07] border border-white/10 p-6 rounded-2xl max-w-xl w-full shadow-2xl">
        <h2 className="text-white text-lg font-semibold">
          {action} Profile
        </h2>
        <p className="text-gray-400 mt-2">
          Are you sure you want to {action.toLowerCase()} {username}'s profile?
        </p>
        {error && (
          <p className="mt-3 text-sm text-red-400">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3 mt-7">
          <button onClick={onCancel}
            disabled={isSubmitting}
            className="text-gray-300 px-5 py-2.5 rounded-xl
              border border-white/15 bg-white/5
              hover:bg-white/10 hover:border-white/30
              hover:text-white transition-all duration-200
              active:scale-95 disabled:opacity-50 disabled:pointer-events-none">
            Cancel
          </button>
          <button onClick={handleConfirm}
            disabled={isSubmitting}
            className={`text-white px-5 py-2.5 rounded-xl
              font-medium shadow-lg transition-all duration-200
              active:scale-95 ${confirmStyle} disabled:opacity-50 disabled:pointer-events-none`}>
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}