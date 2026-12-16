import { useEffect, useState,useRef, type ReactNode } from "react";
import { io, type Socket } from "socket.io-client";
import { useAuth } from "@/context/useAuth";
import { SocketContext } from "./useSocket";



export function SocketProvider({ children }: { children: ReactNode }) {
  const { accessToken,apiFetch, user  } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);

  const tokenRef = useRef(accessToken);

  useEffect(() => {
    tokenRef.current = accessToken;
    if (accessToken && socket && !socket.connected && !socket.active)
      socket.connect();
  }, [accessToken, socket]);

  const sessionUserId = accessToken ? user?.id ?? null : null;

  useEffect(() => {
    if (!sessionUserId) {
      return;
    }

    const newSocket = io({ auth: (cb) => cb({ token: tokenRef.current }) });
    


    newSocket.on("connect_error", () => {
      if(!newSocket.active)
        void apiFetch("/auth/me");
    });


    newSocket.on("disconnect", (reason) => {
      if (reason === "io server disconnect") {
        void apiFetch("/auth/me");
        return;
      }
    });


    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [sessionUserId,apiFetch]);

  return (
    <SocketContext.Provider value={sessionUserId ? socket : null}>
      {children}
    </SocketContext.Provider>
  );
}
