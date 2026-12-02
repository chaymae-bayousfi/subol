import { UsersRound } from "lucide-react";
import { AiOutlineUserAdd } from "react-icons/ai";
import { FaRegCheckCircle } from "react-icons/fa";
import { useState, useEffect, useContext } from "react";
import { RiAdminLine } from "react-icons/ri";
import { AuthContext } from "../../../context/AuthContext";

type DashboardStats = {
    TotalUsers: number;
    NewUsers: number;
    TotalAdminUsers: number;
    ActiveUsers: number;
};

export default function StatCards() {
    const auth = useContext(AuthContext);
    if (!auth) {
        throw new Error("AuthContext is missing");
    }
    const { accessToken, isInitializing } = auth;
    const [data, setData] = useState<DashboardStats>({
        TotalUsers: 0,
        NewUsers: 0,
        TotalAdminUsers: 0,
        ActiveUsers: 0,
    });
    useEffect(() => {
        if (isInitializing || !accessToken) return;
        async function fetchStats() {
            try {
                const response = await fetch(
                    "http://localhost:3000/admin/users/usermanagementstats",
                    { headers: {  Authorization: `Bearer ${accessToken}`}
                });
                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.message || "Failed to fetch stats");
                }
                const result: DashboardStats = await response.json();
                console.log("Analytics data:", result);
                setData(result);
            } catch (error) {
                console.error("Stats fetching error:", error);
            }
        }
        void fetchStats();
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
            title: "New Users",
            value: data.NewUsers,
            icon: AiOutlineUserAdd,
            iconColor: "text-[#4DAAFF]",
            iconBg: "bg-[#102B40]/40",
        },
        {
            title: "Active Users",
            value: data.ActiveUsers,
            icon: FaRegCheckCircle,
            iconColor: "text-[#39DC8B]",
            iconBg: "bg-[#103A27]/40",
        },
        {
            title: "Total Admin Users",
            value: data.TotalAdminUsers,
            icon: RiAdminLine,
            iconColor: "text-[#e7505a]",
            iconBg: "bg-[#3A211D]/40",
        },
    ];
    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {const Icon = card.icon;
                return (
                    <div key={card.title} className="flex items-center gap-4 rounded-xl overflow-hidden border border-white/5 bg-gradient-to-br from-[#092B24]/20 to-[#092B24]/60 p-5 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-900">
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}>
                            <Icon size={23} className={card.iconColor} />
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