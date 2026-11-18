import HeadSection from "./components/HeadSection";
import SearchUser from "./components/SearchUser";
import StatCards from "./components/StatCardSection";

export default function UsermanagentPage() {
    return (
        <div className="mx-auto max-w-9xl">
            <HeadSection />
            <StatCards stats={{
                TotalUsers: 0,
                NewUsers: 0,
                BannedUsers: 0,
                ActiveUsers: 0,
            }} />
            <SearchUser />
        </div>
    );
}
