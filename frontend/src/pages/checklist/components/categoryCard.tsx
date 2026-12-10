import { BriefcaseBusiness, Tent, Shirt, CookingPot, Droplets, HeartPulse, Compass, Flashlight, Sparkles, ClipboardCheck} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface CategoryCardProps {
  title: string;
  completed: number;
  total: number;
  onClick: () => void;
}

const categoryIcons: Record<string, LucideIcon> = {
  "Essentials & Documents": BriefcaseBusiness,
  "Shelter & Sleeping": Tent,
  "Clothing & Footwear": Shirt,
  "Food & Cooking": CookingPot,
  "Hygiene & Personal Care": Droplets,
  "First Aid & Safety": HeartPulse,
  "Navigation & Tools": Compass,
  "Lighting & Electronics": Flashlight,
  "Comfort & Useful Extras": Sparkles,
  "Before You Leave": ClipboardCheck,
};

export default function CategoryCard({ title, completed, total, onClick}: CategoryCardProps) {
  const Icon = categoryIcons[title] ?? ClipboardCheck;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isComplete = total > 0 && completed === total;
  return (
    <button
      onClick={onClick}
      className="group w-full rounded-2xl border border-[#293D30]
       bg-[#202322]/90 p-4 text-left shadow-sm transition-all
        hover:-translate-y-1 hover:border-[#789477] hover:shadow-md overflow-hidden">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center
          rounded-xl bg-[#70513E]/40 text-[#D9A477]">
          <Icon size={22} />
        </div>
        {isComplete ? (<span className="rounded-full bg-green-100 px-2.5 py-1
            text-xs font-semibold text-green-700">
            Completed
          </span>
        ) : (<span className="text-sm font-semibold text-[#A8B89A]">
            {percentage}%
          </span>
        )}
      </div>
      <h3 className="min-h-10 text-sm font-semibold text-[#A8B89A]">
        {title}
      </h3>
      <div className="mt-3 flex items-center justify-between text-xs
        text-[#898D82]">
        <span>
          {completed} of {total} packed
        </span>
        <span>{percentage}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-orange-100">
        <div className="h-full rounded-full bg-[#628365] transition-all duration-500"
          style={{ width: `${percentage}%` }}/>
      </div>
    </button>
  );
}
