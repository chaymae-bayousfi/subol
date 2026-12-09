import { useEffect, useState, type FormEvent } from "react";
import { Link,useLocation,  useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  UserRound,
  LogOut,
  Menu,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";
import { getAvatarUrl } from "@/utils/getAvatarUrl";

import { Button } from "./ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
// import Dark_white from "./Dark_white";
import SearchBar from "./ui/SearchBar";
import { useSocket } from "@/context/SocketProvider";

type NavbarProps = {
    onMenuClick?: () => void;
    isSidebarOpen?: boolean;
};

export default function Navebar({onMenuClick, isSidebarOpen = false}: NavbarProps){
    const navigate = useNavigate();
    const {user, logout,accessToken} = useAuth();

    const socket = useSocket();
    const location = useLocation();
    const [hasUnread, setHasUnread] = useState(false);

    const onNotifPage = location.pathname === "/notifications";
    const seenKey = `notifSeenAt:${user?.id}`;

    const [search, setSearch] = useState("");
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const firstName = user?.profile?.firstName || "User";
    const lastName = user?.profile?.lastName || "";
    const avatarUrl = getAvatarUrl(user?.profile?.avatarUrl);

    const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();

    const handleSearch = (e:FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const query = search.trim();
        if(!query)
            return;

        navigate(`/explore?q=${encodeURIComponent(query)}`);
    };

    const handleLogout = async () => {
        if(isLoggingOut) return;

        setIsLoggingOut(true);

        try{
            await logout();
            navigate("/login", {replace: true});
        }
        finally{

            setIsLoggingOut(false);
        }
    };

     useEffect(() => {
        if (!socket) return;
        const showDot = () => {
            if (!onNotifPage) setHasUnread(true);
        };
        socket.on("notification:new", showDot);
        return () => {
            socket.off("notification:new", showDot);
        };
    }, [socket, onNotifPage]);

    useEffect(() => {
        const saveSeen = () => localStorage.setItem(seenKey, new Date().toISOString());

        if (onNotifPage) {
            saveSeen();
            setHasUnread(false);
            return saveSeen; 
        }

        if (!accessToken) return;
        fetch("http://localhost:3000/notifications", {
            headers: { Authorization: `Bearer ${accessToken}` },
        })
            .then((res) => res.json())
            .then((data) => {
                const newest = data.notifications?.[0]?.createdAt ?? "";
                const seenAt = localStorage.getItem(seenKey) ?? "";
                setHasUnread(newest > seenAt);
            })
            .catch(console.error);
    }, [onNotifPage, accessToken, seenKey]);

    return (
        <div className="flex h-full min-w-0 items-center justify-between gap-2 bg-[#0c100e] px-3 sm:gap-4 sm:px-6">
            {onMenuClick && (
                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Open dashboard navigation"
                    aria-controls="mobile-dashboard-sidebar"
                    aria-expanded={isSidebarOpen}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A5CFB2] lg:hidden"
                >
                    <Menu size={21} />
                </button>
            )}

            <form
                onSubmit={handleSearch}
                className="relative min-w-0 w-full max-w-[480px] flex-1"
            >
                <SearchBar placeHolder="Search routes, destinations, bivouacs..."
                        searchedValue={search}
                        setSearch={setSearch}
                />
            </form>

            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
                {/* <Dark_white /> */}

                <Link
                    to="/notifications"
                    onClick={() => setHasUnread(false)}
                    title="Notifications"
                    className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                    <Bell size={21} />
                    {hasUnread && (
                        <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#80b98b]" />
                    )}
                </Link>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                variant="ghost"
                                className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2 text-gray-200 hover:bg-white/10"
                            />
                        }
                    >
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={avatarUrl} alt={firstName} />
                            <AvatarFallback className="bg-[#294633] text-xs text-green-200">
                                {initials || "U"}
                            </AvatarFallback>
                        </Avatar>

                        <span className="hidden text-sm font-medium sm:block">
                            {firstName}
                        </span>

                        <ChevronDown size={15} />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        className="w-48 border-white/10 bg-[#1a211d] text-gray-200"
                    >
                        <DropdownMenuItem
                            onClick={() => navigate("/profile")}
                            className="cursor-pointer"
                        >
                            <UserRound size={17} />
                            My Profile
                        </DropdownMenuItem>

                        {/* <DropdownMenuItem
                           onClick={() => navigate("/settings")}
                           className="cursor-pointer"
                        >
                            <Settings size={17} />
                            Settings
                        </DropdownMenuItem> */}

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                            disabled={isLoggingOut}
                            onClick={handleLogout}
                            className="cursor-pointer text-red-500"
                        >
                            <LogOut size={17} />
                            {isLoggingOut ? "Logging out..." : "Logout"}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}

