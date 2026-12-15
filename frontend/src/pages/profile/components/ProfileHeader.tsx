import { getAvatarUrl } from "@/utils/getAvatarUrl";
import type { ProfileData, ProfileStats as ProfileStatsData } from "../ProfilePage";

import ProfileAvatar from "./ProfileAvatar";
import ProfileInfo from "./ProfileInfo";
import ProfileStats from "./ProfileStats";
import type { ReactNode } from "react";
type ProfileHeaderProps = {
    profile: ProfileData;
    stats: ProfileStatsData;
    actions: ReactNode;
    isOnline: boolean | null;
}
export default function ProfileHeader({profile, stats, actions, isOnline}: ProfileHeaderProps ) {

    const fullName = `${profile.firstName} ${profile.lastName}`.trim();
    const avatarUrl = getAvatarUrl(profile.avatarUrl);

    return (
        <section className="border-b border-white/10 px-4 py-10 md:px-8">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
                
                <ProfileAvatar
                    avatarUrl={avatarUrl}
                    fullName={fullName}
                    isOnline={isOnline}
                />

                <div className="min-w-0 flex-1 space-y-5">

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h1 className="break-all text-3xl font-semibold text-white">
                            @{profile.userName}
                            <span className="text-[#D9A477]">.</span>
                        </h1>
                        <div>
                            {actions}
                        </div>
                    </div>

                    <ProfileStats stats={stats} />

                    <ProfileInfo firstName={profile.firstName} lastName={profile.lastName} bio={profile.bio} location={profile.location}/>
                </div>
            </div>
        </section>
    );
}
