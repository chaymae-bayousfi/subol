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
    status: "DRAFT" | "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

    participants: {
      userId: string;
      status: "PENDING" | "ACCEPTED" | "REJECTED";
    }[];
};

export type FriendPreview = {
    id: string;
    name: string;
    avatarUrl: string | null;
    isOnline: boolean;
    friendshipStatus: "PENDING" | "ACCEPTED" | "REJECTED" | "BLOCKED";
};

export default function DashboardPage(){
    const {accessToken} = useAuth();
    const [stats, setStats] = useState<DashboardStats>({
        myTrips: 0,
        upcomingTrips: 0,
        myFriends: 0,
        sharedMemories: 0,
    });

    const [destinations, setDestinations] = useState<DestinationPreview[]>([]);
    const [trips, setTrips] = useState<TripPreview[]>([]);
    const [friends, setFriends] = useState<FriendPreview[]>([]);

    console.log("Dashboard render - has token:", Boolean(accessToken));
    useEffect(() => {
        if(!accessToken)
        {
            console.log('no acces token');
            return;
        }

        const controller = new AbortController();
        async function fetchStats(){
        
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
            } catch(error){
                if(!controller.signal.aborted)
                    console.error(error);
            }
        }

        fetchStats();
        return () => controller.abort()
    },[accessToken]);

    useEffect(()=> {
        if(!accessToken)
            return;

        const controller = new AbortController();

        async function fetchDestinations(){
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
            } catch(error){
                if(!controller.signal.aborted)
                    console.error(error);
            }
        }

        fetchDestinations();
        return () => controller.abort();
    },[accessToken]);

    useEffect(()=>{
        if(!accessToken)
            return;

        const controller = new AbortController();

        async function fetchTrips(){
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
            }catch(error){
                if(!controller.signal.aborted)
                    console.error(error);
            }
        }

        fetchTrips();
        return ()=> controller.abort();
    },[accessToken]);

    useEffect(()=>{
        if(!accessToken)
            return;

        const controller = new AbortController();

        async function fetchFriends(){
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
            }catch(error){
                if(!controller.signal.aborted)
                    console.error(error);
            }
        }

        fetchFriends();

        return ()=>controller.abort();
    },[accessToken]);

    return (
        <div>
            <WelcomeBanner />
            <StatsCards 
                stats = {stats}
            />

            <FeatureDestination destinations={destinations}/>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
                <div className="xl:col-span-3">
                    <UpcomingTrips trips={trips} />
                </div>
                <div className="xl:col-span-2">
                    <YourFriends friends={friends} />
                </div>
            </div>

            <QuickActions />
        </div>
    );
}