import NotificationItem from "./components/notifItem";
import { useAuth } from "@/context/useAuth";
import { useEffect, useState } from "react"
import { useSocket } from "@/context/SocketProvider";
import { toast } from "sonner";


const API_URL = 'http://localhost:3000';


 export interface AppNotification {
    id: string;
    type: string;
    title: string;
    message: string;
    createdAt: string;
    isRead: boolean;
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
        if (!notif || notif.isRead) return;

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

