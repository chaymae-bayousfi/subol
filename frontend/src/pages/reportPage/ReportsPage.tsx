import HeadSection from "./components/headsection";
import ReportSection from "./components/ReportSection";

export default function ReportsPage() {
    return (
        <main className="min-h-screen bg-[#141815] px-5 py-7 md:px-8">
            <div className="mx-auto max-w-7xl">
                <HeadSection />
                <ReportSection />
            </div>
        </main>
    );
}
