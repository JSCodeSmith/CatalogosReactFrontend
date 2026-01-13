import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";
import Swal from "sweetalert2";
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim"; // ⚡ más liviano y sin errores
import { jwtDecode } from "jwt-decode";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // ⚙️ Inicializa partículas
  const particlesInit = async (engine) => {
    await loadSlim(engine);
  };

  // ✨ Burbujas celebratorias
  const showCelebration = () => {
    const bubbles = document.createElement("div");
    bubbles.className =
      "fixed inset-0 z-50 pointer-events-none overflow-hidden";
    for (let i = 0; i < 25; i++) {
      const bubble = document.createElement("div");
      bubble.className =
        "absolute w-3 h-3 rounded-full bg-gradient-to-r from-pink-400 to-purple-500 animate-bounce";
      bubble.style.left = `${Math.random() * 100}%`;
      bubble.style.top = `${Math.random() * 100}%`;
      bubble.style.animationDuration = `${2 + Math.random() * 3}s`;
      bubbles.appendChild(bubble);
    }
    document.body.appendChild(bubbles);
    setTimeout(() => bubbles.remove(), 3000);
  };

  //   if (payload.rol === "Administrador") {
  //   window.location.href = "/admin/";
  // } else {
  //   window.location.href = "/usuariosList";
  // }

  const consumirApi = async () => {
    try {
      setLoading(true);

      console.log("📤 Enviando credenciales:", { email, password: "***" });

      const response = await axios.post(
        "http://localhost:3005/api/users/login",
        { email, password }
      );

      console.log("📥 Respuesta del servidor:", response.data);

      if (!response.data.token) {
        toast.error(response.data.msg || "Error desconocido");
        return false;
      }

      const token = response.data.token;
      const payload = jwtDecode(token);

      // ====== SESSION POR PESTAÑA ======

      sessionStorage.setItem("activeUser", email);
      sessionStorage.setItem(`userId_${email}`, payload.id);
      sessionStorage.setItem(`token_${email}`, token);
      sessionStorage.setItem(`rol_${email}`, payload.rol);

      localStorage.setItem(`token_${email}`, token);

      // =================================
      // localStorage
      toast.success("¡Inicio de sesión exitoso!");
      showCelebration();

      Swal.fire({
        title: "✨ ¡Bienvenido!",
        text: "Inicio de sesión exitoso.",
        icon: "success",
        showConfirmButton: false,
        timer: 1200,
      }).then(() => {
        navigate(payload.rol === "Administrador" ? "/admin" : "/usuariosList");
      });
      //   if (response.data.token) {
      //     const token = response.data.token;
      //     const payload = jwtDecode(token);
      // setTimeout

      //     // 🔔 Toast de bienvenida
      //     toast.success("¡Inicio de sesión exitoso!", {
      //       description: "Bienvenido de nuevo 💫",
      //       duration: 2000,
      //     });

      //     // 🎉 SweetAlert elegante
      //     await Swal.fire({
      //       title: "✨ ¡Bienvenido!",
      //       text: "Inicio de sesión exitoso.",
      //       icon: "success",
      //       showConfirmButton: false,
      //       timer: 1500,
      //       background: "#fdfcff",
      //       color: "#333",
      //       backdrop: `
      //   rgba(0,0,0,0.4)
      //   url("https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif")
      //   left top
      //   no-repeat
      // `,
      //     });

      //     // 🌈 Burbujas flotantes
      //     showCelebration();

      //     // ✅ Redirección final
      //     setTimeout(() => {
      //       if (payload.rol === "Administrador") {
      //         navigate("/admin/");
      //       } else {
      //         navigate("/usuariosList");
      //       }
      //     }, 1500);
      // if (response.data.token) {
      //   const token = response.data.token;
      //   const payload = jwtDecode(token);

      //   // 🧠 Guarda token e info según el correo (multiusuario)
      //
      //   // 🔔 Notificación de éxito
      //   toast.success("¡Inicio de sesión exitoso!", {
      //     description: "Bienvenido de nuevo 💫",
      //     duration: 2000,
      //   });

      //   // 🎉 Animación bonita
      //   showCelebration();

      //   // ⚡ Mostrar SweetAlert y luego redirigir
      //   Swal.fire({
      //     title: "✨ ¡Bienvenido!",
      //     text: "Inicio de sesión exitoso.",
      //     icon: "success",
      //     showConfirmButton: false,
      //     timer: 1200,
      //     background: "#fdfcff",
      //     color: "#333",
      //   });

      //   // Redirigir después de 1200ms (mismo tiempo que el timer)
      //   setTimeout(() => {
      //     if (payload.rol === "Administrador") {
      //       navigate("/admin/");
      //     } else {
      //       navigate("/usuariosList");
      //     }
      //   }, 1200);
      // } else {
      //   toast.error(response.data.msg || "Error desconocido");
      //   return false;
      // }
    } catch (err) {
      const mensaje = err.response?.data?.msg || "Error en la autenticación";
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
    <div className="relative flex items-center justify-center min-h-screen bg-gradient-to-r from-indigo-100 via-pink-100 to-white overflow-hidden">
      {/* 🫧 Fondo animado */}
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={{
          background: { color: { value: "#ffffff00" } },
          fpsLimit: 60,
          interactivity: {
            events: { onClick: { enable: true, mode: "push" }, resize: true },
            modes: { push: { quantity: 3 } },
          },
          particles: {
            color: { value: ["#a855f7", "#ec4899", "#6366f1"] },
            move: { enable: true, speed: 2 },
            number: { value: 30 },
            opacity: { value: 0.6 },
            shape: { type: "circle" },
            size: { value: { min: 2, max: 6 } },
          },
          detectRetina: true,
        }}
        className="absolute inset-0 z-0"
      />

      {/* 📦 Login Box */}
      <div className="relative z-10 bg-white/90 backdrop-blur-xl rounded-3xl p-8 w-full max-w-md shadow-xl border border-white/40">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-900">
          Iniciar Sesión
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-transparent border-b-2 border-gray-300 placeholder-gray-400 text-gray-900 focus:border-indigo-500 focus:outline-none transition-colors duration-300 py-2"
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-transparent border-b-2 border-gray-300 placeholder-gray-400 text-gray-900 focus:border-indigo-500 focus:outline-none transition-colors duration-300 py-2"
          />

          <button
            type="submit"
            className={`p-3 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold hover:opacity-90 transition-all duration-300 ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
            disabled={loading}
          >
            {loading ? "Cargando..." : "Iniciar Sesión"}
          </button>
        </form>

        <p className="text-sm text-gray-500 mt-4 text-center">
          ¿No tienes una cuenta?{" "}
          <Link
            to="/register"
            className="font-semibold text-indigo-500 hover:text-indigo-700"
          >
            Crea una aquí
          </Link>
        </p>
      </div>

      {/* 🔔 Toaster Sonner */}
      <Toaster position="top-right" richColors />
    </div>
  );
}
