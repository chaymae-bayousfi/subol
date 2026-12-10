import NotificationItem from "./components/notifItem";
import { useAuth } from "@/context/useAuth";
import { useEffect, useState } from "react"
import { useSocket } from "@/context/SocketProvider";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";


const API_URL = 'http://localhost:3000';


 export interface AppNotification {
    id: string;
    type: string;
    title: string;
    message: string;
    createdAt: string;
    isRead: boolean;
    actorId: string;
    entityType: string | null;
    entityId: string | null;
    actor: {
        id: string;
        username: string;
        avatar: string | null;
    } | null;
}


export default function NotifPage() {

    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const { accessToken } = useAuth();
    const socket = useSocket();
    const navigate = useNavigate();

    function getNotifLink(n:AppNotification):string | null{
        switch(n.type)
        {
            case "TRIP_JOIN_REQUEST":
            case "TRIP_PARTICIPENT_LEFT":
                return n.entityId ? `/trips/${n.entityId}/participants` : null;
            case "TRIP_ITINERARY_UPDATE":
                return n.entityId ? `/trips/${n.entityId}/itinerary` : null;
            case "TRIP_POST":
                return n.entityId ? `/trips/${n.entityId}/post` : null;
            case "TRIP_JOIN_REQUEST_APPROVED":
            case "TRIP_JOIN_REQUEST_REJECTED":
            case "TRIP_PARTICIPANT_REMOVED":
            case "TRIP_UPDATED":
                return n.entityId ? `/trips/${n.entityId}` : null;
            case "POST_LIKED":
            case "POST_COMMENTED":
                return "/profile";
            case "FRIEND_REQUEST":
                return `/users/${n.actorId}`;
            case "FRIEND_ACCEPTED":
                return `/users/${n.actorId}`;
            default:
                return null;
        }
    }

    useEffect(() => {
        if (!socket) return;

        const handleNotification = (notification: AppNotification) => {
            setNotifications(prev => [notification, ...prev]);
        }

        socket.on("notification:new", handleNotification);

        return () => {
            socket.off("notification:new", handleNotification);
        }
    }, [socket])

    useEffect(() => {
        async function fetchNotifications() {
            try {
                const response = await fetch(
                    `${API_URL}/notifications`,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch notifications");
                }

                const data = await response.json();
                setNotifications(data.notifications);
            } catch (error) {
                console.error(error);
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
                const res = await fetch(`${API_URL}/notifications/${id}/read`, {
                    method: "PATCH",
                    headers: { Authorization: `Bearer ${accessToken}` },
                });
                if (!res.ok) throw new Error("Failed to mark as read");
            } catch (error) {
                toast.error("Failed to mark as read")
                setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: false } : n)));
            }
        }
        const link = getNotifLink(notif);
        if(link)
            navigate(link);
    }



    return (
        <>
            <div>
                <h1 className="text-2xl font-semibold text-[#e8e8e5]">
                    Notifications
                </h1>
                <p className="text-[#89958d] mt-2">
                    Stay updated with what's happening.
                </p>
            </div>

             <div className="flex flex-col gap-3 mt-7">
                {notifications.map(notification => (
                    <NotificationItem
                        key={notification.id}
                        notification={notification}
                        onClick={handleNotificationClick}
                    />
                ))}
            </div>
        </>
    );
}

