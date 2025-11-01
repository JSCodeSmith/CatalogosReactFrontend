import { useRouteError, Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function ErrorPage() {
  const error = useRouteError();
  console.error("⚠️ Error capturado:", error);

  // Detecta si hay conexión con el backend
  const handleRetry = () => {
    window.location.reload(); // Reintenta conexión recargando
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white shadow-2xl rounded-2xl p-10 max-w-md text-center border border-gray-200"
      >
        <motion.h1
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 120 }}
          className="text-5xl font-extrabold text-red-600 mb-3"
        >
          ⚠️ ¡Ups!
        </motion.h1>

        <p className="text-lg text-gray-700 mb-2 font-medium">
          Ocurrió un error inesperado
        </p>
        <p className="text-gray-500 mb-6">
          {error?.statusText ||
            error?.message ||
            "No pudimos conectar con el servidor o cargar esta página."}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleRetry}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200"
          >
            🔄 Reintentar
          </button>

          <Link
            to="/"
            className="px-5 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-all duration-200"
          >
            ⬅️ Volver al inicio
          </Link>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 0.3 }}
        className="absolute bottom-10 text-sm text-gray-400"
      >
        💿 Error Boundary — Dashboard SaaS © {new Date().getFullYear()}
      </motion.div>
    </div>
  );
}
