import {Map, Compass, LayoutDashboard, MessageCircle, Settings, ShieldCheck, Users, CircleUserRound, Bell, LogOut } from "lucide-react";
import Logo from "./logo";
import { NavLink, replace } from "react-router-dom";

import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";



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

    const {logout}= useAuth();
    const navigate = useNavigate();

    const handleLogout = async() => {
        await logout();
        navigate("/login", {replace: true});
    };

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
                            <Icon size={19} />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="mt-auto border-t border-white/10 pt-5">
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-left text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                >
                    <LogOut size={19}/>
                    <span className="text-sm">Logout</span>
                </button>
            </div>
        </div>
    );
}