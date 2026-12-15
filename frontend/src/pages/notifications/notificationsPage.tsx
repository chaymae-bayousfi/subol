import NotificationItem from "./components/notifItem";
import { useAuth } from "@/context/useAuth";
import { useEffect, useState } from "react"
import { useSocket } from "@/context/useSocket";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";




export type NotificationType =
    | "FRIEND_REQUEST" | "FRIEND_ACCEPTED"
    | "TRIP_JOIN_REQUEST" | "TRIP_JOIN_REQUEST_APPROVED" | "TRIP_JOIN_REQUEST_REJECTED"
    | "POST_LIKED" | "POST_COMMENTED"
    | "TRIP_PARTICIPANT_LEFT" | "TRIP_PARTICIPANT_REMOVED"
    | "TRIP_UPDATED" | "TRIP_ITINERARY_UPDATED" | "TRIP_POST" | "TRIP_DELETED" | "TRIP_PUBLISHED";

 export interface AppNotification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    createdAt: string;
    isRead: boolean;
    actorId: string;
    entityType: string | null;
    entityId: string | null;
    actor: {
        id: string;
        profile:{
        userName: string;
        avatarUrl: string | null;
        } | null;
    } | null;
}


export default function NotifPage() {

    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const { accessToken,apiFetch } = useAuth();
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const socket = useSocket();
    const navigate = useNavigate();
    const [error, setError] = useState(""); 

    function getNotifLink(n:AppNotification):string | null{
        switch(n.type)
        {
            case "TRIP_JOIN_REQUEST":
            case "TRIP_PARTICIPANT_LEFT":
                return n.entityId ? `/trips/${n.entityId}/participants` : null;
            case "TRIP_ITINERARY_UPDATED":
            case "TRIP_JOIN_REQUEST_APPROVED":
            case "TRIP_JOIN_REQUEST_REJECTED":
            case "TRIP_PARTICIPANT_REMOVED":
            case "TRIP_PUBLISHED":  
            case "TRIP_UPDATED":
                return n.entityId ? `/trips/${n.entityId}` : null;
            case "TRIP_POST":
            case "POST_LIKED":
            case "POST_COMMENTED":
                return n.entityId ? `/posts/${n.entityId}` : null;
            case "FRIEND_REQUEST":
                return `/users/${n.actorId}`;
            case "FRIEND_ACCEPTED":
                return `/users/${n.actorId}`;
            case "TRIP_PUBLISHED":
                return n.entityId ? `/trips/${n.entityId}` : null;
            case "TRIP_DELETED":
                return "/trips";
            default:
                return null;
        }
    }

    useEffect(() => {
        if (!socket) return;

        const handleNotification = (notification: AppNotification) => {
            setNotifications(prev => prev.some(n => n.id === notification.id) ? prev : [notification, ...prev]);
        }

        socket.on("notification:new", handleNotification);

        return () => {
            socket.off("notification:new", handleNotification);
        }
    }, [socket])

    useEffect(() => {
        async function fetchNotifications() {
            setError("");
            try {
                const response = await apiFetch(
                    "/notifications",
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch notifications");
                }

                const data = await response.json();
                setNotifications((prev) => {
                const ids = new Set(data.notifications.map((n: AppNotification) => n.id));
                    return [...prev.filter((n) => !ids.has(n.id)), ...data.notifications];
                });
                setHasMore(data.notifications.length === 20);
            } catch {
                setError("Couldn't load notifications. Try again later.");
            }
        }

        if (accessToken) {
            fetchNotifications();
        }
    }, [accessToken]);

    async function handleNotificationClick(id: string) {
        const notif = notifications.find((n) => n.id === id);
        if (!notif)
            return;

        if(!notif.isRead)
        {
            setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
            try {
                const res = await apiFetch(`/notifications/${id}/read`, {
                    method: "PATCH",
                });
                if (!res.ok) throw new Error("Failed to mark as read");
            } catch {
                toast.error("Failed to read notification")
                setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: false } : n)));
            }
        }
        const link = getNotifLink(notif);
        if(link)
            navigate(link);
    }

        async function loadMore() {
        if (loadingMore) 
            return;
        setLoadingMore(true);
        try {
            const res = await apiFetch(`/notifications?skip=${notifications.length}`, {
            });
            if (!res.ok) throw new Error();
            const data = await res.json();
            setNotifications(prev => [
                ...prev,
                ...data.notifications.filter((n: AppNotification) => !prev.some(p => p.id === n.id)),
            ]);
            setHasMore(data.notifications.length === 20);
        } catch {
            toast.error("Failed to load more notifications");
        } finally {
            setLoadingMore(false);
        }
    }

    async function markAllAsRead() {
        const unreadIds = new Set(notifications.filter((n) => !n.isRead).map((n) => n.id));
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        try {
            const res = await apiFetch(`/notifications/read-all`, {
                method: "PATCH",
            });
            if (!res.ok) throw new Error();
        } catch {
            toast.error("Failed to mark all as read");
            setNotifications((prev) => prev.map((n) => (unreadIds.has(n.id) ? { ...n, isRead: false } : n)));
        }
    }



    return (
        <>
        <div className="flex items-start justify-between gap-4">
            <div>
                <h1 className="text-2xl font-semibold text-[#e8e8e5]">
                    Notifications
                </h1>
                <p className="text-[#89958d] mt-2">
                    Stay updated with what's happening.
                </p>
            </div>
            {notifications.length > 0 && (
                    <button onClick={markAllAsRead} className="text-sm text-[#89958d] hover:text-[#e8e8e5]">
                        Mark all as read
                    </button>
                )}
            </div>

             <div className="flex flex-col gap-3 mt-7">
                {error && <p className="text-sm text-red-400">{error}</p>}
                {notifications.map(notification => (
                    <NotificationItem
                        key={notification.id}
                        notification={notification}
                        onClick={handleNotificationClick}
                    />
                ))}
                {hasMore && (
                    <button onClick={loadMore} disabled={loadingMore}
                        className="mt-2 self-center text-sm text-[#89958d] hover:text-[#e8e8e5] disabled:opacity-50">
                        {loadingMore ? "Loading..." : "Load more"}
                    </button>
                )}
            </div>
            </>
    );
}

