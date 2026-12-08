
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Sidebar";
import Navebar from "../Navbar";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
// import Footer from "@/components/Footer";

export default function DashboardLayout() {
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

    useEffect(() => {
        const desktopBreakpoint = window.matchMedia("(min-width: 1024px)");
        const closeSidebarOnDesktop = (event: MediaQueryListEvent) => {
            if (event.matches) {
                setIsMobileSidebarOpen(false);
            }
        };

        desktopBreakpoint.addEventListener("change", closeSidebarOnDesktop);
        return () => desktopBreakpoint.removeEventListener("change", closeSidebarOnDesktop);
    }, []);

    return (
        <Dialog open={isMobileSidebarOpen} onOpenChange={setIsMobileSidebarOpen}>
            <div className="flex min-h-dvh min-w-0 bg-[#101412] text-[#e8e8e5]">
                <aside className="sticky top-0 hidden h-dvh w-[16.25rem] shrink-0 overflow-y-auto overflow-x-hidden border-r border-[#252a27] bg-[#0c100e] lg:block">
                    <Sidebar />
                </aside>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="h-20 shrink-0 border-b border-[#252a27]">
                        <Navebar
                            onMenuClick={() => setIsMobileSidebarOpen(true)}
                            isSidebarOpen={isMobileSidebarOpen}
                        />
                    </header>

                    <main className="min-h-0 min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                        <Outlet />
                    </main>

                    {/* <Footer /> */}
                </div>
            </div>

            <DialogContent
                id="mobile-dashboard-sidebar"
                className="!fixed !inset-y-0 !left-0 !top-0 !h-dvh !w-[min(85vw,260px)] !max-w-none !translate-x-0 !translate-y-0 !gap-0 !overflow-y-auto !rounded-none border-r border-[#252a27] bg-[#0c100e] p-0 text-[#e8e8e5] lg:hidden"
            >
                <DialogTitle className="sr-only">Dashboard navigation</DialogTitle>
                <Sidebar onNavigate={() => setIsMobileSidebarOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}
