import { MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import type { FriendPreview } from "../DashboardPage";
import { getAvatarUrl } from "../../../utils/getAvatarUrl";

type FriendPreviewCardProps = {
    friend: FriendPreview;
};

export default function FriendPreviewCard({friend}: FriendPreviewCardProps){
    return (
        <article className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#1B201E] p-3 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#D9A477]/30">
            <div className="relative shrink-0">
                {friend.avatarUrl ? (
                    <img src={getAvatarUrl(friend.avatarUrl)}
                        alt={friend.name}
                        className="h-11 w-11 rounded-full object-cover"
                    />
                ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#354439] text-sm font-semibold text-white">
                        {friend.name.charAt(0).toUpperCase()}
                    </div>
                )}

                <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#1B201E]  ${friend.isOnline ? "bg-[#A5CFB2]" : "bg-gray-500"}`}/>
            </div>

            <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-white">
                    {friend.name}
                </h3>
                <p className={`mt-1 text-[10px] font-medium uppercase ${friend.isOnline ? "text-[#D9A477]" : "text-white/40"}`}>
                    {friend.isOnline ? "Online" : "Offline"}
                </p>
            </div>

            <Link to={`/chat?userId=${friend.id}`}
                title={`Message ${friend.name}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/5 bg-white/5 text-white/70 transition hover:bg-white/20"
            >
                <MessageSquare size={17} />
            </Link>
        </article>
    );
}
