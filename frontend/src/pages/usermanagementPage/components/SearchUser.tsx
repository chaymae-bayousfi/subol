import { useState, useEffect, useContext, useRef } from "react";
import { Search, X } from "lucide-react";
import { AuthContext } from "../../../context/AuthContext";
import type { User } from "./ProfileCards";
import type { DashboardStats } from "./StatCardSection";
import UserProfileCard from "./ProfileCards";

type SearchUserProps = {
    setStats: React.Dispatch<React.SetStateAction<DashboardStats>>;
};

export default function SearchUser({ setStats }: SearchUserProps) {
    const auth = useContext(AuthContext);
    if (!auth) throw new Error("AuthContext is missing");
    const { accessToken, isInitializing } = auth;
    const [search, setSearch] = useState("");
    const [users, setUsers] = useState<User[]>([]);
    const [fetchError, setFetchError] = useState("");
    const [RoleError, setRoleError] = useState<Record<string, string>>({});
    const [currentPage, setCurrentPage] = useState(1);
    const sectionRef = useRef<HTMLElement>(null);
    const perPage = 9;
    useEffect(() => {
        if (isInitializing || !accessToken) return;
        fetch("http://localhost:3000/admin/users/profilecontent", {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        })
            .then(async res => {
                if (!res.ok) {
                    const error = await res.json().catch(() => null);
                    throw new Error(error?.message || "Failed to fetch users");
                }
                return res.json();
            })
            .then(data => {
                if (!Array.isArray(data)) throw new Error("Invalid users response");
                setFetchError("");
                setUsers(data);
            })
            .catch(err => {
                console.error(err);
                setFetchError(err instanceof Error ? err.message : "Failed to fetch users");
            });
    }, [accessToken, isInitializing]);
    const searchQuery = search.trim().toLowerCase();
    const filteredUsers = users.filter(user =>
        `${user.profile?.userName ?? ""} ${user.profile?.firstName ?? ""} ${user.profile?.lastName ?? ""} ${user.email}`
            .toLowerCase()
            .includes(searchQuery));
    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / perPage));
    const safePage = Math.min(currentPage, totalPages);
    const visibleUsers = filteredUsers.slice((safePage - 1) * perPage, safePage * perPage);
    const goToPage = (page: number) => {
        setCurrentPage(page);
        sectionRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    const handleRoleChange = async (id: string, newRole: string) => {
        const targetUser = users.find((u) => u.id === id);
        const oldRole = targetUser?.role?.name;
        try {
            setRoleError((prev) => ({ ...prev, [id]: "" }));
            const res = await fetch(
                `http://localhost:3000/admin/rbac/users/${id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({ role: newRole }),
                }
            );
            if (!res.ok) {
                const errData = await res.json().catch(() => null);
                const message = Array.isArray(errData?.message)
                    ? errData.message.join(", ")
                    : errData?.message;
                throw new Error(message || "Failed to update role");
            }
            setUsers((prev) =>prev.map((u) => (u.id === id ? { ...u, role: { ...u.role, name: newRole } } : u)));
            if (oldRole && oldRole !== newRole) {
                if (newRole === "USER") {
                    setStats((prev) => ({ ...prev, TotalUsers: prev.TotalUsers + 1 }));
                } else if (oldRole === "USER") {
                    setStats((prev) => ({ ...prev, TotalUsers: Math.max(0, prev.TotalUsers - 1) }));
                }
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "Something went wrong";
            setRoleError((prev) => ({ ...prev, [id]: message }));
            setTimeout(() => {
                setRoleError((prev) => ({ ...prev, [id]: "" }));
            }, 2000);
        }
    };
    const handleBan = (id: string, isActive: boolean) => {
        const targetUser = users.find((u) => u.id === id);
        setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isActive } : u)));
        if (targetUser && targetUser.isActive !== isActive) {
            setStats((prev) => ({
                ...prev,
                ActiveUsers: Math.max(0, prev.ActiveUsers + (isActive ? 1 : -1)),
            }));
        }
    };
    const handleDelete = (id: string) => {
        const targetUser = users.find((u) => u.id === id);
        setUsers((prev) => prev.filter((u) => u.id !== id));
        if (targetUser) {
            const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
            const createdTime = targetUser.createdAt ? new Date(targetUser.createdAt).getTime() : 0;
            const isNewUser = createdTime > 0 && (Date.now() - createdTime) <= SEVEN_DAYS_MS;
            setStats((prev) => ({
                ...prev,
                TotalUsers:
                    targetUser.role?.name === "USER"
                        ? Math.max(0, prev.TotalUsers - 1)
                        : prev.TotalUsers,
                ActiveUsers: targetUser.isActive ? Math.max(0, prev.ActiveUsers - 1) : prev.ActiveUsers,
                NewUsers: isNewUser ? Math.max(0, prev.NewUsers - 1) : prev.NewUsers,
                TotalAdminUsers:
                    targetUser.role?.name === "ADMIN"
                        ? Math.max(0, prev.TotalAdminUsers - 1)
                        : prev.TotalAdminUsers,
            }));
        }
    };
    return (
        <section ref={sectionRef} className="mt-7 space-y-4 overflow-hidden">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:max-w-md">
                    <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => {
                            setSearch(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Search users by username, email..."
                        className="w-full bg-[#101612] border border-[#1F2624] text-white text-sm rounded-xl pl-10 pr-10 py-2.5 
                        placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#D9A477]/50 focus:border-[#D9A477] transition-all"/>
                    {search && (
                        <button type="button" onClick={() => {
                            setSearch("");
                            setCurrentPage(1);
                        }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white">
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>
            {fetchError && (
                <p className="text-sm text-red-400">{fetchError}</p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-6 overflow-hidden">
                {visibleUsers.length > 0 ? (
                    visibleUsers.map(user => (
                        <UserProfileCard
                            err={RoleError[user.id] || ""}
                            key={user.id}
                            user={user}
                            onProfile={user => console.log("View", user)}
                            onRolechange={handleRoleChange}
                            onEdit={(updatedUser) => {
                                setUsers((prevUsers) =>
                                    prevUsers.map((u) => (u.id === updatedUser.id ? updatedUser : u))
                                );
                            }}
                            onBan={handleBan}
                            onDelete={handleDelete}/>
                    ))
                ) : (
                    <p className="text-neutral-400 text-sm">
                        No users found.
                    </p>
                )}
            </div>
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 pt-4">
                    <button type="button" disabled={safePage === 1} onClick={() => goToPage(safePage - 1)}
                        className="px-4 py-1.5 text-sm rounded-lg border border-[#1F2624] bg-[#101612] text-white hover:border-[#D9A477] disabled:opacity-40 transition-all">
                        Prev
                    </button>
                    <span className="text-sm text-neutral-400">
                        Page {safePage} of {totalPages}
                    </span>
                    <button type="button" disabled={safePage === totalPages} onClick={() => goToPage(safePage + 1)}
                        className="px-4 py-1.5 text-sm rounded-lg border border-[#1F2624] bg-[#101612] text-white hover:border-[#D9A477] disabled:opacity-40 transition-all">
                        Next
                    </button>
                </div>
            )}
        </section>
    );
}
