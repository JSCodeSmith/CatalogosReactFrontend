import { useEffect, useState, useRef } from "react";
import { socket } from "./socket.js";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

export default function ChatAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioActual, setUsuarioActual] = useState(null); // Admin logueado
  const [chatPartner, setChatPartner] = useState(null); // Usuario con quien chatea
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState("");
  const scrollRef = useRef(null);

  // 1️⃣ Cargar admin y usuarios
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return console.warn("No hay token en localStorage");

    try {
      const decoded = jwtDecode(token); // Admin actual
      setUsuarioActual(decoded);

      axios.get("http://localhost:3005/api/users/todos").then((res) => {
        const usuariosData = Array.isArray(res.data.usuarios)
          ? res.data.usuarios
          : Array.isArray(res.data)
          ? res.data
          : [];

        setUsuarios(usuariosData.filter((u) => u._id !== decoded._id));

        // Elegir primer usuario para chat si existe
        const otro =
          decoded.rol === "Administrador"
            ? usuariosData.find((u) => u.rol === "Cliente")
            : usuariosData.find((u) => u.rol === "Administrador");

        if (otro) setChatPartner(otro);

        // Registrar admin en socket
        socket.auth = { userId: decoded._id };
        if (!socket.connected) socket.connect();
        socket.emit("registrarUsuario", { userId: decoded._id });
      });
    } catch (err) {
      console.error("Token inválido o corrupto:", err);
    }
  }, []);

  // 2️⃣ Cargar historial cada vez que cambia chatPartner
  useEffect(() => {
    if (!usuarioActual || !chatPartner) return;

    const chatId = [usuarioActual._id, chatPartner._id].sort().join("_");

    axios
      .get(`http://localhost:3005/api/users/mensajes/${chatId}`)
      .then((res) => setMensajes(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);
  }, [chatPartner, usuarioActual]);

  // 3️⃣ Escuchar mensajes en tiempo real
  useEffect(() => {
    const handler = (m) => {
      if (!usuarioActual || !chatPartner) return;
      const chatId = [usuarioActual._id, chatPartner._id].sort().join("_");
      if (m.chatId === chatId) setMensajes((prev) => [...prev, m]);
    };
    socket.on("nuevoMensaje", handler);
    return () => socket.off("nuevoMensaje", handler);
  }, [usuarioActual, chatPartner]);

  // 4️⃣ Scroll automático
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  // 5️⃣ Seleccionar usuario del panel
  const seleccionarUsuario = (u) => setChatPartner(u);

  // 6️⃣ Enviar mensaje
  const enviar = (e) => {
    e.preventDefault();
    if (!chatPartner || !texto.trim() || !usuarioActual) return;

    const payload = {
      usuario: usuarioActual._id,
      remitenteId: usuarioActual._id,
      texto,
      timestamp: new Date(),
      chatId: [usuarioActual._id, chatPartner._id].sort().join("_"),
    };

    socket.emit("mensajeAdminPrivado", {
      paraId: chatPartner._id,
      mensaje: payload,
    });

    setMensajes((prev) => [...prev, payload]);
    setTexto("");
  };

  const formatHora = (fecha) => {
    const d = new Date(fecha);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div
      style={{
        display: "flex",
        maxWidth: 1000,
        height: 600,
        margin: "30px auto",
        borderRadius: 10,
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        overflow: "hidden",
      }}
    >
      {/* Panel de usuarios */}
      <div
        style={{
          width: 250,
          borderRight: "1px solid #ddd",
          background: "#f5f5f5",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: 15,
            fontWeight: "bold",
            background: "#eee",
            borderBottom: "1px solid #ddd",
          }}
        >
          Usuarios
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {usuarios.map((u) => (
            <div
              key={u._id}
              onClick={() => seleccionarUsuario(u)}
              style={{
                padding: "10px 15px",
                cursor: "pointer",
                background: chatPartner?._id === u._id ? "#4CAF50" : "#E0E0E0",
                color: chatPartner?._id === u._id ? "#fff" : "#000",
                margin: "5px 10px",
                borderRadius: 10,
                fontWeight: 500,
                transition: "background 0.2s",
              }}
            >
              {u.nombre} ({u.rol})
            </div>
          ))}
        </div>
      </div>

      {/* Panel de chat */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          background: "#f7f7f7",
        }}
      >
        <div
          style={{
            padding: 15,
            background: "#4CAF50",
            color: "white",
            fontWeight: "bold",
            fontSize: 18,
          }}
        >
          {chatPartner
            ? `Chat con ${chatPartner.nombre}`
            : "Selecciona un usuario"}
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 10,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {chatPartner ? (
            mensajes.map((m, idx) => {
              const esAdmin = m.remitenteId === usuarioActual?._id;
              return (
                <div
                  key={m._id || idx}
                  style={{
                    display: "flex",
                    justifyContent: esAdmin ? "flex-end" : "flex-start",
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{
                      maxWidth: "70%",
                      padding: "10px 15px",
                      borderRadius: 20,
                      background: esAdmin ? "#4CAF50" : "#E0E0E0",
                      color: esAdmin ? "white" : "black",
                      boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                    }}
                  >
                    <div>{m.texto}</div>
                    {m.timestamp && (
                      <div
                        style={{
                          fontSize: 10,
                          textAlign: "right",
                          marginTop: 5,
                          opacity: 0.7,
                        }}
                      >
                        {formatHora(m.timestamp)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ color: "#888", textAlign: "center", marginTop: 50 }}>
              Selecciona un usuario para iniciar el chat
            </div>
          )}
          <div ref={scrollRef}></div>
        </div>

        {chatPartner && (
          <form
            onSubmit={enviar}
            style={{
              display: "flex",
              padding: 10,
              background: "#fff",
              borderTop: "1px solid #ddd",
            }}
          >
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe un mensaje..."
              style={{
                flex: 1,
                padding: 10,
                borderRadius: 20,
                border: "1px solid #ccc",
                outline: "none",
              }}
            />
            <button
              type="submit"
              style={{
                marginLeft: 10,
                padding: "10px 20px",
                borderRadius: 20,
                border: "none",
                background: "#4CAF50",
                color: "white",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Enviar
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
