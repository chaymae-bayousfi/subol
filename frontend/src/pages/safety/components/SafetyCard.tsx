import type { SafetyGuide } from './FirstAidsData';

interface GuideCardProps {
    guide: SafetyGuide;
    onClick: () => void;
}
export default function GuideCard({ guide, onClick }: GuideCardProps) {
    return (
        <div 
            className=" rounded-lg p-5 border border-white/15  bg-white/10 px-6 py-4 
             backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1  hover:border-[#50775A]">
            <h3 className="text-white font-semibold text-sm sm:text-lg mb-2">
                {guide.title}
            </h3>
            <p className="text-stone-300 text-sm sm:text-base">
                {guide.summary}
            </p>
            <p onClick={onClick} className=" mt-auto flex justify-end pt-6 text-orange-300 
            text-sm font-semibold tracking-wide text-[#D9A477] 
            transition hover:text-[#EBC4A2] cursor-pointer">
                View Guide →
            </p>
        </div>
    );
}