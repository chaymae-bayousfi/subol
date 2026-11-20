import WelcomeBanner from "../../dashboard/components/WelcomeBanner";
import StatsCards from "./components/StatsCards";


export default function AdminDashboardPage(){
    return (
        <div>
            <WelcomeBanner />
            <StatsCards 
                stats = {{
                    TotalUsers: 0,
                    Destinations: 0,
                    Reports: 0,
                    ActiveTrips: 0,
                }}
            />
        </div>
    );
}