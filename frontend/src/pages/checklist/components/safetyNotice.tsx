import { AlertTriangle} from "lucide-react";

interface SafetyNoticeProps {
  warning: string;
}

export default function SafetyNotice({warning}: SafetyNoticeProps) {
  return (
    <div className="flex gap-3 rounded-2xl border
      border-[#293D30] bg-[#202322]/90 p-4 overflow-hidden">
      <div className="flex h-10 w-10 shrink-0 rounded-xl items-center
        justify-center bg-[#70513E]/40 text-[#D9A477]">
        <AlertTriangle size={21} />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-[#A8B89A]">
            Outdoor Safety Reminder
          </h3>
        </div>
        <p className="text-xs leading-6 text-[#898D82]">
          {warning}
        </p>
      </div>
    </div>
  );
}