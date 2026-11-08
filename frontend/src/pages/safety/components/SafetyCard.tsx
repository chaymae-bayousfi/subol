import type { SafetyGuide } from './FirstAidsData';

interface GuideCardProps {
    guide: SafetyGuide;
    onClick: () => void;
}
export default function GuideCard({ guide, onClick }: GuideCardProps) {
    return (
        <div 
            className=" rounded-lg p-5 border border-white/15  bg-white/10 px-6 py-4 
             cursor-pointer backdrop-blur-sm transition hover:bg-white/20">
            <h3 className="text-white font-semibold text-sm sm:text-lg mb-2">
                {guide.title}
            </h3>
            <p className="text-stone-300 text-sm sm:text-base">
                {guide.summary}
            </p>
            <p onClick={onClick} className="text-orange-300 text-sm mt-7">
                View Guide →
            </p>
        </div>
    );
}

{/* <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#282e29] text-[#a8c9b2]">
                  <Icon size={28} strokeWidth={1.8} />
                </div> */}