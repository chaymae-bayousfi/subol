import { useState, useEffect, useContext, use } from "react";
import { Search, X } from "lucide-react";
import { AuthContext } from "../../../context/AuthContext";
import type { User } from "./ProfileCards";
import UserProfileCard from "./ProfileCards";

export default function SearchUser() {
    const auth = useContext(AuthContext);
    if (!auth) throw new Error("AuthContext is missing");
    const { accessToken, isInitializing } = auth;
    const [search, setSearch] = useState("");
    const [users, setUsers] = useState<User[]>([]);
    const [RoleError, setRoleError] = useState<Record<string, string>>({});
    useEffect(() => {
        if (isInitializing || !accessToken) return;
        fetch("http://localhost:3000/admin/users/profilecontent", {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        })
            .then(async res => {
                if (!res.ok) {
                    const error = await res.json();
                    throw new Error(error.message || "Failed to fetch users");
                }
                return res.json();
            })
            .then(data => {
                if (!Array.isArray(data)) throw new Error("Invalid users response");
                setUsers(data);
            })
            .catch(console.error);
    }, [accessToken, isInitializing]);
    const filteredUsers = users.filter(user =>
        `${user.profile?.userName ?? ""} ${user.profile?.lastName ?? ""} 
        ${user.profile?.firstName ?? ""}  ${user.email.split("@")[0]}`
            .toLowerCase()
            .includes(search.toLowerCase()) );
    const handleRoleChange = async (id: string, newRole: string) => {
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
        });
        if (!res.ok) {
        const errData = await res.json().catch(() => null);
        const message = Array.isArray(errData?.message)
            ? errData.message.join(", ")
            : errData?.message;
        throw new Error(message || "Failed to update role");
        }
        setUsers((prev) =>
        prev.map((u) => u.id === id ? { ...u, role: { ...u.role, name: newRole }} : u));
    }catch (error) {
  const message = error instanceof Error ? error.message : "Something went wrong";
    setRoleError(prev => ({ ...prev, [id]: message }));
    setTimeout(() => {setRoleError(prev => ({ ...prev, [id]: "" }));}, 2000);
    }}
    return (
        <section className="mt-7 space-y-4 overflow-hidden">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:max-w-md">
                    <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search users by username, email..."
                        className="w-full bg-[#101612] border border-[#1F2624] text-white text-sm rounded-xl pl-10 pr-10 py-2.5 
                        placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#D9A477]/50 focus:border-[#D9A477] transition-all"/>
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white" >
                            <X size={16} />
                        </button> )}
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-6 overflow-hidden">
                {filteredUsers.length > 0 ? (
                    filteredUsers.map(user => (
                        <UserProfileCard
                            err={RoleError[user.id] || ""}
                            key={user.id}
                            user={user}
                            onProfile={user => console.log("View", user)}
                            onRolechange={handleRoleChange}
                            onEdit={(updatedUser) => { setUsers((prevUsers) => prevUsers.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
                            }}
                            onBan={(id, isActive) => { setUsers(prev => prev.map(u => u.id === id ? { ...u, isActive } : u) );
                            }}
                            onDelete={(id) => {
                                setUsers(prev =>
                                    prev.filter(u => u.id !== id));
                            }}/>
                    ))
                ) : (
                    <p className="text-neutral-400 text-sm">
                        No users found.
                    </p>
                )}
            </div>
        </section>
    );
}
