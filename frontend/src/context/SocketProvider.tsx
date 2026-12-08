import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { io, type Socket } from "socket.io-client";
import { useAuth } from "@/context/useAuth";

const API_URL = "http://localhost:3000";

const SocketContext = createContext<Socket | null>(null);

export const useSocket = () => useContext(SocketContext);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { accessToken } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!accessToken) {
      setSocket(null);
      return;
    }

    const newSocket = io(API_URL, {auth: { token: accessToken },});

    setSocket(newSocket);

    newSocket.on("connect", () => {
      console.log("[SocketProvider] connected:", newSocket.id);
    });
    newSocket.on("connect_error", (err) => {
      console.error("[SocketProvider] connection error:", err.message);
    });
    newSocket.on("disconnect", (reason) => {
      console.log("[SocketProvider] disconnected:", reason);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [accessToken]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}
