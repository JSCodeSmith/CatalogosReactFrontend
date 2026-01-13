import React, { useEffect, useState } from "react";
import { getSocket, connectSocket, disconnectSocket } from "./socket.js"; // tu archivo socket.js

export default function ChatList({ onSelectUser }) {
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // 1️⃣ Conectar socket
    const socket = connectSocket();

    if (!socket) {
      setLoading(false);
      return;
    }

    const activeUser = sessionStorage.getItem("activeUser");
    const userId = sessionStorage.getItem(`userId_${activeUser}`);

    // 2️⃣ Obtener usuarios iniciales desde API
    const fetchUsers = async () => {
      try {
        const token = sessionStorage.getItem(`token_${activeUser}`);
        const res = await fetch("http://localhost:3005/api/users/todos", {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Error al obtener usuarios");

        const data = await res.json();
        let usuarios = [];

        if (Array.isArray(data)) usuarios = data;
        else if (Array.isArray(data.usuarios)) usuarios = data.usuarios;
        else if (Array.isArray(data.data)) usuarios = data.data;
        else if (typeof data === "object" && data !== null)
          usuarios = Object.values(data);

        // ⚡ Filtrar al usuario activo
        usuarios = usuarios.filter((u) => u._id !== userId);

        if (mounted) setUsers(usuarios);
      } catch (err) {
        console.error("ChatList error:", err);
        if (mounted) setUsers([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchUsers();

    // 3️⃣ Escuchar usuarios conectados en tiempo real
    socket.on("usuarios-conectados", (onlineMap) => {
      if (!mounted) return;
      setOnlineUsers(new Map(Object.entries(onlineMap)));
    });

    // 4️⃣ Limpiar al desmontar
    return () => {
      mounted = false;
      disconnectSocket();
    };
  }, []);

  return (
    <div className="chat-list">
      <div className="chat-list-header">Usuarios</div>

      {loading && <div className="chat-list-empty">Cargando...</div>}

      {!loading && users.length === 0 && (
        <div className="chat-list-empty">No hay usuarios</div>
      )}

      <ul>
        {users.map((u) => {
          const online = onlineUsers.get(u._id) ? true : false;

          return (
            <li
              key={u._id || u.id}
              className="chat-list-item"
              onClick={() => onSelectUser(u)}
            >
              <div
                className={`avatar ${
                  online ? "avatar-online" : "avatar-offline"
                }`}
              >
                {(u.nombre || u.email || "U").charAt(0).toUpperCase()}
              </div>
              <div className="meta">
                <div className="name">{u.nombre || u.email}</div>
                <div className="sub">{u.rol || ""}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
