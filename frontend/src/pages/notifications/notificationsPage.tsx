import NotificationItem from "./components/notifItem";
import { useAuth } from "@/context/useAuth";
import { useEffect, useState } from "react"
import { useSocket } from "@/context/SocketProvider";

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
    }, [])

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

    function handleNotificationClick(id: string) {
        console.log("Clicked notification:", id)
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

