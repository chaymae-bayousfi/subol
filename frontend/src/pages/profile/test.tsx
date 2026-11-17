
import { Link, useParams } from "react-router-dom";
import { UserPlus, MessageCircle } from "lucide-react";

import ProfileHeader from "./components/ProfileHeader";
import type { ProfileData, ProfileStats } from "@/types/profile";

export default function UserProfilePage() {
    const { userId } = useParams<{ userId: string }>();

    // Temporary data - replace with backend API later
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
        <div className="min-h-screen">
            <ProfileHeader
                profile={profile}
                stats={stats}
                actions={
                    <>
                        <button
                            type="button"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] transition hover:bg-[#C1DCC8]"
                            disabled
                            title="Friend requests coming soon"
                        >
                            <UserPlus size={18} />
                            Add Friend
                        </button>

                        <button
                            type="button"
                            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white transition hover:border-[#D9A477]/40 hover:bg-[#2B322E]"
                            disabled
                            title="Messaging integration coming soon"
                        >
                            <MessageCircle size={18} />
                            Message
                        </button>
                    </>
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
                        No public posts to display yet.
                    </p>
                </div>
            </section>
        </div>
    );
}
