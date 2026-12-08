
import { UserRoundPlus } from "lucide-react";
import FriendRequestCard from "./FriendRequestCard";
import type { FriendRequest } from "../types/friends_type";

type FriendRequestsProps = {
    requests: FriendRequest[];
    onAccept: (friendshipId: string) => void;
    onDecline: (friendshipId: string) => void;
};

export default function FriendRequests({
    requests,
    onAccept,
    onDecline,
}: FriendRequestsProps) {
    return (
        <section className="rounded-2xl border border-white/10 bg-[#171C1A] p-5">
            <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <UserRoundPlus size={22} className="text-[#A8B89A]" />

                    <h2 className="font-serif text-2xl text-white">
                        Friend Requests
                    </h2>
                </div>
            </div>

            {requests.length > 0 ? (
                <div className="space-y-3">
                    {requests.map((request) => (
                        <FriendRequestCard
                            key={request.friendshipId}
                            request={request}
                            onAccept={onAccept}
                            onDecline={onDecline}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-10 text-center">
                    <UserRoundPlus size={26} className="text-[#D9A477]" />
                    <h3 className="mt-3 text-sm font-semibold text-white">
                        No pending requests
                    </h3>
                    <p className="mt-2 text-xs text-white/50">
                        You're all caught up!
                    </p>
                </div>
            )}
        </section>
    );
}
