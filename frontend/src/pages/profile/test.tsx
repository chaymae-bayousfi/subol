
import { MapPin, Pencil, Plus, Settings, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import type { ProfileData, ProfileStats } from "../types";

type ProfileHeaderProps = {
    profile: ProfileData;
    stats: ProfileStats;
};

export default function ProfileHeader({
    profile,
    stats,
}: ProfileHeaderProps) {
    const fullName =
        `${profile.firstName} ${profile.lastName}`.trim();

    const avatarUrl = profile.avatarUrl
        ? profile.avatarUrl.startsWith("http")
            ? profile.avatarUrl
            : `http://localhost:3000${profile.avatarUrl}`
        : null;

    const statistics = [
        { label: "My Trips", value: stats.myTrips },
        { label: "Upcoming Trips", value: stats.upcomingTrips },
        { label: "Friends", value: stats.myFriends },
        { label: "Shared Memories", value: stats.sharedMemories },
    ];

    return (
        <section className="border-b border-white/10 px-4 py-10 md:px-8">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start">

                {/* AVATAR */}
                <div className="flex shrink-0 justify-center lg:w-56">
                    <div className="flex h-48 w-48 items-center justify-center overflow-hidden rounded-full border-4 border-[#A8CBB4] bg-[#203B2C] p-1">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={fullName}
                                className="h-full w-full rounded-full object-cover"
                            />
                        ) : (
                            <UserRound
                                size={70}
                                className="text-[#A8CBB4]"
                            />
                        )}
                    </div>
                </div>

                {/* PROFILE INFORMATION */}
                <div className="min-w-0 flex-1 space-y-5">

                    {/* USERNAME + ACTIONS */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h1 className="break-all text-3xl font-semibold text-white">
                            @{profile.userName}
                        </h1>

                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                to="/profile/edit"
                                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#202523] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#2B322E]"
                            >
                                <Pencil size={17} />
                                Edit Profile
                            </Link>

                            <Link
                                to="/posts/create"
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
                    </div>

                    {/* STATISTICS */}
                    <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
                        {statistics.map((stat) => (
                            <div
                                key={stat.label}
                                className="flex items-baseline gap-2"
                            >
                                <span className="text-2xl font-semibold text-white">
                                    {stat.value}
                                </span>
                                <span className="text-sm text-white/65">
                                    {stat.label}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* NAME + BIO */}
                    <div className="space-y-2">
                        <h2 className="text-base font-semibold text-white">
                            {fullName}
                        </h2>

                        {profile.bio && (
                            <p className="max-w-3xl whitespace-pre-line text-sm leading-6 text-white/70">
                                {profile.bio}
                            </p>
                        )}

                        {/* LOCATION */}
                        {profile.location && (
                            <div className="flex items-center gap-2 text-sm text-white/65">
                                <MapPin
                                    size={17}
                                    className="text-[#D9A477]"
                                />
                                <span>{profile.location}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
