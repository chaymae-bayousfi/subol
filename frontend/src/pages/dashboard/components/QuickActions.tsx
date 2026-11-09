import {  CalendarDays, Compass, Plus, Zap } from "lucide-react";
import { Link } from "react-router-dom";

export default function QuickActions() {
    return (
        <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-5 mt-4">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#416D50] bg-[#203B2C]">
                        <Zap size={22} className="text-[#A5CFB2]"/>
                    </div>

                    <div>
                        <h2  className="text-base font-semibold text-white">
                            Ready for departure?
                        </h2>

                        <p className="mt-1 text-sm text-white/50">
                           Your next adventure is just a click away. 
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Link to="/explore"
                       className="inline-flex items-center justify-center gap-2
                        rounded-xl border border-white/10 bg-white/5
                        px-4 py-3 text-xs font-semibold uppercase
                        tracking-wide text-white/80
                        transition-all duration-300 ease-out
                        hover:-translate-y-0.5
                        hover:border-[#D9A477]/30
                        hover:bg-white/10
                        hover:text-white
                        "
                    >
                        <Compass size={16} className="text-[#A5CFB2]"/>
                        Explore Destinations
                    </Link>

                    <Link to="/trips/create"
                        className="inline-flex items-center justify-center gap-2
                        rounded-xl bg-[#D9A477]
                        px-4 py-3 text-xs font-semibold uppercase
                        tracking-wide text-[#171C1A]
                        transition-all duration-300 ease-out
                        hover:-translate-y-0.5
                        hover:bg-[#EAC39E]
                        hover:shadow-[0_8px_20px_rgba(217,164,119,0.15)]
                        "
                    >
                        <Plus size={17} />
                        Create a Trip
                    </Link>

                    <Link to="/trips" 
                        className="
                        inline-flex items-center justify-center gap-2
                        rounded-xl border border-white/10 bg-white/5
                        px-4 py-3 text-xs font-semibold uppercase
                        tracking-wide text-white/80
                        transition-all duration-300 ease-out
                        hover:-translate-y-0.5
                        hover:border-[#D9A477]/30
                        hover:bg-white/10
                        hover:text-white
                        "
                    >
                        <CalendarDays size={16} className="text-[#D9A477]"/>
                        View My Trips
                    </Link>
                </div>
            </div>
        </section>
    );
}