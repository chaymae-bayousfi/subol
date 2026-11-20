import Logo from "../../../components/logo";
import { GiHiking } from "react-icons/gi";
import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { Map,Compass, LayoutDashboard, MessageCircle, Settings, ShieldCheck, Users, CircleUserRound, Bell, LogOut } from "lucide-react";


const navigationItems = [
    { label: "Admin Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Trips", path: "/admin/trips", icon: Map },
    { label: "Explore", path: "/admin/explore", icon: Compass },
    { label: "Messages", path: "/chat", icon: MessageCircle },
    // { label: "Messages", path: "/admin/chat", icon: MessageCircle },
    { label: "Friends", path: "/admin/friends", icon: Users },
    { label: "Notifications", path: "/admin/notifications", icon: Bell },
    { label: "Safety", path: "/admin/safety", icon: ShieldCheck },
    { label: "Profile", path: "/admin/profile", icon: CircleUserRound },
    { label: "User Management", path: "/admin/user-management", icon: Users },
    { label: "Destinations", path: "/admin/destinations", icon: Map },
    { label: "Activity", path: "/admin/activity", icon: GiHiking },
    { label: "Reports", path: "/admin/reports", icon: ShieldCheck },
    { label: "Settings", path: "/admin/settings", icon: Settings },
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
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-left text-gray-400 
                    transition-colors hover:bg-red-500/10 hover:text-red-400">
                    <LogOut size={19}/>
                    <span className="text-sm">Logout</span>
                </button>
            </div>
        </div>
    );
}