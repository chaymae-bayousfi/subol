import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";

import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Switch } from "./ui/switch";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";

export default function Navebar(){

    const navigate = useNavigate();
    const {user, logout} = useAuth();

    const [search, setSearch] = useState("");
    const [isDark, setIsDark] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const firstName = user?.profile?.firstName || "User";
    const lastName = user?.profile?.lastName || "";
    const avatarUrl = user?.profile?.avatarUrl || undefined;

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

    return (
        <div className="flex h-full items-center justify-between gap-4 bg-[#0c100e] px-6">
            <form
                onSubmit={handleSearch}
                className="relative w-full max-w-[480px]"
            >
                <Search 
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <Input 
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search routes, destinations, bivouacs..."
                    className="h-11 rounded-xl border-white/10 bg-white/5 pl-11 text-sm text-white placeholder:text-gray-500"
                />
            </form>

            <div className="flex shrink-0 items-center gap-3">
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2 py-2">
                    <Sun size={15} className="text-gray-400"/>
                    <Switch 
                        checked={isDark}
                        onCheckedChange={setIsDark}
                    />
                    <Moon size={15} className="text-green-300"/>
                </div>

                <Link
                    to="/notifications"
                    title="Notifications"
                    className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                    <Bell size={19} />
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

                        <DropdownMenuItem
                           onClick={() => navigate("/settings")}
                           className="cursor-pointer" 
                        >
                            <Settings size={17} />
                            Settings
                        </DropdownMenuItem>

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

