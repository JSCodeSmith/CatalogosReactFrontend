// src/components/ChatPanel.jsx
import { useEffect, useState } from "react";
import { socket } from "./socket.js"; // ruta relativa según tu proyecto
import axios from "axios";

export default function ChatPanel({ usuario }) {
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState("");

  useEffect(() => {
    if (!usuario) return;

    // Cargar mensajes anteriores
    const fetchMensajes = async () => {
      const res = await axios.get(`http://localhost:3005/api/users/mensajes`);
      setMensajes(res.data.mensajes || []);
    };
    fetchMensajes();

    // Escuchar mensajes nuevos
    socket.on("nuevoMensaje", (msg) => {
      if (msg.destinatarioId === usuario._id) {
        setMensajes((prev) => [...prev, msg]);
      }
    });

    socket.on("mensajeEditado", ({ messageId, texto }) => {
      setMensajes((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, texto } : m))
      );
    });

    socket.on("mensajeEliminado", ({ messageId }) => {
      setMensajes((prev) => prev.filter((m) => m.id !== messageId));
    });

    return () => {
      socket.off("nuevoMensaje");
      socket.off("mensajeEditado");
      socket.off("mensajeEliminado");
    };
  }, [usuario]);

  const enviarMensaje = () => {
    if (!texto.trim()) return;
    const msg = {
      remitenteId: "admin",
      destinatarioId: usuario._id,
      texto,
      tipo: "admin",
    };

    socket.emit("mensajeAdminPrivado", { paraId: usuario._id, mensaje: msg });
    setMensajes((prev) => [...prev, msg]);
    setTexto("");
  };

  return (
    <div className="w-2/3 flex flex-col bg-gray-800 text-white p-4">
      <h2 className="text-lg font-bold mb-2">Chat con {usuario.nombre}</h2>

      <div className="flex-1 overflow-y-auto mb-3">
        {mensajes.map((m) => (
          <div
            key={m.id}
            className={`mb-2 p-2 rounded-lg ${
              m.tipo === "admin" ? "bg-blue-600 ml-auto" : "bg-gray-700 mr-auto"
            } w-fit`}
          >
            <p>{m.texto}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe un mensaje..."
          className="flex-1 bg-gray-700 p-2 rounded-lg outline-none"
        />
        <button
          onClick={enviarMensaje}
          className="bg-blue-600 px-4 py-2 rounded-lg"
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
