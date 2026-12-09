import { Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navebar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function DashboardLayout(){
    return (
        <div className="flex min-h-screen bg-[#101412] text-[#e8e8e5]">
            <aside className="w-[260px] shrink-0 border-r border-[#252a27] bg-[#0c100e]">
                <Sidebar />
            </aside>
            <div className="min-w-0 flex-1">
                <header className="h-20 border-b border-[#252a27]">
                    <Navebar />
                </header>
                <main className="p-8">
                    <Outlet />
                </main>
                <Footer />
            </div>
        </div>
    );
}