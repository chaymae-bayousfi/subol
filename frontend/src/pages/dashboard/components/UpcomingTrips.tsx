import { ArrowUpRight, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import TripPreviewCard from "./TripPreviewCard";
import CreateButton from "@/components/ui/CreationButton";
import type { TripPreview } from "../DashboardPage";

type UpcomingTripsProps = {
    trips: TripPreview[];
    status: "loading" | "success" | "error";
    onRetry: () => void;
};

export default function UpcomingTrips({trips, status, onRetry} : UpcomingTripsProps) {
    return (
        <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-5 mt-4">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-white">
                        Your Trips
                    </h2>
                    <p className="mt-1 text-xs text-white/50">
                        Your next adventure
                    </p>
                </div>

                <Link to="/trips" className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#D9A477] transition hover:text-[#EAC39E]">
                    View All Trips
                    <ArrowUpRight size={15} />
                </Link>
            </div>

            {status === "loading" ? (
                <p className="py-8 text-center text-sm text-white/60" aria-live="polite">
                    Loading upcoming trips...
                </p>
            ) : status === "error" ? (
                <div className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-8 text-center text-sm text-red-200" role="alert">
                    <p>Upcoming trips could not be loaded.</p>
                    <button className="mt-2 font-semibold underline" onClick={onRetry}>
                        Try again
                    </button>
                </div>
            ) : trips.length > 0 ? (
                <div className="space-y-3">
                    {trips.map((trip) => (
                        <TripPreviewCard trip={trip}
                            key={trip.id}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-10 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#203B2C]">
                        <Compass size={26} />
                    </div>

                    <h3 className="text-sm font-semibold text-white">
                        No upcoming trips yet
                    </h3>

                    <p className="mt-2 max-w-xs leading-5 text-white/50">
                        Your next adventure starts here. Create a trip
                        and start planning your journey.
                    </p>
                    <CreateButton to="/trips/create"  label="Create a Trip" />
                    {/* <Link to=
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D9A477] px-4 py-2.5 text-sm font-semibold text-[#171C1A] transition hover:bg-[#EAC39E]"
                    >
                        <CalendarPlus size={16} />
                        Create a Trip
                    </Link> */}
                </div>
            )}
        </section>
    );
}
