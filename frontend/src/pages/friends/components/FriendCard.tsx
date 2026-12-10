
import { MessageSquare, UserMinus } from "lucide-react";
import { Link } from "react-router-dom";
import type { Friend } from "../types/friends_type";
import ConfirmDeleteModal from "@/components/ui/DeleteConfirm";
import { useState } from "react";
import { createPortal } from "react-dom";
import { getAvatarUrl } from "@/utils/getAvatarUrl";

type FriendCardProps = {
    friend: Friend;
    onRemove: (friendshipId: string) => void;
};



export default function FriendCard({ friend ,onRemove}: FriendCardProps) {
    const [showConfirm, setShowConfirm] = useState(false);

    const displayName = friend.firstName
        ? `${friend.firstName} ${friend.lastName ?? ""}`.trim()
        : friend.userName;
    return (
        <article className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#1B201E] p-3 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#D9A477]/30">

            {/* Avatar */}
            <div className="relative shrink-0">
                {friend.avatarUrl ? (
                    <img
                        src={getAvatarUrl(friend.avatarUrl)}
                        alt={displayName}
                        className="h-11 w-11 rounded-full object-cover"
                    />
                ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#354439] text-sm font-semibold text-white">
                        {displayName.charAt(0).toUpperCase()}
                    </div>
                )}

                <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#1B201E] ${
                    friend.isOnline ? "bg-[#A5CFB2]" : "bg-gray-500"
                    
                }`}/>
            </div>


            {/* Friend information */}
            <div className="min-w-0 flex-1">
                 <Link to={`/users/${friend.userId}`} className="block truncate text-sm font-semibold text-white transition-colors duration-200 hover:text-[#accfb6]">
                    {displayName}
                </Link>

                <p className={`mt-1 text-[10px] font-medium uppercase ${
                    friend.isOnline ? "text-[#D9A477]" : "text-white/40"
                }`}>
                    {friend.isOnline ? "Online" : "Offline"}
                </p>
                
            </div>

            {/* Actions */}
            <Link
                to={`/chat?userId=${friend.userId}`}
                title={`Message ${displayName}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/5 bg-white/5 text-white/70 transition hover:bg-white/20"
            >
                <MessageSquare size={17} />
            </Link>

            <button
                title="Remove friend"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/5 bg-white/5 text-white/70 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-400"
                onClick={()=>setShowConfirm(true)}
            >
                <UserMinus size={17} />
            </button>
            {showConfirm &&
                createPortal(
                    <ConfirmDeleteModal
                        title="Remove friend"
                        message={`Are you sure you want to remove ${displayName} from your friends?`}
                        isDeleting={false}
                        error={null}
                        onCancel={() => setShowConfirm(false)}
                        onConfirm={() => {
                            setShowConfirm(false);
                            onRemove(friend.friendshipId);
                        }}
                    />,
                    document.body,
                )}
        </article>
    );
}

