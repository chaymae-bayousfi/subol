import WelcomeBanner from "./components/WelcomeBanner";
import StatsCards from "./components/StatsCards"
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
        </div>
    );
}