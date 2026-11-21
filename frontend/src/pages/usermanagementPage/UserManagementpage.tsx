import HeadSection from "./components/HeadSection";
import SearchUser from "./components/SearchUser";
import StatCards from "./components/StatCardSection";
import UserProfileCard from "./components/ProfileCards";
import {users} from "./components/fakedata"

export default function UsermanagentPage() {
    return (
        <div className="mx-auto max-w-9xl">
            <HeadSection />
            <StatCards />
            <SearchUser />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mt-6">
                {users.map((user) => (
                <UserProfileCard key={user.id} user={user} />
                ))}
            </div>
        </div>
    );
}
