


import { UserSearch } from "lucide-react";
import FriendSuggestionCard from "./FriendSuggestionCard";
import type { Suggestion } from "../types/friends_type";

type SuggestedFriendsProps = {
    suggestions: Suggestion[];
    onAdd: (userId: string) => void;
};

export default function SuggestedFriends({
    suggestions,
    onAdd,
}: SuggestedFriendsProps) {
    return (
        <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-5">
            <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <UserSearch size={22} className="text-[#A8B89A]" />

                    <h2 className="font-serif text-2xl text-white">
                        Suggested Friends
                    </h2>
                </div>
            </div>

            {suggestions.length > 0 ? (
                <div className="space-y-3">
                    {suggestions.map((suggestion) => (
                        <FriendSuggestionCard
                            key={suggestion.userId}
                            suggestion={suggestion}
                            onAdd={onAdd}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#35271C] px-4 py-10 text-center">
                    <UserSearch size={26} className="text-[#D9A477]" />
                    <h3 className="mt-3 text-sm font-semibold text-white">
                        No suggestions yet
                    </h3>
                    <p className="mt-2 text-xs text-white/50">
                        Check back later to discover new people.
                    </p>
                </div>
            )}
        </section>
    );
}
