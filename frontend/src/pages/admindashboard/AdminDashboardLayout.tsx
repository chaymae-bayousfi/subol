import { Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Navebar from "@/components/Navbar";

export default function AdminDashboardLayout(){
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
        useEffect(() => {
            const desktopQuery = window.matchMedia("(min-width: 1024px)");
            const closeOnDesktop = (event: MediaQueryListEvent) => {
                if (event.matches) setIsSidebarOpen(false);
            };
            const closeOnEscape = (event: KeyboardEvent) => {
                if (event.key === "Escape") setIsSidebarOpen(false);
            };
            const previousOverflow = document.body.style.overflow;
    
            desktopQuery.addEventListener("change", closeOnDesktop);
            window.addEventListener("keydown", closeOnEscape);
            if (isSidebarOpen) document.body.style.overflow = "hidden";
    
            return () => {
                desktopQuery.removeEventListener("change", closeOnDesktop);
                window.removeEventListener("keydown", closeOnEscape);
                document.body.style.overflow = previousOverflow;
            };
        }, [isSidebarOpen] );
    return (
        <div className="flex min-h-dvh min-w-0 overflow-x-hidden bg-[#101412] text-[#e8e8e5]">
            <aside className="sticky top-0 hidden h-dvh w-[16.25rem] shrink-0 overflow-y-auto overflow-x-hidden border-r border-[#252a27] bg-[#0c100e] lg:block">
                <Sidebar />
            </aside>
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="h-16 shrink-0 border-b border-[#252a27] sm:h-20">
                    <Navebar
                        onMenuClick={() => setIsSidebarOpen((open) => !open)}
                        isSidebarOpen={isSidebarOpen}
                    />
                </header>
                <main className="min-h-0 min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
            {isSidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        type="button"
                        aria-label="Close dashboard navigation"
                        onClick={() => setIsSidebarOpen(false)}
                        className="absolute inset-0 bg-black/60"
                    />
                    <aside
                        id="mobile-dashboard-sidebar"
                        className="absolute inset-y-0 left-0 w-[min(85vw,16.25rem)] overflow-y-auto overflow-x-hidden border-r border-[#252a27] bg-[#0c100e] shadow-2xl"
                    >
                        <Sidebar onNavigate={() => setIsSidebarOpen(false)} />
                    </aside>
                </div>
            )}
        </div>
    );
}