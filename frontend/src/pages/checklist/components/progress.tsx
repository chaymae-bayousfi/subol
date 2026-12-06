import { CheckCircle2, PackageCheck } from "lucide-react";

interface ProgressProps {
  completed: number;
  total: number;
}

export default function Progress({ completed, total}: ProgressProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isComplete = total > 0 && completed === total;
  return (
    <section className="rounded-2xl border border-[#293D30] 
      rounder-lg bg-[#202322]/90 p-5 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center
            rounded-xl bg-orange-100 text-[#547657]">
            <PackageCheck size={22} />
          </div>
          <div>
            <h3 className="font-bold text-[#426B4B]">
              Your packing progress
            </h3>
            <p className="text-xs text-[#898D82]">
              Keep preparing for your adventure!
            </p>
          </div>
        </div>
        {isComplete && (<CheckCircle2 className="text-[#426B4B]" size={25} />)}
      </div>
      <div className="mt-6 flex items-end justify-between">
        <div>
          <span className="text-4xl font-bold tracking-tight
            text-[#426B4B]">
            {percentage}%
          </span>
          <p className="mt-1 text-xs text-[#898D82]">
            Overall completion
          </p>
        </div>
        <p className="text-sm font-medium text-[#647365]">
          {completed} / {total} items
        </p>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#E9ECE4]">
        <div className="h-full rounded-full bg-[#638467] transition-all duration-700 ease-out"
          style={{ width: `${percentage}%` }}/>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-[#898D82]">
        <span>{total - completed} items remaining</span>
        <span>{isComplete ? "Ready for adventure!" : "You're making progress!"}</span>
      </div>
    </section>
  );
}
