import { useEffect, useState } from "react";
import ProfileHeader from "./components/ProfileHeader";
import { useAuth } from "@/context/useAuth";
import EditProfileDialog from "./components/EditProfileDialog";
import { Link } from "react-router-dom";
import { Pencil, Plus, Settings } from "lucide-react";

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
        <div className="w-full">
            <ProfileHeader 
                profile={profile}
                stats={stats}
                isOnline={false}
                actions={
                     <div className="flex flex-wrap items-center gap-3">
                         <button
                            type="button"
                            onClick={() => setIsEditOpen(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white transition hover:border-[#D9A477]/40 hover:bg-[#2B322E]"
                        >
                            <Pencil size={17} />
                            Edit Profile
                        </button>

                        <Link
                            to="/postes/create"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] transition hover:bg-[#C1DCC8]"
                        >
                            <Plus size={18} />
                            Create Post
                        </Link>

                        <Link
                            to="/settings"
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#202523] text-white transition hover:bg-[#2B322E]"
                        >
                            <Settings size={19} />
                        </Link>

                    </div>
                }
            />
            <EditProfileDialog 
                open={isEditOpen} 
                onClose={()=> setIsEditOpen(false)}
                profile={profile}
                onProfileUpdated={(updatedProfile) => {
                    setProfile(updatedProfile);
                }} 
            />
            <section className="px-4 py-8 md:px-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-white">
                        Posts
                    </h2>
                </div>

                <div className="mt-6 rounded-2xl border border-white/10 bg-[#202523] p-10 text-center">
                    <p className="text-sm text-white/60">
                        No Public post to desplay yet
                    </p>
                </div>
            </section>
        </div>
    )
}
