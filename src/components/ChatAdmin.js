import React, { useEffect, useState, useRef } from "react";
import ChatList from "./ChatList";
import { connectSocket, getSocket } from "./socket";
import "../styles/chat.css";
import { mostrarNotificacionAvanzada } from "./notifications";

function solicitarPermisoNotificaciones() {
  if (!("Notification" in window)) return;

  if (Notification.permission === "default") {
    Notification.requestPermission();
    return;
  }
}

// --- MOSTRAR NOTIFICACIÓN ---

export default function ChatAdmin() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);

  const bottomRef = useRef(null);

  const adminId = () => {
    const active = sessionStorage.getItem("activeUser");
    return sessionStorage.getItem(`userId_${active}`);
  };

  const normalizeMsg = (raw) => ({
    _id: raw._id || `${Date.now()}_${Math.random()}`,
    texto: raw.texto || "",
    remitente: raw.remitente,
    destinatario: raw.destinatario,
    createdAt: raw.createdAt || new Date().toISOString(),
    estado: raw.estado || "pendiente",
  });

  // -------------------------
  // EVENTOS SOCKET.IO
  // -------------------------
  // solicitarPermisoNotificaciones();
  // useEffect(() => {
  //   const socket = connectSocket();
  //   if (!socket) {
  //     console.error("Admin NO pudo conectarse al socket");
  //     return;
  //   }
  //   console.log("🟢 Admin socket conectado, ID:", socket.id);

  //   // Escuchar conexión exitosa
  //   socket.on("connected", (data) => {
  //     console.log("✅ Admin registrado en backend:", data);
  //   });

  //   const onReceive = (msg) => {
  //     const m = normalizeMsg(msg);

  //     setMessages((prev) => {
  //       const tempIndex = prev.findIndex(
  //         (x) =>
  //           x._id.startsWith("tmp-") &&
  //           x.texto === m.texto &&
  //           x.remitente === m.remitente
  //       );

  //       if (tempIndex !== -1) {
  //         const updated = [...prev];
  //         updated[tempIndex] = m;
  //         return updated;
  //       }

  //       // Si ya existe mensaje con _id real, no agregar
  //       if (prev.some((x) => x._id === m._id)) return prev;

  //       return [...prev, m];
  //     });
  //   };

  //   const onDelivered = ({ id }) => {
  //     setMessages((prev) =>
  //       prev.map((m) => (m._id === id ? { ...m, estado: "entregado" } : m))
  //     );
  //   };

  //   const onChatActualizado = (chat) => {
  //     if (!selectedUser) return;
  //     if (!chat?.ultimoMensaje) return;

  //     const m = normalizeMsg(chat.ultimoMensaje);

  //     const esMiChat =
  //       m.remitente === selectedUser._id || m.destinatario === selectedUser._id;

  //     if (!esMiChat) return;

  //     setMessages((prev) => {
  //       const tempIndex = prev.findIndex(
  //         (x) =>
  //           x._id.startsWith("tmp-") &&
  //           x.texto === m.texto &&
  //           x.remitente === m.remitente
  //       );

  //       if (tempIndex !== -1) {
  //         const updated = [...prev];
  //         updated[tempIndex] = m;
  //         return updated;
  //       }

  //       if (prev.some((x) => x._id === m._id)) return prev;

  //       return [...prev, m];
  //     });
  //   };

  //   socket.on("msg-receive", onReceive);
  //   socket.on("msg-delivered", onDelivered);
  //   socket.on("chat-actualizado", onChatActualizado);

  //   return () => {
  //     socket.off("msg-receive", onReceive);
  //     socket.off("msg-delivered", onDelivered);
  //     socket.off("chat-actualizado", onChatActualizado);
  //   };
  // }, []);

  // Para debug

  useEffect(() => {
    const socket = connectSocket();
    const timer = setTimeout(() => {
      socket.emit("get-online-users");
      socket.on("online-users-list", (users) => {
        console.log("👥 Usuarios conectados:", users);
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const socket = connectSocket();
    if (!socket) {
      console.error("Admin NO pudo conectarse al socket");
      return;
    }

    console.log("🟢 Admin socket conectado, ID:", socket.id);

    // Escuchar conexión exitosa
    socket.on("connected", (data) => {
      console.log("✅ Admin registrado en backend:", data);
    });

    // Función para normalizar mensajes

    // Handler para recibir mensajes
    const onReceive = (msg) => {
      console.log("📨 Admin recibió mensaje:", msg);
      const m = normalizeMsg(msg);

      setMessages((prev) => {
        // Si ya existe mensaje con _id real, reemplazar temporal
        const tempIndex = prev.findIndex(
          (x) =>
            x._id.startsWith("tmp-") &&
            x.texto === m.texto &&
            x.remitente === m.remitente
        );

        if (tempIndex !== -1) {
          const updated = [...prev];
          updated[tempIndex] = m;
          return updated;
        }

        // Si ya existe mensaje con _id real, no agregar
        if (prev.some((x) => x._id === m._id)) return prev;

        return [...prev, m];
      });
    };

    // Handler para mensaje entregado
    const onDelivered = ({ id, mensaje }) => {
      console.log("✅ Mensaje entregado:", id);

      // Si viene con el mensaje completo, actualizar
      if (mensaje) {
        setMessages((prev) => {
          const index = prev.findIndex((m) => m._id === id);
          if (index === -1) return prev;

          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            ...mensaje,
            estado: "entregado",
          };
          return updated;
        });
      } else {
        // Solo actualizar estado
        setMessages((prev) =>
          prev.map((m) => (m._id === id ? { ...m, estado: "entregado" } : m))
        );
      }
    };

    // Handler para chat actualizado
    const onChatActualizado = (chat) => {
      console.log("🔄 Chat actualizado:", chat);

      if (!selectedUser || !chat?.ultimoMensaje) return;

      // Verificar si el chat es con el usuario seleccionado
      if (!chat.participantes.some((p) => p._id === selectedUser._id)) return;

      const m = normalizeMsg(chat.ultimoMensaje);

      setMessages((prev) => {
        // Buscar mensaje temporal para reemplazar
        const tempIndex = prev.findIndex(
          (x) =>
            x._id.startsWith("tmp-") &&
            x.texto === m.texto &&
            x.remitente === m.remitente
        );

        if (tempIndex !== -1) {
          const updated = [...prev];
          updated[tempIndex] = m;
          return updated;
        }

        // Si ya existe el mensaje, no agregar duplicado
        if (prev.some((x) => x._id === m._id)) return prev;

        return [...prev, m];
      });
    };

    // Asignar listeners
    socket.on("msg-receive", onReceive);
    socket.on("msg-delivered", onDelivered);
    socket.on("chat-actualizado", onChatActualizado);

    return () => {
      socket.off("msg-receive", onReceive);
      socket.off("msg-delivered", onDelivered);
      socket.off("chat-actualizado", onChatActualizado);
      socket.off("connected");
    };
  }, [selectedUser]);

  // scroll automático
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // -------------------------
  // ENVIAR MENSAJE ADMIN
  // -------------------------
  const sendAdminMessage = (text) => {
    if (!selectedUser) return;
    const socket = getSocket();
    if (!socket) return;

    const payload = {
      userIdDest: selectedUser._id,
      texto: text.trim(),
    };

    // Mensaje temporal (optimista)
    const temp = {
      _id: `tmp-${Date.now()}`,
      texto: text,
      remitente: adminId(),
      destinatario: selectedUser._id,
      createdAt: new Date().toISOString(),
      estado: "pendiente",
    };

    setMessages((prev) => [...prev, temp]);

    mostrarNotificacionAvanzada("Nuevo mensaje", text);

    socket.emit("admin-msg", payload);
  };

  return (
    <div className="admin-panel">
      {/* LISTA DE USUARIOS */}
      <div className="left">
        <ChatList
          onSelectUser={(u) => {
            setSelectedUser(u);
            setMessages([]); // luego puedes cargar historial por API
          }}
        />
      </div>

      {/* CHAT */}
      <div className="right">
        {!selectedUser ? (
          <div className="no-chat">Selecciona un usuario para chatear</div>
        ) : (
          <div className="chat-window">
            <div className="chat-header">
              Usuario — {selectedUser.nombre || selectedUser.email}
            </div>

            <div className="chat-messages">
              {messages.map((m) => (
                <div
                  key={m._id}
                  className={`chat-bubble ${
                    m.remitente === adminId() ? "mine" : "other"
                  }`}
                >
                  <div className="chat-text">{m.texto}</div>

                  <div className="chat-meta">
                    <span className="time">
                      {new Date(m.createdAt).toLocaleTimeString()}
                    </span>
                    <span className="status">{m.estado}</span>
                  </div>
                </div>
              ))}

              <div ref={bottomRef} />
            </div>

            <ChatInput onSend={sendAdminMessage} />
          </div>
        )}
      </div>
    </div>
  );
}

// -------------------------
// INPUT DE MENSAJES
// -------------------------
function ChatInput({ onSend }) {
  const [txt, setTxt] = useState("");

  return (
    <div className="chat-input-area">
      <input
        value={txt}
        onChange={(e) => setTxt(e.target.value)}
        placeholder="Escribe un mensaje..."
        onKeyDown={(e) => {
          if (e.key === "Enter" && txt.trim()) {
            onSend(txt.trim());
            setTxt("");
          }
        }}
      />

      <button
        onClick={() => {
          if (!txt.trim()) return;
          onSend(txt.trim());
          setTxt("");
        }}
      >
        Enviar
      </button>
    </div>
  );
}
