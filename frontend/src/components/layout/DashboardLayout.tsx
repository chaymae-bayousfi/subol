
import { Outlet } from "react-router-dom";
import Sidebar from "../Sidebar";
import Navebar from "../Navbar";
import Footer from "@/components/Footer";

export default function DashboardLayout() {
    return (
<<<<<<< HEAD
        <div className="flex min-h-screen bg-[#101412] text-[#e8e8e5]">
            <aside className="w- shrink-0 border-r border-[#252a27] bg-[#0c100e]">
=======
        <div className="flex min-h-dvh bg-[#101412] text-[#e8e8e5]">
            <aside className="sticky top-0 h-dvh w-[16.25rem] shrink-0 overflow-y-auto overflow-x-hidden border-r border-[#252a27] bg-[#0c100e]">
>>>>>>> feature/auth
                <Sidebar />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="h-20 shrink-0 border-b border-[#252a27]">
                    <Navebar />
                </header>

                <main className="min-h-0 flex-1 p-8">
                    <Outlet />
                </main>

                <Footer />
            </div>
        </div>
    );
}
