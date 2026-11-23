import HeadSection from "./components/HeadSection";
import SearchUser from "./components/SearchUser";
import StatCards from "./components/StatCardSection";
import UserProfileCard from "./components/ProfileCards";
import type { User } from "./components/ProfileCards";
import { useState, useEffect } from "react";

export default function UsermanagentPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
       fetch("http://localhost:3000/admin/users/profilecontent")
         .then((res) => {
           if (!res.ok) throw new Error("Failed to fetch profiles");
           return res.json();
         })
         .then((result: User[]) => setUsers(result))
         .catch(console.error)
         .finally(() => setLoading(false));
     }, []);
    
     if (loading) return <p className="text-white">Loading profiles...</p>;
    return (
        <div className="mx-auto max-w-9xl">
            <HeadSection />
            <StatCards />
            <SearchUser />
            <div className="grid grid-cols-1 md:grid-cols-2 overflow-hidden xl:grid-cols-3 gap-5 mt-6 ">
            {users.map((u) => (
                <UserProfileCard
                key={u.id}
                user={u}
                onProfile={(user) => console.log("View", user)}
                onEdit={(user) => console.log("Edit", user)}
                onDelete={(user) => console.log("Delete", user)}
                />
            ))}
            </div>
        </div>
    );
}
