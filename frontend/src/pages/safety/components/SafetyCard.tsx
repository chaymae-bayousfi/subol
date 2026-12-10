import type { SafetyGuide } from './FirstAidsData';

interface GuideCardProps {
    guide: SafetyGuide;
    onClick: () => void;
}
export default function GuideCard({ guide, onClick }: GuideCardProps) {
    return (
        <div className=" overflow-hidden rounded-lg p-5 border border-white/15 bg-[#141817] px-6 py-4 
             backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#50775A]">
            <div className="flex items-start justify-between gap-3">
                <div className=" mt-3 flex flex-center font-medium uppercase 
                 font-semibold text-[#D9A477] overflow-hidden">
                    <p>
                        {guide.category}
                    </p>
                </div>
            </div>
            <h3 className="mt-6 font-semibold text-stone-200 transition-colors duration-300 group-hover:text-orange-400">
                {guide.title}
            </h3>
            <p className="mt-2 text-stone-400 text-sm sm:text-base">
                {guide.summary}
            </p>
            <div className="flex justify-end">
                <p onClick={onClick} className=" mt-auto flex justify-end pt-6 text-[#D9A477] 
                text-sm font-semibold tracking-wide
                transition hover:text-[#D9A477]/70 cursor-pointer">
                    View Guide →
                </p>
            </div>
        </div>
    );
}
