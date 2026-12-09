import {
  TentTree,
  CalendarDays,
  UsersRound,
  Images,
} from "lucide-react";

type DashboardStats = {
    myTrips: number;
    upcomingTrips: number;
    myFriends: number;
    sharedMemories: number;
};

type StatsCardsProps = {
    stats : DashboardStats;
    status: "loading" | "success" | "error";
    onRetry: () => void;
};

export default function StatsCards({stats, status, onRetry}: StatsCardsProps ) {

    const cards = [
        {
            title: "My Trips",
            value: stats.myTrips,
            icon: TentTree,
            iconColor: "text-[#A8B89A]",
            iconBg: "bg-[#315C45]/40",
        },
        {
            title: "Upcoming Trips",
            value: stats.upcomingTrips,
            icon: CalendarDays,
            iconColor: "text-[#D9A477]",
            iconBg: "bg-[#70513E]/40",
        },
        {
            title: "My Friends",
            value: stats.myFriends,
            icon: UsersRound,
            iconColor: "text-[#A8B89A]",
            iconBg: "bg-[#315C45]/40",
        },
        {
            title: "Shared Memories",
            value: stats.sharedMemories,
            icon: Images,
            iconColor: "text-[#D9A477]",
            iconBg: "bg-[#70513E]/40",
        },
    ];

    return (
        <section className="py-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ">
            {status === "error" ? (
                <div className="col-span-full rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-200" role="alert">
                    <p>Dashboard statistics could not be loaded.</p>
                    <button className="mt-2 font-semibold underline" onClick={onRetry}>
                        Try again
                    </button>
                </div>
            ) : status === "loading" ? (
                <p className="col-span-full text-sm text-white/60" aria-live="polite">
                    Loading dashboard statistics...
                </p>
            ) : (
            cards.map((card)=>{
                const Icon = card.icon;

                return (
                    <div key={card.title}
                        className="flex items-center gap-4 rounded-xl border border-white/5 bg-[#1D2220] p-5 transition-all duration-300 ease-out hover:-translate-y-1  hover:border-[#D9A477]"
                    >
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}>
                            <Icon size={23} className={card.iconColor}/>
                        </div>

                        <div>
                            <p className="font-serif text-3xl text-white">
                                {card.value}
                            </p>

                            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-white/65">
                                {card.title}
                            </p>
                        </div>
                    </div>
                );
            })
            )}
        </section>
    );

}