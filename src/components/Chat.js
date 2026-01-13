import { useState, useEffect, useRef } from "react";
import { connectSocket, getSocket } from "./socket.js";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

// ➜ NUEVO
import EmojiPicker from "emoji-picker-react";
import multiavatar from "@multiavatar/multiavatar";
import { motion, AnimatePresence } from "framer-motion";
import { Smile, Send, ArrowLeft } from "lucide-react";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Chat() {
  const { destinatarioId } = useParams();

  const navigate = useNavigate();
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [otroUsuario, setOtroUsuario] = useState(null);

  const [mostrarPicker, setMostrarPicker] = useState(false); // ➜ NUEVO

  const activeUser = sessionStorage.getItem("activeUser");
  const userId = activeUser
    ? sessionStorage.getItem(`userId_${activeUser}`)
    : null;

  const scrollRef = useRef();
  const normalizeMsg = (raw) => ({
    _id: raw._id || `${Date.now()}_${Math.random()}`,
    texto: raw.texto || raw.messageText || raw.text || "",
    remitente: raw.remitente || raw.from,
    destinatario: raw.destinatario || raw.to,
    createdAt: raw.createdAt || new Date().toISOString(),
    estado: raw.estado || "pendiente",
    leido: raw.leido || false,
  });

  // ===============================================
  // VALIDACIÓN → si falta user o destinatario
  // ===============================================
  useEffect(() => {
    if (!userId || !destinatarioId) {
      navigate("/usuariosList");
    }
  }, [userId, destinatarioId, navigate]);

  // SOCKET =========================================
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    // ========== 1. MENSAJE RECIBIDO ==========
    const onReceive = (msg) => {
      const m = normalizeMsg(msg);

      setMensajes((prev) => {
        // 1. Si existe temporal con mismo texto y remitente → reemplazar
        const tempIndex = prev.findIndex(
          (x) =>
            x._id.toString().startsWith("tmp-") &&
            x.texto === m.texto &&
            x.remitente === m.remitente
        );

        if (tempIndex !== -1) {
          const updated = [...prev];
          updated[tempIndex] = m;
          return updated;
        }

        // 2. Si existe mensaje real → no agregar
        if (prev.some((x) => x._id === m._id)) return prev;

        return [...prev, m];
      });
    };

    // ========== 2. ENTREGADO ==========
    const onDelivered = ({ id }) => {
      setMensajes((prev) =>
        prev.map((m) => (m._id === id ? { ...m, estado: "entregado" } : m))
      );
    };

    // ========== 3. LEÍDO ==========
    const onRead = ({ messageId }) => {
      setMensajes((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, leido: true } : m))
      );
    };

    socket.on("msg-receive", onReceive);
    socket.on("msg-delivered", onDelivered);
    socket.on("msg-read-back", onRead);

    return () => {
      socket.off("msg-receive", onReceive);
      socket.off("msg-delivered", onDelivered);
      socket.off("msg-read-back", onRead);
    };
  }, [userId, destinatarioId]);
  // ===============================================
  // HISTORIAL
  // ===============================================
  useEffect(() => {
    if (!userId || !destinatarioId) return;

    const fetchMensajes = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3005/api/mensajes/${userId}/${destinatarioId}`
        );
        setMensajes(res.data.data || []);
      } catch (err) {
        toast.error("Error al cargar mensajes");
      }
    };

    fetchMensajes();
  }, [userId, destinatarioId]);

  // ===============================================
  // INFO DEL OTRO USUARIO
  // ===============================================
  useEffect(() => {
    if (!destinatarioId) {
      console.warn("No hay destinatarioId");
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await axios.get("http://localhost:3005/api/users/todos");

        const usuariosData = Array.isArray(res.data)
          ? res.data
          : res.data.usuarios;

        const usuarioDest = usuariosData.find((u) => u._id === destinatarioId);
        setOtroUsuario(usuarioDest);
      } catch (err) {
        console.error("❌ Error al cargar usuario:", err);
      }
    };

    fetchUser();
  }, [destinatarioId]);

  // AUTOSCROLL =====================================
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  // ===============================================
  // ENVIAR MENSAJE (anti duplicado)
  // ===============================================
  const enviarMensaje = () => {
    if (!nuevoMensaje.trim()) return;

    const socket = getSocket();
    if (!socket) return;

    const tempId = `tmp-${Date.now()}`;

    // Mensaje temporal
    setMensajes((prev) => [
      ...prev,
      {
        _id: tempId,
        texto: nuevoMensaje,
        remitente: userId,
        destinatario: destinatarioId,
        estado: "pendiente",
      },
    ]);

    socket.emit("send-msg", {
      from: userId,
      to: destinatarioId,
      messageText: nuevoMensaje.trim(),
    });

    setNuevoMensaje("");
  };

  // ===============================================
  // LEÍDO
  // ===============================================
  const marcarLeido = (id) => {
    const socket = getSocket();
    if (!socket) return;

    socket.emit("msg-read", {
      messageId: id,
      from: userId,
      to: destinatarioId,
    });

    setMensajes((prev) =>
      prev.map((m) => (m._id === id ? { ...m, leido: true } : m))
    );
  };

  // ===============================================
  // CONFIRMAR SALIDA CON SWEETALERT2
  // ===============================================
  const volverLista = () => {
    Swal.fire({
      title: "¿Salir del chat?",
      text: "Perderás la vista actual.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, salir",
      cancelButtonText: "Cancelar",
      background: "#1a1a1a",
      color: "#fff",
    }).then((r) => {
      if (r.isConfirmed) navigate("/usuariosList");
    });
  };

  // ==================================================
  // RENDER
  // ==================================================
  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-purple-900 via-gray-900 to-black text-white">
      <ToastContainer theme="dark" />

      {/* HEADER */}
      <div
        className="px-4 py-3 bg-black/40 backdrop-blur-lg shadow-lg 
        flex items-center gap-3 border-b border-purple-700 sticky top-0 z-10"
      >
        <ArrowLeft
          className="text-purple-300 cursor-pointer hover:text-purple-400"
          size={26}
          onClick={volverLista}
        />

        {otroUsuario && (
          <div className="flex items-center gap-4">
            {/* AVATAR CON GRADIENTE Y SOMBRA */}
            <div
              className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center 
                    bg-gradient-to-tr from-purple-700 via-pink-500 to-indigo-600 shadow-lg border-2 border-purple-400"
            >
              <div
                className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-800/40 to-purple-900/40 
                backdrop-blur-md p-1 shadow-xl ring-1 ring-purple-600 overflow-hidden flex items-center justify-center"
              >
                {otroUsuario.avatar ? (
                  <img
                    src={otroUsuario.avatar}
                    alt="avatar"
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <div
                    className="w-full h-full text-white font-extrabold text-lg drop-shadow-lg"
                    dangerouslySetInnerHTML={{
                      __html: multiavatar(
                        (
                          otroUsuario.username ||
                          otroUsuario.nombre ||
                          "?"
                        ).toUpperCase()
                      ),
                    }}
                  />
                )}
              </div>
            </div>

            {/* INFO DEL USUARIO */}
            <div className="flex flex-col justify-center">
              <span className="text-white font-semibold text-base tracking-wide">
                {otroUsuario.nombre || otroUsuario.username}
              </span>
              <span
                className={`text-sm mt-0.5 ${
                  otroUsuario.estado === "online"
                    ? "text-green-400 font-medium"
                    : "text-gray-400 font-normal"
                } flex items-center gap-1`}
              >
                {otroUsuario.estado === "online" && (
                  <span className="animate-pulse">●</span>
                )}
                {otroUsuario.estado === "online" ? "Online" : "Offline"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* MENSAJES */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {mensajes.map((m) => (
          <motion.div
            key={m._id}
            ref={scrollRef}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className={`relative max-w-[75%] px-4 py-2 rounded-2xl shadow-md
              ${
                m.remitente === userId
                  ? "ml-auto bg-purple-600 text-white rounded-br-none"
                  : "bg-gray-800 text-gray-100 rounded-bl-none"
              }
            `}
            onClick={() => m.remitente !== userId && marcarLeido(m._id)}
          >
            <span className="text-sm">{m.texto}</span>

            {m.remitente === userId && (
              <div className="text-[11px] mt-1 flex justify-end gap-1 opacity-70">
                {m.entregado && <span>✓</span>}
                {m.leido && <span className="text-blue-300 font-bold">✓✓</span>}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* INPUT */}
      <div className="p-3 bg-black/30 border-t border-purple-700 flex items-center gap-3">
        {/* BOTÓN EMOJI */}
        <div className="relative">
          <Smile
            size={28}
            className="text-purple-300 cursor-pointer hover:text-purple-400 transition"
            onClick={() => setMostrarPicker((v) => !v)}
          />

          <AnimatePresence>
            {mostrarPicker && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-12 left-0 bg-gray-900 p-2 rounded-xl shadow-xl z-50"
              >
                <EmojiPicker
                  theme="dark"
                  onEmojiClick={(e) =>
                    setNuevoMensaje((prev) => prev + e.emoji)
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* INPUT */}
        <input
          type="text"
          placeholder="Escribe un mensaje..."
          value={nuevoMensaje}
          onChange={(e) => setNuevoMensaje(e.target.value)}
          className="flex-1 px-4 py-2 bg-gray-800 text-white rounded-full 
            border border-purple-700 focus:ring-2 focus:ring-purple-400 outline-none text-sm"
          onKeyDown={(e) => e.key === "Enter" && enviarMensaje()}
        />

        <button
          onClick={enviarMensaje}
          className="bg-purple-600 px-4 py-2 rounded-full flex items-center gap-1 
            hover:bg-purple-700 transition active:scale-95"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
