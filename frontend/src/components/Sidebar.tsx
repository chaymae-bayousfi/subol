import {Map, Compass, LayoutDashboard, MessageCircle, ShieldCheck, Users, CircleUserRound, Bell, LogOut , HomeIcon} from "lucide-react";
import Logo from "./logo";
import { GiHiking } from "react-icons/gi";
import { NavLink ,useNavigate,useLocation} from "react-router-dom";

import { useAuth } from "@/context/useAuth";
import { useState,useEffect } from "react";
import { useSocket } from "@/context/SocketProvider";

import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { getAvatarUrl } from "@/utils/getAvatarUrl";
import { MdLocationPin } from "react-icons/md";
import { FaUsersCog } from "react-icons/fa";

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
    // { label: "Settings", path: "/settings", icon: Settings },

];
const navigationItemsadmin = [
    { label: "Admin Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    {label: "Home", path: "/feed", icon : HomeIcon},
    { label: "Trips", path: "/trips", icon: Map },
    { label: "Messages", path: "/chat", icon: MessageCircle },
    { label: "Friends", path: "/friends", icon: Users },
    { label: "Notifications", path: "/notifications", icon: Bell },
    { label: "Safety", path: "/safety", icon: ShieldCheck },
    { label: "User Management", path: "/admin/user-management", icon: FaUsersCog },
    { label: "Destinations", path: "/destinations", icon: MdLocationPin },
    { label: "Activity", path: "/activities", icon: GiHiking },
    { label: "Profile", path: "/profile", icon: CircleUserRound },
];

type SidebarProps = {
    onNavigate?: () => void;
};

export default function Sidebar({onNavigate}: SidebarProps) {

    const {logout,accessToken,user}= useAuth();
    const navigate = useNavigate();
    const socket = useSocket();

    const [chatDot,setChatDot] = useState(false);
    const [notifDot,setNotifDot] = useState(false);
    const {pathname} = useLocation();
    const seenKey = `notifSeenAt:${user?.id}`


    const firstName = user?.profile?.firstName || "User";
    const lastName = user?.profile?.lastName || "";
    const role = user?.role?.name;
    const avatarUrl = getAvatarUrl(user?.profile?.avatarUrl);
    const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();

    const items =role === "ADMIN" || role === "MODERATOR"
            ? navigationItemsadmin
            : navigationItems;
    const handleLogout = async () => {
        await logout();
        navigate("/login", {replace: true});
    };

    //check if kaynin msgs li ba9i mat9raw
    async function checkChat(){
        if(!accessToken)
            return;
        try
        {
            const res = await fetch("http://localhost:3000/conversations/unread",
                {headers:{Authorization: `Bearer ${accessToken}`}}
            )
            if(!res.ok)
                return;
            const data = await res.json();
            setChatDot(data.hasUnread);
        }
        catch(err)
        {
            console.error(err);
        }
    }

    useEffect(()=>{
        checkChat();

    },[accessToken]);

    useEffect(()=>{
        if(!socket)
            return;
        function onNewMsg(data:{message:{senderId:string}})
        {
            if(data.message.senderId !== user?.id)
                setChatDot(true);
        }

        function onRead()
        {
            checkChat();
        }

        socket.on("message:new",onNewMsg);
        socket.on("conversation:read",onRead);
        return()=>{
            socket.off("message:new",onNewMsg);
            socket.off("conversation:read",onRead);
        };
    },[socket,user?.id]);

    // notif: when a new notification arrives live, show the dot (unless I'm on the notif page)
    useEffect(() => {
        if (!socket)
            return;
        function onNotif() {
            if (pathname !== "/notifications")
                setNotifDot(true);
        }
        socket.on("notification:new", onNotif);
        return () => {
            socket.off("notification:new", onNotif);
        };
    }, [socket, pathname]);

    // notif: on the notif page I've seen them; on other pages, check for anything newer than seenAt
    useEffect(() => {
        if (!user?.id)
            return;

        if (pathname === "/notifications") {
            const saveSeen = () => localStorage.setItem(seenKey, new Date().toISOString());
            saveSeen();
            setNotifDot(false);
            return saveSeen; // save again when leaving the page
        }

        if (!accessToken)
            return;
        fetch("http://localhost:3000/notifications", {
            headers: { Authorization: `Bearer ${accessToken}` },
        })
            .then((res) => res.json())
            .then((data) => {
                const newest = data.notifications?.[0]?.createdAt ?? "";
                const seenAt = localStorage.getItem(seenKey) ?? "";
                setNotifDot(newest > seenAt);
            })
            .catch(console.error);
    }, [pathname, accessToken, seenKey, user?.id]);

    return (
        <div className="flex h-full min-h-0 flex-col p-4">
            <div className="mb-10 shrink-0 px-2">
                <Logo />
            </div>
            <nav className="flex flex-col gap-2">
                {items.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={onNavigate}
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
                            {((item.path === "/chat" && chatDot)  || (item.path === "/notifications" && notifDot)) && (
                                <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[#D9A477]" />
                                )}
                        </NavLink>
                    );
                })}
            </nav>
            <div className="mt-auto shrink-0 border-t border-white/10 pt-5">
                <div className="flex items-center gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-3 px-2">
                        <Avatar className="h-9 w-9 shrink-0">
                            <AvatarImage src={avatarUrl} alt={firstName} />
                            <AvatarFallback className="bg-[#294633] text-xs text-green-200">
                                {initials || "U"}
                            </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                                {firstName} {lastName}
                            </p>
                            <p className="text-xs text-gray-500">My account</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Logout"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                    >
                        <LogOut size={19} />
                    </button>
                </div>
            </div>
        </div>
    );
}
