import WelcomeBanner from "./components/WelcomeBanner";
import StatsCards from "./components/StatsCards";
import FeatureDestination from "./components/FeaturedDestinations";
import { featuredDestinations } from "./data/destinations";
import { fakeTrips } from "./data/trips";
import UpcomingTrips from "./components/UpcomingTrips";
import { useAuth } from "@/context/useAuth";
import { use } from "react";

export default function DashboardPage(){
    const {user} = useAuth();
    return (
        <div>
            <WelcomeBanner />
            <StatsCards 
                stats = {{
                    myTrips: 0,
                    upcomingTrips: 0,
                    myFriends: 0,
                    sharedMemories: 0,
                }}
            />

            <FeatureDestination destinations={featuredDestinations}/>
            <UpcomingTrips trips={fakeTrips} currentUserId="user-1" />
        </div>
    );
}