import WelcomeBanner from "../../dashboard/components/WelcomeBanner";
import StatsCards from "./components/StatsCards";
import GrowthCharts from "./components/stats";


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
            <GrowthCharts />
        </div>
    );
}