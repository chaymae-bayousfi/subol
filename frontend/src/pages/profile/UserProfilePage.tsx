import {  useParams } from "react-router-dom";
import type { ProfileData, ProfileStats } from "./ProfilePage";
import ProfileHeader from "./components/ProfileHeader";
import { useAuth } from "@/context/useAuth";
import { useEffect, useState } from "react";
import {
    MessageCircle,
    UserPlus,
    UserMinus,
    Clock3,
    Check,
    X,
    Flag,
} from "lucide-react";

type FriendshipInfo = {
    status:
        | "SELF"
        | "NONE"
        | "PENDING"
        | "ACCEPTED";
    direction: "NONE" | "SENT" | "RECEIVED";
};
type UserProfileData = ProfileData & {
    id: string;
    friendship: FriendshipInfo;
    isOnline: boolean;
};

export default function UserProfilePage(){
    const {userId} = useParams<{userId: string}>();
    const {accessToken} = useAuth();

    const [profile, setProfile] = useState<UserProfileData | null>(null);
    const [stats, setStats] = useState<ProfileStats | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
   
    useEffect(()=> {
        const controller = new AbortController();

        async function fetchUserProfile(){
            setLoading(true);
            setError("");
            setProfile(null);
            setStats(null);

            if (!userId) {
                setError("User ID is missing.");
                setLoading(false);
                return;
            }

            if (!accessToken) {
                setError("You must be logged in.");
                setLoading(false);
                return;
            }

            try{
                const headers = {
                    Authorization: `Bearer ${accessToken}`,
                };

                const [profileResponse, statsResponse] = await Promise.all([
                    fetch(`http://localhost:3000/profile/${userId}`,
                        {
                            headers,
                            signal: controller.signal
                        }
                    ),

                    fetch(`http://localhost:3000/profile/${userId}/stats`,
                        {
                            headers,
                            signal: controller.signal,
                        }
                    ),
                ]);

                if (profileResponse.status === 404) {
                    throw new Error("User profile not found.");
                }

                if (
                    profileResponse.status === 401 ||
                    statsResponse.status === 401
                ) {
                    throw new Error("Session expired. Please log in again.");
                }

                if (!profileResponse.ok || !statsResponse.ok) {
                    throw new Error("Failed to load user profile.");
                }

                const profileData = await profileResponse.json();
                if (!profileData.friendship) {
                    throw new Error("Friendship information is missing from the API.");
                }
                const userProfileData: UserProfileData = {
                    ...profileData,
                    isOnline: true, ///Temporary until WebSocket integration
                }
                const statsData: ProfileStats = await statsResponse.json();

                if(controller.signal.aborted)
                    return;

            
                setProfile(userProfileData);
                setStats(statsData);
            }catch(error) {
                if(controller.signal.aborted)
                    return;

                setError(error instanceof Error ? error.message : "Something went wrong.");
            } finally {
                if(!controller.signal.aborted)
                    setLoading(false);
            }
        }

        fetchUserProfile();

        return ()=> controller.abort();
    }, [userId, accessToken]);

    if (loading) {
        return (
            <div className="py-20 text-center text-white/60">
                Loading user profile...
            </div>
        );
    }

    if (error || !profile || !stats) {
        return (
            <div className="py-20 text-center text-[#D9A477]">
                {error || "Unable to load profile."}
            </div>
        );
    }

    return (
        <div>
            <ProfileHeader 
                profile={profile}
                stats={stats}
                isOnline={profile.isOnline}
                actions={
                    <div className="flex flex-wrap items-center gap-3">
                        {profile.friendship.status === "NONE" && (
                            <button
                                type="button"
                                disabled
                                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <UserPlus size={18} />
                                Add Friend
                            </button>
                        )}

                        {profile.friendship.status === "ACCEPTED" && (
                            <button
                                type="button"
                                disabled
                                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <UserMinus size={18} />
                                Remove Friend
                            </button>
                        )}

                        {profile.friendship.status === "PENDING" &&
                            profile.friendship.direction === "RECEIVED" && (
                                <>
                                    <button
                                        type="button"
                                        disabled
                                        className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <Check size={18} />
                                        Accept Request
                                    </button>

                                    <button
                                        type="button"
                                        disabled
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <X size={18} />
                                        Decline
                                    </button>
                                </>
                            )}

                        {profile.friendship.status === "PENDING" &&
                            profile.friendship.direction === "SENT" && (
                                <button
                                    type="button"
                                    disabled
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white/70 disabled:cursor-not-allowed"
                                >
                                    <Clock3 size={18} />
                                    Request Sent
                                </button>
                            )}

                        {profile.friendship.status !== "SELF" && (
                                <button
                                    type="button"
                                    disabled
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <MessageCircle size={18} />
                                    Message
                                </button>
                            )}
                        {profile.friendship.status !== "SELF" && (
                            <button type="button"
                                    disabled
                                    title="Report this user"
                                    className="inline-flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Flag size={18} />
                                Report
                            </button>
                        )}
                    </div>
                }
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
    );
}