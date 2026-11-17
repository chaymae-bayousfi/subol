import { Link, useParams } from "react-router-dom";
import type { ProfileData, ProfileStats } from "./ProfilePage";
import ProfileHeader from "./components/ProfileHeader";
import { MessageCircle, UserPlus } from "lucide-react";

export default function UserProfilePage(){
    const {userId} = useParams<{userId: string}>();

    const profile: ProfileData = {
        firstName: "Sara",
        lastName: "Bennani",
        userName: "sara_travels",
        bio: "Exploring new places, discovering cultures and sharing adventures.",
        avatarUrl: null,
        location: "Marrakech, Morocco",
    };

    const stats: ProfileStats = {
        myTrips: 12,
        upcomingTrips: 3,
        myFriends: 86,
        sharedMemories: 24,
    };


    return (
        <div>
            <ProfileHeader 
                profile={profile}
                stats={stats}
                actions={
                     <div className="flex flex-wrap items-center gap-3">
                         <Link
                            to=""
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white transition hover:border-[#D9A477]/40 hover:bg-[#2B322E]"
                        >
                            <UserPlus size={18} />
                            Add Friend
                        </Link>

                        <Link
                            to=""
                            className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] transition hover:bg-[#C1DCC8]"
                        >
                            <MessageCircle size={18} />
                            Message
                        </Link>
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