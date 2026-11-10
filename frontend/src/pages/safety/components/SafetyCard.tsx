import type { SafetyGuide } from './FirstAidsData';

interface GuideCardProps {
    guide: SafetyGuide;
    onClick: () => void;
}
export default function GuideCard({ guide, onClick }: GuideCardProps) {
    return (
        <div className=" overflow-hidden rounded-lg p-5 border border-white/15  bg-white/10 px-6 py-4 
             backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#50775A] ">
            <div className="flex items-start justify-between gap-3">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-2 py-1 text-xs font-medium uppercase 
                 font-semibold text-orange-300 overflow-hidden">
                    <p>
                        {guide.category}
                    </p>
                </div>
            <span className=" w-full md:w-auto justify-between md:justify-end font-mono font-semibold 
            px-2 py-1 text-[#2D6E10] text-xs rounded-lg border border-[#50775A]/30 overflow-hidden">
                {guide.step_num} steps
            </span>
            </div>
            <h3 className="mt-3 text-white font-semibold text-sm sm:text-lg ">
                {guide.title}
            </h3>
            <p className="mt-2 text-stone-300 text-sm sm:text-base">
                {guide.summary}
            </p>
            <div className="flex justify-end">
                <p onClick={onClick} className=" mt-auto flex justify-end pt-6 text-orange-300 
                text-sm font-semibold tracking-wide text-[#D9A477] 
                transition hover:text-[#EBC4A2] cursor-pointer">
                    View Guide →
                </p>
            </div>
        </div>
    );
}

{/* <div className="mt-auto flex justify-end pt-6">
                    <Link to={`/destinations/${destination.id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#214532] px-4 py-2 text-sm font-medium text-[#B8D5C1] transition hover:bg-[#2D6045]">
                        Explo
                    </Link>
                </div> 
                flex items-center gap-2 pt-4 mt-2 border-t border-[#1F2624]/60 overflow-x-auto pb-1

<div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-orange-200 backdrop-blur-sm">
    <HeartPulse size={15} className="text-orange-200" />
    Be prepared for the unexpected.
</div>
                
                
                
                */}