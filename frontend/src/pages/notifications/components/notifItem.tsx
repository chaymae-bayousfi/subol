
import { Bell, UserPlus, UserCheck ,
    Ticket, CircleCheck, CircleX, LogOut, UserMinus,
    Pencil, Route as RouteIcon, Image, Heart, MessageCircle,Trash2,MapPinPlus
} from "lucide-react";
import type { AppNotification } from "../notificationsPage";

interface NotificationItemProps {
    notification: AppNotification;
    onClick: (id: string) => void;
}

export default function NotificationItem({
    notification,
    onClick
}: NotificationItemProps) {

    function getIcon() {
        switch (notification.type) {
            case "FRIEND_REQUEST":
                return <UserPlus size={20} />;

            case "FRIEND_ACCEPTED":
                return <UserCheck size={20} />;
            case "TRIP_JOIN_REQUEST":
                return <Ticket size={20} />;
            case "TRIP_JOIN_REQUEST_APPROVED":
                return <CircleCheck size={20} />;
            case "TRIP_JOIN_REQUEST_REJECTED":
                return <CircleX size={20} />;
            case "TRIP_PARTICIPANT_LEFT":
                return <LogOut size={20} />;
            case "TRIP_PARTICIPANT_REMOVED":
                return <UserMinus size={20} />;
            case "TRIP_UPDATED":
                return <Pencil size={20} />;
            case "TRIP_ITINERARY_UPDATED":
                return <RouteIcon size={20} />;
            case "TRIP_POST":
                return <Image size={20} />;

            case "POST_LIKED":
                return <Heart size={20} />;
            case "POST_COMMENTED":
                return <MessageCircle size={20} />;
            case "TRIP_DELETED":
                return <Trash2 size={20} />;
            case "TRIP_PUBLISHED":
                return <MapPinPlus size={20} />;
            default:
                return <Bell size={20} />;
        }
    }

    return (
        <div
            onClick={() => onClick(notification.id)}
            className={`flex items-center gap-4 p-4 rounded-xl
                cursor-pointer transition-colors
                ${notification.isRead
                    ? "bg-[#151b18] hover:bg-[#1c2520]"
                    : "bg-[#1c2921] hover:bg-[#24352a]"
                }`}
        >
            <div className="w-11 h-11 shrink-0 rounded-full
                bg-[#26382c] flex items-center justify-center
                text-[#a5c9ae]">
                {getIcon()}
            </div>

            <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-[#e8e8e5]">
                    {notification.title}
                </h3>

                <p className="text-sm text-[#a0aaa3]">
                    {notification.actor && (
                        <span className="font-semibold text-[#e8e8e5]">
                            {notification.actor.profile?.userName}{" "}
                        </span>
                    )}
                    {notification.message}
                </p>

                <span className="text-xs text-[#78847b] mt-2 block">
                    {new Date(notification.createdAt).toLocaleString()}
                </span>
            </div>

            {!notification.isRead && (
                <div className="w-2 h-2 rounded-full bg-[#80b98b] shrink-0" />
            )}
        </div>
    );
}

