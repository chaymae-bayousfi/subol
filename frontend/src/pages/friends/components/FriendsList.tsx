import FriendCard from "./FriendCard";
import { Users, UsersRound } from "lucide-react";
import type { Friend } from "../types/friends_type";

type FriendsListProps = {
    friends: Friend[];
    onRemove: (userId: string) => void;
    onLoadMore: () => void;
    isLoadingMore: boolean;
};

export default function FriendsList({ friends ,onRemove, onLoadMore, isLoadingMore}: FriendsListProps) {


    return (
        <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-5">

            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <UsersRound size={22} className="text-[#A8B89A]" />

                    <h2 className="font-serif text-2xl text-white">
                        Friends List
                    </h2>
                </div>
            </div>

            {/* Friends */}
            {friends.length > 0 ? (
                <div
                    className="max-h-[600px] overflow-y-auto space-y-3 pr-2"
                    onScroll={(e) => {
                        const el = e.currentTarget;
                        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 50) onLoadMore();
                    }}
                >
                    {friends.map((friend) => (
                        <FriendCard key={friend.friendshipId} friend={friend} onRemove={onRemove} />
                    ))}
                    {isLoadingMore && (
                        <p className="p-3 text-center text-sm text-white/50">Loading...</p>
                    )}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-10 text-center">

                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#35271C]">
                        <Users size={26} className="text-[#D9A477]" />
                    </div>

                    <h3 className="text-sm font-semibold text-white">
                        No friends yet
                    </h3>

                    <p className="mt-2 max-w-xs text-xs leading-5 text-white/50">
                        Connect with fellow adventurers and start
                        exploring together.
                    </p>

                </div>
            )}
        </section>
    );
}

