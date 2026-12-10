
import { UserPlus } from "lucide-react";
import type { Suggestion } from "../types/friends_type";
import { Link } from "react-router-dom";
import { getAvatarUrl } from "@/utils/getAvatarUrl";

type FriendSuggestionCardProps = {
    suggestion: Suggestion;
    onAdd: (userId: string) => void;
};

export default function FriendSuggestionCard({
    suggestion,
    onAdd,
}: FriendSuggestionCardProps) {
    const displayName = suggestion.firstName
        ? `${suggestion.firstName} ${suggestion.lastName ?? ""}`.trim()
        : suggestion.userName;
    return (
        <article className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#1B201E] p-3 transition-all duration-300 hover:border-[#D9A477]/30">
            {suggestion.avatarUrl ? (
            <img
                src={getAvatarUrl(suggestion.avatarUrl)}
                alt={displayName}
                className="h-11 w-11 shrink-0 rounded-full object-cover"
            />
            ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#354439] text-sm font-semibold text-white">
                {displayName.charAt(0).toUpperCase()}
            </div>
            )}

            <div className="min-w-0 flex-1">
                <Link to={`/users/${suggestion.userId}`} className="block truncate text-sm font-semibold text-white transition-colors duration-200 hover:text-[#accfb6]">
                    {displayName}
                </Link>
                <p className="mt-1 text-xs text-white/40">
                    Suggested for you
                </p>
            </div>

            <button
                onClick={() => onAdd(suggestion.userId)}
                className="flex shrink-0 items-center gap-2 rounded-lg bg-[#D9A477] px-3 py-2 text-xs font-semibold text-[#171C1A] transition hover:bg-[#EAC39E]"
            >
                <UserPlus size={15} />
                Add
            </button>
        </article>
    );
}
