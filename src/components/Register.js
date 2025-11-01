import { useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";
import Swal from "sweetalert2";
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim"; // ⚡️ Usar versión ligera (sin error engine.checkVersion)

export default function Registrate() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  // 🎇 Inicializa las partículas (burbujeantes)
  const particlesInit = useCallback(async (engine) => {
    await loadSlim(engine); // ✅ sin error de checkVersion
  }, []);

  const consumirApi = async () => {
    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:3005/api/users/register",
        {
          email,
          password,
          name: username,
        }
      );
      console.log(response);

      // ✅ Notificación flotante (Sonner)
      toast.success("¡Registro exitoso!", {
        description: "Tu cuenta fue creada correctamente 💫",
        duration: 2000,
      });

      // ✅ Alerta elegante (SweetAlert2)
      await Swal.fire({
        title: "🎉 ¡Bienvenido!",
        text: "Tu cuenta ha sido creada correctamente.",
        icon: "success",
        confirmButtonColor: "#a855f7",
        background: "#fdfcff",
        color: "#333",
        backdrop: `
          rgba(0,0,0,0.4)
          url("https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbGhtanMxZ2M1em5sNXgybnkzcWg1NjBvZTh4dWNwNHB6enlqZTBvciZlcD12MV9naWZzX3NlYXJjaCZjdD1n/tIeCLkB8geYtW/giphy.gif")
          center top
          no-repeat
        `,
        timer: 1800,
        showConfirmButton: false,
      });

      navigate("/"); // Redirige al login
      return true;
    } catch (err) {
      const mensaje = err.response?.data?.msg || "Error al registrar usuario";
      toast.error(mensaje);
      Swal.fire("Error", mensaje, "error");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await consumirApi();
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-gradient-to-r from-pink-100 via-purple-100 to-white">
      {/* 🌌 Fondo animado de burbujas */}
      <Particles
        id="burbujas"
        init={particlesInit}
        options={{
          background: { color: { value: "#ffffff00" } },
          fpsLimit: 60,
          particles: {
            number: { value: 25 },
            color: { value: ["#ec4899", "#a855f7", "#6366f1", "#f472b6"] },
            shape: { type: "circle" },
            opacity: { value: 0.5 },
            size: { value: { min: 6, max: 14 } },
            move: {
              enable: true,
              direction: "top",
              random: true,
              straight: false,
              speed: 1.2,
              outModes: "out",
            },
          },
          detectRetina: true,
        }}
        className="absolute inset-0 z-0"
      />

      {/* 🧊 Formulario */}
      <div className="relative z-10 bg-white/90 backdrop-blur-xl rounded-3xl p-8 w-full max-w-md shadow-xl border border-white/40">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-900">
          Regístrate
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <input
            type="text"
            placeholder="Nombre de usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="bg-transparent border-b-2 border-gray-300 placeholder-gray-400 text-gray-900 focus:border-pink-400 focus:outline-none transition-colors duration-300 py-2"
          />

          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-transparent border-b-2 border-gray-300 placeholder-gray-400 text-gray-900 focus:border-pink-400 focus:outline-none transition-colors duration-300 py-2"
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-transparent border-b-2 border-gray-300 placeholder-gray-400 text-gray-900 focus:border-pink-400 focus:outline-none transition-colors duration-300 py-2"
          />

          <button
            type="submit"
            className={`p-3 rounded-lg bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold hover:opacity-90 transition-all duration-300 ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
            disabled={loading}
          >
            {loading ? "Registrando..." : "Registrarse"}
          </button>
        </form>
      </div>

      {/* 🔔 Toasts de Sonner */}
      <Toaster position="top-right" richColors />
    </div>
  );
}
