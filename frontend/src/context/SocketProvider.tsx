import { useEffect, useState, type ReactNode } from "react";
import { io, type Socket } from "socket.io-client";
import { useAuth } from "@/context/useAuth";
import { SocketContext } from "./useSocket";
import { toast } from "sonner";

const API_URL = "http://localhost:3000";


export function SocketProvider({ children }: { children: ReactNode }) {
  const { accessToken,apiFetch  } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const newSocket = io(API_URL, {auth: { token: accessToken },});



    newSocket.on("connect_error", () => {
      if(!newSocket.active)
        void apiFetch("/auth/me");
    });


    newSocket.on("disconnect", (reason) => {
      if (reason === "io server disconnect") {
        void apiFetch("/auth/me");
        return;
      }
      if (reason === "io client disconnect") 
        return;

      toast.error("Connection lost. Trying to reconnect…", {
        id: "socket-status",
        duration: Infinity,
      });
    });

    newSocket.io.on("reconnect", () => {
      toast.success("Connection restored. Reload the page to see anything you missed.", {
        id: "socket-status",
        duration: 6000,
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.io.off("reconnect");
      newSocket.disconnect();
      setSocket(null);
    };
  }, [accessToken,apiFetch]);

  return (
    <SocketContext.Provider value={accessToken ? socket : null}>
      {children}
    </SocketContext.Provider>
  );
}
