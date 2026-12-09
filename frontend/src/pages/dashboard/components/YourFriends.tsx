import FriendPreviewCard from "./FriendPreviewCard"
import type { FriendPreview } from "../DashboardPage"
import { Link } from "react-router-dom";
import { ArrowUpRight, UserRoundPlus, Users } from "lucide-react";

type YourFriendsProps = {
    friends: FriendPreview[];
    status: "loading" | "success" | "error";
    onRetry: () => void;
};

export default function YourFriends({friends, status, onRetry}: YourFriendsProps){

    return (
        <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-5 mt-4">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-white">
                        Your Friends
                    </h2>
                    <p className="mt-1 text-xs text-white/50">
                        Stay connected with your friends
                    </p>
                </div>

                <Link to="/friends"
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#D9A477] transition hover:text-[#EAC39E]"
                >
                    View all Friends
                    <ArrowUpRight size={15} /> 
                </Link>
            </div>

            {status === "loading" ? (
                <p className="py-8 text-center text-sm text-white/60" aria-live="polite">
                    Loading friends...
                </p>
            ) : status === "error" ? (
                <div className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-8 text-center text-sm text-red-200" role="alert">
                    <p>Friends could not be loaded.</p>
                    <button className="mt-2 font-semibold underline" onClick={onRetry}>
                        Try again
                    </button>
                </div>
            ) : friends.length > 0 ? (
                <div className="space-y-3">
                    {friends.map((friend) => (
                        <FriendPreviewCard key={friend.id} friend={friend} />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-10 text-center mt-3" >
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#35271C]">
                        <Users size={26} className="text-[#D9A477]"/>
                    </div>

                    <h3 className="text-sm font-semibold text-white">
                        No friends yet
                    </h3>

                    <p className="mt-2 max-w-xs text-xs leading-5 text-white/50">
                        Connect with fellow adventurers and start
                        exploring together.
                    </p>

                    <Link to="/friends"
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D9A477] px-4 py-2.5 text-xs font-semibold text-[#171C1A] transition hover:bg-[#EAC39E]"
                    >
                        <UserRoundPlus size={16} />
                        Find Friends
                    </Link>
                </div>
            )}
        </section>
    );
}