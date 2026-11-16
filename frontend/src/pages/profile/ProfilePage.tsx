import { useEffect, useState } from "react";
import ProfileHeader from "./components/ProfileHeader";
import { useAuth } from "@/context/useAuth";
import EditProfileDialog from "./components/EditProfileDialog";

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



export default function ProfilePage(){
    const {accessToken}=useAuth();

    const [profile, setProfile]=useState<ProfileData>({
        firstName: "",
        lastName: "",
        userName: "",
        bio: "",
        avatarUrl: null,
        location: "",
    });

    const [stats, setStats] = useState<ProfileStats>({
        myTrips: 0,
        upcomingTrips: 0,
        myFriends: 0,
        sharedMemories: 0,
    });

    const [isEditOpen, setIsEditOpen] = useState(false);

    useEffect(()=>{
        if(!accessToken)
        {
            console.log('no access token');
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

    useEffect(()=> {
        if(!accessToken)
            return;

        const controller = new  AbortController();

        async function fetchProfile(){
            try{
                const response = await fetch(
                    "http://localhost:3000/profile/me",
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        signal: controller.signal,
                    }
                );
    
                if(!response.ok)
                    throw new Error("faild to fetch profile data");
    
                const data: ProfileData = await response.json();
                setProfile(data);
            } catch(error){
                if(!controller.signal.aborted)
                    console.error(error);
            }
        }

        fetchProfile();

        return ()=> controller.abort();
    }, [accessToken]);


    return (
        <div className="min-h-screen">
            <ProfileHeader 
                profile={profile}
                stats={stats}
                onEditProfile={() => setIsEditOpen(true)}
            />
            <EditProfileDialog 
                open={isEditOpen} 
                onClose={()=> setIsEditOpen(false)}
                profile={profile}
                onProfileUpdated={(updatedProfile) => {
                    setProfile(updatedProfile);
                }} 
            />
        </div>
    )
}
