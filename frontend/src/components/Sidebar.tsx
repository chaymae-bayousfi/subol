import {Map, Compass, LayoutDashboard, MessageCircle, Settings, ShieldCheck, Users, CircleUserRound, Bell, LogOut , HomeIcon} from "lucide-react";
import Logo from "./logo";
import { NavLink } from "react-router-dom";

import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";



const navigationItems = [
    {label: "Home", path: "/feed", icon : HomeIcon},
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

    const {logout}= useAuth();
    const navigate = useNavigate();

    const handleLogout = async() => {
        await logout();
        navigate("/login", {replace: true});
    };

    return (
        <div className="flex h-full min-h-0 flex-col p-4">
            {/* Logo */}
            <div className="mb-10 shrink-0 px-2">
                <Logo />
            </div>

            {/* Navigation */}
            <nav className="flex flex-col gap-2">
                {navigationItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                                    isActive
                                        ? "bg-green-900/40 text-green-200"
                                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                                }`
                            }
                        >
                            <Icon className="h-5 w-5 shrink-0" />
                            <span className="truncate">{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* Logout */}
            <div className="mt-auto shrink-0 border-t border-white/10 pt-5">
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-left text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                >
                    <LogOut size={19} className="shrink-0" />
                    <span className="truncate text-sm">Logout</span>
                </button>
            </div>
        </div>
    );
}
