import { CalendarDays, ChevronRight, MapPin, Mountain } from "lucide-react";
import { Link } from "react-router-dom";
import type { TripPreview } from "../DashboardPage";
type TripPreviewCardProps = {
    trip: TripPreview;
};

export default function TripPreviewCard({trip}: TripPreviewCardProps){
    
    const parseDate = (date: string) => new Date(date);

    const startDate = parseDate(trip.startDate);
    const currentDate = new Date();
    const startDateDay = Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth(),
        startDate.getUTCDate(),
    );
    const todayDay = Date.UTC(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate(),
    );

    const daysLeft = Math.max(0, Math.round((startDateDay - todayDay) / 86400000));

    const formatDate = (date: string) => parseDate(date).toLocaleDateString("en-GB", {
        day: 'numeric',
        month: "short",
        timeZone: "UTC",
    });

    return (
        <article className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#1B201E] p-4 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#50775A]">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#385B47] bg-[#203B2C]">
                <Mountain size={24} className="text-[#A5CFB2]"/>
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                    <h3 className="truncate text-sm font-semibold text-white">
                        {trip.title}
                    </h3>

                    <span className="rounded-full border border-[#D9A477]/30 bg-[#D9A477]/10 px-2 py-1 text-[10px] font-medium uppercase text-[#D9A477]">
                        Upcoming
                    </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/60">
                    <span className="inline-flex items-center gap-1">
                        <MapPin size={13} className="text-[#D9A477]"/>
                        {trip.location}
                    </span>

                    <span className="inline-flex items-center gap-1">
                        <CalendarDays size={13} />
                        {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                    </span>
                </div>
            </div>

            <span className="shrink-0 text-[10px] font-medium uppercase tracking-wide text-white/70 sm:block"> 
                {daysLeft === 0 ? "Today" : `${daysLeft} days left`}
            </span>

            <Link to={`/trips/${trip.id}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white/80 transition hover:bg-white/20"
            >
                <ChevronRight size={18} />
            </Link>
        </article>
    );
}