import ProfileHeader from "./components/ProfileHeader";
import type { ProfileData, ProfileStats } from "./types";

const demoProfile: ProfileData = {
    firstName: "Salma",
    lastName: "Amrani",
    userName: "salma_test",
    bio: "Subol dashboard demo account",
    avatarUrl: null,
    location: "agadir, morroco",
};

const demoStats: ProfileStats = {
    myTrips: 4,
    upcomingTrips: 3,
    myFriends: 3,
    sharedMemories: 2,
};

export default function ProfilePage(){
    return (
        <div className="min-h-screen">
            <ProfileHeader 
                profile={demoProfile}
                stats={demoStats}
            />

        </div>
    )
}