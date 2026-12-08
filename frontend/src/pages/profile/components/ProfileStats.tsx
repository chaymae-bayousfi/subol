import type { ProfileStats as ProfileStatsData} from "../ProfilePage";


type ProfileStatsProps = {
    stats: ProfileStatsData;
};

export default function ProfileStats({stats}: ProfileStatsProps){

    const statistics = [
        { Label: "My Trips", value: stats.myTrips, accent: false },
        { Label: "Upcoming Trips", value: stats.upcomingTrips, accent: true },
        { Label: "Friends", value: stats.myFriends, accent: false },
        { Label: "Shared Memories", value: stats.sharedMemories, accent: true },
    ];

    return (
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
    )
}