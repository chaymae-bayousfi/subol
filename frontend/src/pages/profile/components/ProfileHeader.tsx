import { Label } from "@/components/ui/label";
import type { ProfileData, ProfileStats } from "../ProfilePage";
import { Link } from "react-router-dom";
import { MapPin, Pencil, Plus, Settings, UserRound } from "lucide-react";

type ProfileHeaderProps = {
    profile: ProfileData;
    stats: ProfileStats;
    onEditProfile: () => void
}
export default function ProfileHeader({profile, stats, onEditProfile}: ProfileHeaderProps ) {

    const fullName = `${profile.firstName} ${profile.lastName}`.trim();
    
    const avatarUrl = profile.avatarUrl
        ? profile.avatarUrl.startsWith("http") 
            ? profile.avatarUrl
            : `http://localhost:3000${profile.avatarUrl}`
        : null;

const statistics = [
    { Label: "My Trips", value: stats.myTrips, accent: false },
    { Label: "Upcoming Trips", value: stats.upcomingTrips, accent: true },
    { Label: "Friends", value: stats.myFriends, accent: false },
    { Label: "Shared Memories", value: stats.sharedMemories, accent: true },
];

    return (
        <section className="border-b border-white/10 px-4 py-10 md:px-8">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
                
                <div className="flex shrink-0 justify-center lg:w-56">
                    <div className="flex h-48 w-48 items-center justify-center rounded-full bg-[conic-gradient(from_45deg,#A8CBB4_0%,#A8CBB4_55%,#D9A477_78%,#A8CBB4_100%)] p-[3px] shadow-[0_0_20px_rgba(168,203,180,0.18)]">
                        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[4px] border-[#151A17] bg-[#203B2C]">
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
                </div>

                <div className="min-w-0 flex-1 space-y-5">

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h1 className="break-all text-3xl font-semibold text-white">
                            @{profile.userName}
                            <span className="text-[#D9A477]">.</span>
                        </h1>

                        <div className="flex flex-wrap items-center gap-3">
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
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
                        {statistics.map((stats) => (
                            <div key={stats.Label}
                                className="flex items-baseline gap-2"
                            >
                                <span
                                    className={`text-2xl font-semibold ${
                                        stats.accent ? "text-[#D9A477]" : "text-white"
                                    }`}
                                >
                                    {stats.value}
                                </span>
                                <span className="text-sm text-white/56">
                                    {stats.Label}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <span className="h-4 w-1 rounded-full bg-[#D9A477]" />

                            <h2 className="text-base font-semibold text-white">
                                {fullName}
                            </h2>
                        </div>

                        {profile.bio && (
                           <p className="min-w-0 max-w-full line-clamp-3 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-sm leading-relaxed text-white/60">
                                {profile.bio}
                            </p>
                        )}

                        {profile.location && (
                            <div className="flex items-center gap-2 text-sm text-white/65">
                                <MapPin size={17}className="text-[#D9A477]"/>
                                <span>{profile.location}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
