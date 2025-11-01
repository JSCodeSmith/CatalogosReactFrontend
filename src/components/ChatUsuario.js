import { useEffect, useState, useRef } from "react";
import { socket } from "./socket.js";
import { jwtDecode } from "jwt-decode";

import axios from "axios";

export default function ChatUsuario() {
  const [usuario, setUsuario] = useState(null); // usuario real
  const [admin, setAdmin] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState("");
  const [chatVisible, setChatVisible] = useState(false);
  const scrollRef = useRef(null);

  // Cargar usuario y admin
  useEffect(() => {
    axios.get("http://localhost:3005/api/users/todos").then((res) => {
      const u = res.data.usuarios.find((x) => x.correo === "Hola@gmail.com");
      const a = res.data.usuarios.find((x) => x.rol === "Administrador");
      setUsuario(u);
      setAdmin(a);

      if (u && a) {
        socket.auth = { userId: u._id };
        if (!socket.connected) socket.connect();
        socket.emit("registrarUsuario", { userId: u._id });

        // Cargar historial
        const chatId = [u._id, a._id].sort().join("_");
        axios
          .get(`http://localhost:3005/api/users/mensajes/${chatId}`)
          .then((res) => setMensajes(Array.isArray(res.data) ? res.data : []))
          .catch(console.error);
      }
    });
  }, []);

  // Escuchar mensajes en tiempo real
  useEffect(() => {
    const handler = (m) => {
      if (!usuario || !admin) return;
      const chatId = [usuario._id, admin._id].sort().join("_");
      if (m.chatId === chatId) setMensajes((prev) => [...prev, m]);
    };
    socket.on("nuevoMensaje", handler);
    return () => socket.off("nuevoMensaje", handler);
  }, [usuario, admin]);

  // Scroll automático
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  const enviar = (e) => {
    e.preventDefault();
    if (!texto.trim() || !usuario || !admin) return;

    const payload = {
      usuario: usuario._id,
      remitenteId: usuario._id,
      texto,
      timestamp: new Date(),
      chatId: [usuario._id, admin._id].sort().join("_"),
    };

    socket.emit("mensajeUsuario", { paraId: admin._id, mensaje: payload });
    setMensajes((prev) => [...prev, payload]);
    setTexto("");
  };

  const formatHora = (fecha) =>
    new Date(fecha).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div>
      {/* Botón flotante */}
      <button
        onClick={() => setChatVisible(!chatVisible)}
        style={{
          position: "fixed",
          bottom: 30,
          right: 30,
          width: 60,
          height: 60,
          borderRadius: "50%",
          border: "none",
          backgroundColor: "#4CAF50",
          color: "white",
          fontSize: 30,
          cursor: "pointer",
          boxShadow: "0 4px 8px rgba(0,0,0,0.3)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000,
        }}
      >
        {chatVisible ? "×" : "+"}
      </button>

      {/* Chat flotante */}
      <div
        style={{
          position: "fixed",
          bottom: chatVisible ? 100 : -600,
          right: 30,
          width: 350,
          maxHeight: 500,
          background: "#fff",
          borderRadius: 10,
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          zIndex: 999,
          transition: "bottom 0.4s ease, opacity 0.4s ease",
          opacity: chatVisible ? 1 : 0,
        }}
      >
        <div
          style={{
            padding: 10,
            background: "#4CAF50",
            color: "white",
            fontWeight: "bold",
          }}
        >
          Chat Usuario
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 10,
            background: "#fafafa",
          }}
        >
          {mensajes.map((m, idx) => {
            const esUsuario = m.remitenteId === usuario?._id;
            return (
              <div
                key={m._id || idx}
                style={{
                  display: "flex",
                  justifyContent: esUsuario ? "flex-end" : "flex-start",
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    maxWidth: "70%",
                    padding: "10px 15px",
                    borderRadius: 20,
                    background: esUsuario ? "#4CAF50" : "#E0E0E0",
                    color: esUsuario ? "white" : "black",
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
          })}
          <div ref={scrollRef}></div>
        </div>

        <form
          onSubmit={enviar}
          style={{ display: "flex", padding: "10px", background: "#fff" }}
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
      </div>
    </div>
  );
}
