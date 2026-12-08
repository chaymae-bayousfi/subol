import HeadSection from "./components/HeadSection";
import SearchUser from "./components/SearchUser";
import StatCards from "./components/StatCardSection";

export default function UsermanagentPage() {
    return (
        <div className="mx-auto max-w-9xl">
            <HeadSection />
            <StatCards />
            <SearchUser />
        </div>
    );
}
