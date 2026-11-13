// import WelcomeBanner from "./components/WelcomeBanner";
// import StatsCards from "./components/StatsCards";
// import FeatureDestination from "./components/FeaturedDestinations";
// import { featuredDestinations } from "./data/destinations";
// import { fakeTrips } from "./data/trips";
// import { fakeFriends } from "./data/friends";

// import UpcomingTrips from "./components/UpcomingTrips";
// // import { useAuth } from "@/context/useAuth";
// // import { use } from "react";
// import YourFriends from "./components/YourFriends";
// import QuickActions from "./components/QuickActions";


// export default function DashboardPage(){
//     // const {user} = useAuth();
//     return (
//         <div>
//             <WelcomeBanner />
//             <StatsCards 
//                 stats = {{
//                     myTrips: 0,
//                     upcomingTrips: 0,
//                     myFriends: 0,
//                     sharedMemories: 0,
//                 }}
//             />

//             <FeatureDestination destinations={featuredDestinations}/>
//             <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
//                 <div className="xl:col-span-3">
//                     <UpcomingTrips trips={fakeTrips} currentUserId="user-1" />
//                 </div>
//                 <div className="xl:col-span-2">
//                     <YourFriends friends={fakeFriends} />
//                 </div>
//             </div>

//             <QuickActions />
//         </div>
//     );
// }