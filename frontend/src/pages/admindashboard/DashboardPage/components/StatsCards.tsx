import { UsersRound, MapPinned, TentTree } from "lucide-react";
import { useState, useEffect, useContext } from "react";
import { GiHiking } from "react-icons/gi";
import { AuthContext } from "../../../../context/AuthContext";

type DashboardStats = {
    TotalUsers: number;
    Destinations: number;
    Activities: number;
    TotalTrips: number;
};

export default function StatsCards() {
    const auth = useContext(AuthContext);
    if (!auth) throw new Error("AuthContext is missing");
    const { accessToken, isInitializing } = auth;
    const [data , setData] = useState<DashboardStats>({
        TotalUsers: 0,
        Destinations: 0,
        Activities: 0,
        TotalTrips: 0,
    });
    const [error, setError] = useState("");
    useEffect(() => {
        if (isInitializing || !accessToken) return;
        fetch("http://localhost:3000/admin/users/getstats", {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        })
        .then(async res => {
            if (!res.ok) {
                const errData = await res.json().catch(() => null);
                throw new Error(errData?.message || "Failed to fetch stats");
            }
            return res.json();
        })
        .then(result => {
            setError("");
            setData(result);
        })
        .catch(err => {
            console.error(err);
            setError(err instanceof Error ? err.message : "Failed to fetch stats");
        });
        }, [accessToken, isInitializing]);
    const cards = [
        {
            title: "Total Users",
            value: data.TotalUsers,
            icon: UsersRound,
            iconColor: "text-[#19D98B]",
            iconBg: "bg-[#123B2A]/40",
        },
        {
            title: "Destinations",
            value: data.Destinations,
            icon: MapPinned,
            iconColor: "text-[#4DAAFF]",
            iconBg: "bg-[#102B40]/40",
        },
        {
            title: "Activities",
            value: data.Activities,
            icon: GiHiking,
            iconColor: "text-[#D99777]",
            iconBg: "bg-[#D99777]/20",
        },
        {
            title: "Total Trips",
            value: data.TotalTrips,
            icon: TentTree,
            iconColor: "text-[#39DC8B]",
            iconBg: "bg-[#103A27]/40",
        },
    ];
    return (
        <>
        {error && (
            <p className="pt-4 text-sm text-red-400">{error}</p>
        )}
        <section className="py-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ">
            {cards.map((card)=>{
                const Icon = card.icon;

                return (
                    <div key={card.title}
                        className="flex items-center gap-4 rounded-xl overflow-hidden border border-white/5 bg-[#1D2220] 
                        p-5 transition-all duration-300 ease-out hover:-translate-y-1  hover:border-emerald-900">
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
        </>
    );

}
