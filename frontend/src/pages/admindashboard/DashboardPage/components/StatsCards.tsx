import { UsersRound, MapPinned, Flag, TentTree} from "lucide-react";

type DashboardStats = {
    TotalUsers: number;
    Destinations: number;
    Reports: number;
    ActiveTrips: number;
};

type StatsCardsProps = {
    stats : DashboardStats;
};

export default function StatsCards({stats}: StatsCardsProps ) {

    const cards = [
        {
            title: "Total Users",
            value: stats.TotalUsers,
            icon: UsersRound,
            iconColor: "text-[#19D98B]",
            iconBg: "bg-[#123B2A]/40",
        },
        {
            title: "Destinations",
            value: stats.Destinations,
            icon: MapPinned,
            iconColor: "text-[#4DAAFF]",
            iconBg: "bg-[#102B40]/40",
        },
        {
            title: "Reports",
            value: stats.Reports,
            icon: Flag,
            iconColor: "text-[#FF6262]",
            iconBg: "bg-[#3A211D]/40",
        },
        {
            title: "Active Trips",
            value: stats.ActiveTrips,
            icon: TentTree,
            iconColor: "text-[#39DC8B]",
            iconBg: "bg-[#103A27]/40",
        },
    ];

    return (
        <section className="py-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ">
            {cards.map((card)=>{
                const Icon = card.icon;

                return (
                    <div key={card.title}
                        className="flex items-center gap-4 rounded-xl overflow-hidden border border-white/5 bg-[#1D2220] p-5 transition-all duration-300 ease-out hover:-translate-y-1  hover:border-emerald-900"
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
            })}
        </section>
    );

}