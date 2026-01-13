// ChatUsuario.jsx
import React, { useEffect, useRef, useState } from "react";
import { connectSocket, getSocket } from "./socket";
import "../styles/chat.css";
import { mostrarNotificacionAvanzada } from "./notifications";

function solicitarPermisoNotificaciones() {
  if (!("Notification" in window)) return;
  Notification.requestPermission();
}

// --- MOSTRAR NOTIFICACIÓN ---

export default function ChatUsuario() {
  const [mensaje, setMensaje] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const [open, setOpen] = useState(false); // <-- AQUI SE CONTROLA EL CHAT
  const bottomRef = useRef(null);

  const localUserId = () => {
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

  useEffect(() => {
    solicitarPermisoNotificaciones();

    const socket = connectSocket();
    if (!socket) {
      console.error("Usuario NO pudo conectar socket");
      return;
    }

    console.log("🟢 Usuario socket conectado, ID:", socket.id);

    socket.on("connected", (data) => {
      console.log("✅ Usuario registrado en backend:", data);
    });

    const onReceive = (msg) => {
      const m = normalizeMsg(msg);

      setMensajes((prev) => {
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

    const onDelivered = ({ id }) => {
      setMensajes((prev) =>
        prev.map((m) => (m._id === id ? { ...m, estado: "entregado" } : m))
      );
    };

    const onChatActualizado = (chat) => {
      if (!chat?.ultimoMensaje) return;
      const m = normalizeMsg(chat.ultimoMensaje);

      setMensajes((prev) => {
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

        if (prev.some((x) => x._id === m._id)) return prev;

        return [...prev, m];
      });
    };

    socket.on("msg-receive", onReceive);
    socket.on("msg-delivered", onDelivered);
    socket.on("chat-actualizado", onChatActualizado);

    return () => {
      socket.off("msg-receive", onReceive);
      socket.off("msg-delivered", onDelivered);
      socket.off("chat-actualizado", onChatActualizado);
      socket.off("connected");
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  const enviarMensaje = () => {
    const socket = getSocket();
    if (!socket || !mensaje.trim()) return;

    const from = localUserId();

    const payload = {
      from,
      texto: mensaje.trim(),
    };

    const tempMsg = {
      _id: `tmp-${Date.now()}`,
      texto: mensaje.trim(),
      remitente: from,
      destinatario: "admin",
      createdAt: new Date().toISOString(),
      estado: "pendiente",
    };

    setMensajes((prev) => [...prev, tempMsg]);

    mostrarNotificacionAvanzada("Nuevo mensaje", tempMsg.texto);

    setMensaje("");

    socket.emit("usuario-msg", payload);
  };

  return (
    <>
      {/* ------------------- BOTÓN FLOTANTE --------------------- */}
      <button className="chat-floating-btn" onClick={() => setOpen(!open)}>
        💬
      </button>

      {/* ---------------------- VENTANA DEL CHAT ----------------------- */}
      {open && (
        <div className="chat-floating-window">
          <div className="chat-window">
            <div className="chat-header">Soporte</div>

            <div className="chat-messages">
              {mensajes.map((msg) => {
                const mine = msg.remitente === localUserId();
                return (
                  <div
                    key={msg._id}
                    className={`chat-bubble ${mine ? "mine" : "other"}`}
                  >
                    <div className="chat-text">{msg.texto}</div>
                    <div className="chat-meta">
                      <span className="time">
                        {new Date(msg.createdAt).toLocaleTimeString()}
                      </span>
                      <span className="status">{msg.estado}</span>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div className="chat-input-area">
              <input
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder="Escribe tu mensaje al soporte..."
                onKeyDown={(e) => e.key === "Enter" && enviarMensaje()}
              />
              <button onClick={enviarMensaje}>Enviar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
