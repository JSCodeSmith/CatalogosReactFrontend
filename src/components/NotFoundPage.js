import React from "react";
import { AlertTriangle, Home } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-900 p-10 rounded-2xl shadow-xl text-center max-w-md w-full border border-gray-800"
      >
        <div className="flex justify-center mb-6">
          <AlertTriangle className="w-20 h-20 text-yellow-500" />
        </div>

        <h1 className="text-2xl font-semibold text-white mb-3">
          Página no encontrada
        </h1>

        <p className="text-gray-400 mb-6">
          La ruta que intentas acceder no existe o fue movida.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-5 py-2 rounded-xl transition-all"
        >
          <Home className="w-5 h-5" />
          Ir al inicio
        </Link>
      </motion.div>
    </div>
  );
}
