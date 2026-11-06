
import { ArrowUpRight, CalendarPlus, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import TripPreviewCard from "./TripPreviewCard";
import type { TripPreview } from "../data/trips";

type UpcomingTripsProps = {
  trips: TripPreview[];
  currentUserId: string;
};

export default function UpcomingTrips({
  trips,
  currentUserId,
}: UpcomingTripsProps) {
  // Today's date at midnight
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Filter, sort and limit upcoming trips
  const upcomingTrips = trips
    .filter((trip) => {
      const startDate = new Date(`${trip.startDate}T00:00:00`);

      // Trip created by the current user
      const isCreator = trip.creatorId === currentUserId;

      // Trip joined by the current user (accepted only)
      const isParticipant = trip.participants.some(
        (participant) =>
          participant.userId === currentUserId &&
          participant.status === "ACCEPTED"
      );

      return (
        (isCreator || isParticipant) &&
        trip.status === "PLANNED" &&
        startDate >= today
      );
    })
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() -
        new Date(b.startDate).getTime()
    )
    .slice(0, 3);

  return (
    <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-5">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Your Trips
          </h2>
          <p className="mt-1 text-xs text-white/50">
            Your next adventures
          </p>
        </div>

        <Link
          to="/trips"
          className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#D9A477] transition hover:text-[#EAC39E]"
        >
          View All Trips
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {/* Trip list or empty state */}
      {upcomingTrips.length > 0 ? (
        <div className="space-y-3">
          {upcomingTrips.map((trip) => (
            <TripPreviewCard key={trip.id} trip={trip} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-10 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#203B2C]">
            <Compass size={26} className="text-[#A5CFB2]" />
          </div>

          <h3 className="text-sm font-semibold text-white">
            No upcoming trips yet
          </h3>

          <p className="mt-2 max-w-xs text-xs leading-5 text-white/50">
            Your next adventure starts here. Create a trip
            and start planning your journey.
          </p>

          <Link
            to="/trips/create"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D9A477] px-4 py-2.5 text-xs font-semibold text-[#171C1A] transition hover:bg-[#EAC39E]"
          >
            <CalendarPlus size={16} />
            Create a Trip
          </Link>
        </div>
      )}

      {/* Bottom action when trips exist */}
      {upcomingTrips.length > 0 && (
        <Link
          to="/trips/create"
          className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#D9A477] transition hover:text-[#EAC39E]"
        >
          <CalendarPlus size={15} />
          Create a Trip
        </Link>
      )}
    </section>
  );
}
