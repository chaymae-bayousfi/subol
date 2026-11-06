import { ArrowUpRight, CalendarPlus, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import TripPreviewCard from "./TripPreviewCard";
import type { TripPreview } from "../data/trips";

type UpcomingTripsProps = {
    trips: TripPreview[];
    currentUserId: string;
};

export default function UpcomingTrips({trips, currentUserId} : UpcomingTripsProps) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingTrips = trips.filter((trip) => {
        const startDate = new Date(`${trip.startDate}T00:00:00`);

        const isCreator = trip.creatorId === currentUserId;

        const isParticipant = trip.participants.some(
            (participant) => participant.userId === currentUserId &&
                                participant.status === "ACCEPTED"
        );

        return (
            (isCreator || isParticipant) && 
            trip.status === "PLANNED" &&
            startDate >= today
        );
    }).sort((a, b) => 
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    ).slice(0, 3);

    return (
        <section>
            <div>
                <div>
                    <h2>
                        Your Trips
                    </h2>
                    <p>
                        Your next adventure
                    </p>
                </div>

                <Link to="/trips">
                    View All Trips
                    <ArrowUpRight size={15} />
                </Link>
            </div>

            {upcomingTrips.length > 0 ? (
                <div>
                    {upcomingTrips.map((trip) => (
                        <TripPreviewCard trip={trip} />
                    ))}
                </div>
            ) : (
                <div>
                    <div>
                        <Compass size={26} />
                    </div>

                    <h3>
                        No upcoming trips yet
                    </h3>

                    <p>
                        Your next adventure starts here. Create a trip
                        and start planning your journey.
                    </p>

                    <Link to="/trips/create">
                        <CalendarPlus size={16} />
                        Create a Trip
                    </Link>
                </div>
            )}

            {upcomingTrips.length > 0 && (
                <Link to="/trips/create">
                    <CalendarPlus size={16} />
                    Create a Trip
                </Link>
            )}
        </section>
    );
}