// hooks/useSocket.js - versión simplificada
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { getAuthToken } from "../helper/token.js";

export default function useSocket(url, options = {}) {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Solo crear socket si no existe
    if (socket) return;

    const socketOptions = {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      auth: {
        token: getAuthToken(),
      },
      ...options,
    };

    console.log("🔄 Creando conexión Socket.io...");
    const newSocket = io(url, socketOptions);

    newSocket.on("connect", () => {
      console.log("🟢 Socket conectado:", newSocket.id);
      setIsConnected(true);
      setSocket(newSocket);
    });

    newSocket.on("disconnect", () => {
      console.log("🔴 Socket desconectado");
      setIsConnected(false);
    });

    return () => {
      console.log("🧹 Limpiando socket...");
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [url]);

  return { socket, isConnected };
}
