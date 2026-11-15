import { useEffect, useState } from "react";
import ProfileHeader from "./components/ProfileHeader";
import { useAuth } from "@/context/useAuth";
export type ProfileData = {
    firstName: string;
    lastName: string;
    userName: string;
    bio: string | null;
    avatarUrl: string | null;
    location: string | null;
};

export type ProfileStats = {
    myTrips: number;
    upcomingTrips: number;
    myFriends: number;
    sharedMemories: number;
};

const demoProfile: ProfileData = {
    firstName: "Salma",
    lastName: "Amrani",
    userName: "salma_test",
    bio: "Subol dashboard demo account",
    avatarUrl: null,
    location: "agadir, morroco",
};


export default function ProfilePage(){
    const {accessToken}=useAuth();
    const [profile, setProfile]=useState<ProfileData>();
    const [stats, setStats] = useState<ProfileStats>({
        myTrips: 0,
        upcomingTrips: 0,
        myFriends: 0,
        sharedMemories: 0,
    });

    useEffect(()=>{
        if(!accessToken)
            return;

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
                    throw new Error("Failed to fetch Profile stats");

                const data: ProfileStats = await response.json();
                setStats(data);
            }catch(error){
                if(!controller.signal.aborted)
                    console.error(error);
            }
        }

        fetchStats();

        return ()=> controller.abort();
    },[accessToken]);

    
    return (
        <div className="min-h-screen">
            <ProfileHeader 
                profile={demoProfile}
                stats={stats}
            />
        </div>
    )
}
