import { Compass, LayoutDashboard, MessageCircle, Settings, ShieldCheck, Users, CircleUserRound, Bell, LogOut } from "lucide-react";
import Logo from "./logo";
import { NavLink } from "react-router-dom";



const navigationItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Trips", path: "/trips", icon: Map },
    { label: "Explore", path: "/explore", icon: Compass },
    { label: "Messages", path: "/chat", icon: MessageCircle },
    { label: "Friends", path: "/friends", icon: Users },
    { label: "Notifications", path: "/notifications", icon: Bell },
    { label: "Safety", path: "/safety", icon: ShieldCheck },
    { label: "Profile", path: "/profile", icon: CircleUserRound },
    { label: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
    return(
        <div className="flex h-full flex-col p-5">
            <div className="mb-10 px-3">
                <Logo />
            </div>

            <nav className="flex flex-col gap-2">
                {navigationItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink 
                            key={item.path}
                            to={item.path}
                            className={({isActive}) =>
                                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors ${
                                    isActive
                                        ? "bg-green-900/40 text-green-200"
                                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                                }`
                            }
                        >
                            {/* <Icon size={19} /> */}
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="mt-auto border-t border-white/10 pt-5">
                <div className="flex items-center gap-3 px-3 text-gray-400">
                    <LogOut size={19}/>
                    <span className="text-sm">Logout</span>
                </div>
            </div>
        </div>
    );
}