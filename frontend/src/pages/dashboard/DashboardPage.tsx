import WelcomeBanner from "./components/WelcomeBanner";
import StatsCards from "./components/StatsCards";
import FeatureDestination from "./components/FeaturedDestinations";
import { featuredDestinations } from "./data/destinations";
export default function DashboardPage(){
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
        </div>
    );
}