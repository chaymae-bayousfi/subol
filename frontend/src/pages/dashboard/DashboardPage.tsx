import WelcomeBanner from "./components/WelcomeBanner";
import StatsCards from "./components/StatsCards";
import FeatureDestination from "./components/FeaturedDestinations";
import UpcomingTrips from "./components/UpcomingTrips";
import { useAuth } from "@/context/useAuth";
import YourFriends from "./components/YourFriends";
import QuickActions from "./components/QuickActions";

import { useEffect, useState } from "react";

type DashboardStats = {
    myTrips: number,
    upcomingTrips: number,
    myFriends: number,
    sharedMemories: number,
}

export type DestinationPreview = {
    id: string;
    name: string;
    location: string;
    description: string;
    image: string;
    category: string;
};

export type TripPreview = {
    id: string;
    creatorId: string;
    title: string;
    location: string;
    startDate: string;
    endDate: string;
    status: "DRAFT" | "PLANNED" | "IN_PROGRESS" | "COMPLETED";

    participants: {
      userId: string;
      status: "PENDING" | "ACCEPTED" ;
    }[];
};

export type FriendPreview = {
    id: string;
    name: string;
    avatarUrl: string | null;
    isOnline: boolean;
    friendshipStatus: "PENDING" | "ACCEPTED";
};

type RequestStatus = "loading" | "success" | "error";

export default function DashboardPage(){
    const {accessToken, isInitializing} = useAuth();
    const [stats, setStats] = useState<DashboardStats>({
        myTrips: 0,
        upcomingTrips: 0,
        myFriends: 0,
        sharedMemories: 0,
    });

    const [destinations, setDestinations] = useState<DestinationPreview[]>([]);
    const [trips, setTrips] = useState<TripPreview[]>([]);
    const [friends, setFriends] = useState<FriendPreview[]>([]);
    const [statsStatus, setStatsStatus] = useState<RequestStatus>("loading");
    const [destinationsStatus, setDestinationsStatus] = useState<RequestStatus>("loading");
    const [tripsStatus, setTripsStatus] = useState<RequestStatus>("loading");
    const [friendsStatus, setFriendsStatus] = useState<RequestStatus>("loading");
    const [statsRetry, setStatsRetry] = useState(0);
    const [destinationsRetry, setDestinationsRetry] = useState(0);
    const [tripsRetry, setTripsRetry] = useState(0);
    const [friendsRetry, setFriendsRetry] = useState(0);

    useEffect(() => {
        if (isInitializing) return;
        if (!accessToken) {
            setStatsStatus("error");
            return;
        }

        const controller = new AbortController();
        async function fetchStats(){
            setStatsStatus("loading");
            try{
                const response = await fetch(
                    "http://localhost:3000/api/dashboard/stats",
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        signal: controller.signal
                    }
                );

                if(!response.ok)
                    throw new Error("Failed to fetch dashboard stats");

                const data: DashboardStats = await response.json();
                setStats(data);
                setStatsStatus("success");
            } catch(error){
                if(!controller.signal.aborted) {
                    console.error(error);
                    setStatsStatus("error");
                }
            }
        }

        fetchStats();
        return () => controller.abort()
    },[accessToken, isInitializing, statsRetry]);

    useEffect(()=> {
        if (isInitializing) return;
        if (!accessToken) {
            setDestinationsStatus("error");
            return;
        }

        const controller = new AbortController();

        async function fetchDestinations(){
            setDestinationsStatus("loading");
            try{
                const response = await fetch(
                    "http://localhost:3000/api/dashboard/featured-destinations",
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        signal: controller.signal
                    }
                );

                if(!response.ok)
                    throw new Error('Failed to fetch dashboard destinations');

                const data: DestinationPreview[] = await response.json();
                setDestinations(data);
                setDestinationsStatus("success");
            } catch(error){
                if(!controller.signal.aborted) {
                    console.error(error);
                    setDestinationsStatus("error");
                }
            }
        }

        fetchDestinations();
        return () => controller.abort();
    },[accessToken, isInitializing, destinationsRetry]);

    useEffect(()=>{
        if (isInitializing) return;
        if (!accessToken) {
            setTripsStatus("error");
            return;
        }

        const controller = new AbortController();

        async function fetchTrips(){
            setTripsStatus("loading");
            try{
                const response = await fetch(
                    "http://localhost:3000/api/dashboard/upcoming-trips",
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        signal: controller.signal,
                    }
                );

                if(!response.ok)
                    throw new Error('Failed to fetch dashboard trips');

                const data: TripPreview[] = await response.json();
                setTrips(data);
                setTripsStatus("success");
            }catch(error){
                if(!controller.signal.aborted) {
                    console.error(error);
                    setTripsStatus("error");
                }
            }
        }

        fetchTrips();
        return ()=> controller.abort();
    },[accessToken, isInitializing, tripsRetry]);

    useEffect(()=>{
        if (isInitializing) return;
        if (!accessToken) {
            setFriendsStatus("error");
            return;
        }

        const controller = new AbortController();

        async function fetchFriends(){
            setFriendsStatus("loading");
            try{
                const response= await fetch(
                    "http://localhost:3000/api/dashboard/friends",
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        signal: controller.signal
                    }
                );

                if(!response.ok)
                    throw new Error('Failed to fetch dashboard friends');

                const data:FriendPreview[] = await response.json();
                setFriends(data);
                setFriendsStatus("success");
            }catch(error){
                if(!controller.signal.aborted) {
                    console.error(error);
                    setFriendsStatus("error");
                }
            }
        }

        fetchFriends();

        return ()=>controller.abort();
    },[accessToken, isInitializing, friendsRetry]);

    return (
        <div>
            <WelcomeBanner />
            <StatsCards
                stats = {stats}
                status={statsStatus}
                onRetry={() => setStatsRetry((retry) => retry + 1)}
            />

            <FeatureDestination
                destinations={destinations}
                status={destinationsStatus}
                onRetry={() => setDestinationsRetry((retry) => retry + 1)}
            />
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
                <div className="xl:col-span-3">
                    <UpcomingTrips
                        trips={trips}
                        status={tripsStatus}
                        onRetry={() => setTripsRetry((retry) => retry + 1)}
                    />
                </div>
                <div className="xl:col-span-2">
                    <YourFriends
                        friends={friends}
                        status={friendsStatus}
                        onRetry={() => setFriendsRetry((retry) => retry + 1)}
                    />
                </div>
            </div>

            <QuickActions />
        </div>
    );
}
