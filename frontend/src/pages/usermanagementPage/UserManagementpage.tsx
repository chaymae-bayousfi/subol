import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import HeadSection from "./components/HeadSection";
import SearchUser from "./components/SearchUser";
import StatCards, { type DashboardStats } from "./components/StatCardSection";

export default function UsermanagentPage() {
    const auth = useContext(AuthContext);
    if (!auth) {
        throw new Error("AuthContext is missing");
    }
    const { accessToken, isInitializing } = auth;
    const [stats, setStats] = useState<DashboardStats>({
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
                    { headers: { Authorization: `Bearer ${accessToken}` } }
                );
                if (!response.ok) return;
                const result: DashboardStats = await response.json();
                setStats(result);
            } catch (error) {
                console.error("Stats fetching error:", error);
            }
        }
        void fetchStats();
    }, [accessToken, isInitializing]);
    return (
        <div className="mx-auto max-w-9xl">
            <HeadSection />
            <StatCards data={stats} />
            <SearchUser setStats={setStats} />
        </div>
    );
}
