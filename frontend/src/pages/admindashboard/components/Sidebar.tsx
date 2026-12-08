import Logo from "../../../components/logo";
import { GiHiking } from "react-icons/gi";
import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { Map,HomeIcon, LayoutDashboard, MessageCircle, ShieldCheck, Users, CircleUserRound, Bell, LogOut } from "lucide-react";


const navigationItems = [
    { label: "Admin Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    {label: "Home", path: "/feed", icon : HomeIcon},
    { label: "Trips", path: "/trips", icon: Map },
    { label: "Messages", path: "/chat", icon: MessageCircle },
    { label: "Friends", path: "/friends", icon: Users },
    { label: "Notifications", path: "/notifications", icon: Bell },
    { label: "Safety", path: "/safety", icon: ShieldCheck },
    { label: "User Management", path: "/admin/user-management", icon: Users },
    { label: "Destinations", path: "/admin/destinations", icon: Map },
    { label: "Activity", path: "/admin/activity", icon: GiHiking },
    { label: "Profile", path: "/profile", icon: CircleUserRound },
    // { label: "Settings", path: "/settings", icon: Settings },
];

type SidebarProps = {
    onNavigate?: () => void;
};

export default function Sidebar({onNavigate}: SidebarProps) {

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
                            onClick={onNavigate}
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