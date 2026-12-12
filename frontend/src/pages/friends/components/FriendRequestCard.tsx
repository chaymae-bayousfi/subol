
import { Check, X } from "lucide-react";
import type { FriendRequest } from "../types/friends_type";
import { Link } from "react-router-dom";
import { getAvatarUrl } from "@/utils/getAvatarUrl";

type FriendRequestCardProps = {
    request: FriendRequest;
    onAccept: (friendshipId: string) => void;
    onDecline: (friendshipId: string) => void;
};

export default function FriendRequestCard({
    request,
    onAccept,
    onDecline,
}: FriendRequestCardProps) {

    const displayName = request.firstName
        ? `${request.firstName} ${request.lastName ?? ""}`.trim()
        : request.userName ?? "Unknown User";

    return (
        <article className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#1B201E] p-3">
            {request.avatarUrl ? (
            <img
                src={getAvatarUrl(request.avatarUrl)}
                alt={displayName}
                className="h-11 w-11 shrink-0 rounded-full object-cover"
            />
            ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#354439] text-sm font-semibold text-white">
                {displayName.charAt(0).toUpperCase()}
            </div>
            )}

            <div className="min-w-0 flex-1">
                <Link to={`/users/${request.fromUserId}`} className="block truncate text-sm font-semibold text-white transition-colors duration-200 hover:text-[#accfb6]">
                    {displayName}
                </Link>
                <p className="mt-1 text-xs text-white/40">
                    Wants to connect with you
                </p>
            </div>

            <div className="flex shrink-0 gap-2">
                <button
                    onClick={() => onAccept(request.friendshipId)}
                    title="Accept request"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#315C45]/40 text-[#A5CFB2] transition hover:bg-[#315C45]/70"
                >
                    <Check size={17} />
                </button>

                <button
                    onClick={() => onDecline(request.friendshipId)}
                    title="Decline request"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-400 transition hover:bg-red-500/20"
                >
                    <X size={17} />
                </button>
            </div>
        </article>
    );
}
