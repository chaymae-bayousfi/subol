import type { ProfileData, ProfileStats as ProfileStatsData } from "../ProfilePage";
import { Link } from "react-router-dom";
import {  Pencil, Plus, Settings,  } from "lucide-react";

import ProfileAvatar from "./ProfileAvatar";
import ProfileInfo from "./ProfileInfo";
import ProfileStats from "./ProfileStats";
import type { ReactNode } from "react";
type ProfileHeaderProps = {
    profile: ProfileData;
    stats: ProfileStatsData;
    actions: ReactNode;
}
export default function ProfileHeader({profile, stats, actions}: ProfileHeaderProps ) {

    const fullName = `${profile.firstName} ${profile.lastName}`.trim();
    

    return (
        <section className="border-b border-white/10 px-4 py-10 md:px-8">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
                
                <ProfileAvatar avatarUrl={profile.avatarUrl} fullName={fullName} />

                <div className="min-w-0 flex-1 space-y-5">

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h1 className="break-all text-3xl font-semibold text-white">
                            @{profile.userName}
                            <span className="text-[#D9A477]">.</span>
                        </h1>

                        {/* <div className="flex flex-wrap items-center gap-3">
                            <button type="button" onClick={onEditProfile}
                                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white transition hover:border-[#D9A477]/40 hover:bg-[#2B322E]"
                            >
                                <Pencil size={17} />
                                Edit Profile
                            </button>

                            <Link to="/postes/create" className="inline-flex items-center gap-2 rounded-xl bg-[#A8CBB4] px-4 py-3 text-sm font-semibold text-[#193526] transition hover:bg-[#C1DCC8]">
                                <Plus size={18} />
                                Create Post
                            </Link>

                            <Link to="/settings" className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#202523] text-white transition hover:bg-[#2B322E]">
                                <Settings size={19} />
                            </Link>
                        </div> */}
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
