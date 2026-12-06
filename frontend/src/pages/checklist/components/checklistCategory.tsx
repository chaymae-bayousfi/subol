import { Check, ChevronDown } from "lucide-react";
export interface ChecklistItem {
  id: string;
  label: string;
}

interface ChecklistCategoryProps {
  title: string;
  items: ChecklistItem[];
  checkedItems: string[];
  onToggle: (id: string) => void;
  onClose?: () => void;
}

export default function ChecklistCategory({ title, items, checkedItems, onToggle, onClose}: ChecklistCategoryProps) {
  const completed = items.filter((item) =>checkedItems.includes(item.id)).length;
  const percentage = items.length
    ? Math.round((completed / items.length) * 100)
    : 0;
  return (
    <section className="overflow-hidden rounded-2xl border border-[#293D30] rounder-lg
       bg-[#202322]/90 shadow-sm">
      <div className="border-b border-[#293D30] rounder-lg
       bg-[#202322]/90 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-orange-200">
              {title}
            </h2>
            <p className="mt-1 text-sm text-[#898D82]">
              {completed} / {items.length} items completed
            </p>
          </div>
          {onClose && (<button onClick={onClose} aria-label="Close category"
              className="rounded-full p-2 text-[#71816F] transition hover:bg-[#E9EEE5]">
              <ChevronDown size={22} />
            </button>
          )}
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-orange-100">
          <div className="h-full rounded-full bg-[#66856A] transition-all duration-300"
            style={{ width: `${percentage}%` }}/>
        </div>
      </div>
      <div className="divide-y divide-[#F0F0EA] px-5">
        {items.map((item) => {
          const isChecked = checkedItems.includes(item.id);
          return (
            <label key={item.id} className="group flex cursor-pointer items-center gap-3 py-4">
              <input type="checkbox" checked={isChecked} onChange={() => onToggle(item.id)}
                className="peer sr-only"/>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all
                  ${isChecked ? "border-[#547657] bg-[#547657] text-white"
                      : "border-[#D6D9CF] bg-orange-100 text-transparent group-hover:border-[#547657]"}`}>
                <Check size={15} strokeWidth={3} />
              </span>
              <span
                className={`text-sm transition-colors
                  ${isChecked ? "text-[#A0A398] line-through" : "text-stone-300"}`}>
                {item.label}
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
