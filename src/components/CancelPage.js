import React from "react";
import { XCircle, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function CancelPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-900 p-10 rounded-2xl shadow-xl text-center max-w-md w-full border border-gray-800"
      >
        <div className="flex justify-center mb-6">
          <XCircle className="w-20 h-20 text-red-500" />
        </div>

        <h1 className="text-2xl font-semibold text-white mb-3">
          Pago cancelado
        </h1>

        <p className="text-gray-400 mb-6">
          Has cancelado el proceso de pago. Puedes volver al catálogo cuando
          estés listo.
        </p>

        <Link
          to="/catalogo"
          className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-5 py-2 rounded-xl transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          Volver al catálogo
        </Link>
      </motion.div>
    </div>
  );
}
