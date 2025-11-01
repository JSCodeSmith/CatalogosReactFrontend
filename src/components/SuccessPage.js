import React, { useEffect, useState } from "react";
import { CheckCircle, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";

export default function SuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [sessionData, setSessionData] = useState(null);

  useEffect(() => {
    if (sessionId) {
      axios
        .get(`http://localhost:3005/api/users/session/${sessionId}`)
        .then((res) => setSessionData(res.data))
        .catch((err) => console.error("Error al obtener datos de pago:", err));
    }
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-900 p-10 rounded-2xl shadow-xl text-center max-w-md w-full border border-gray-800"
      >
        <div className="flex justify-center mb-6">
          <CheckCircle className="w-20 h-20 text-green-500" />
        </div>

        <h1 className="text-2xl font-semibold text-white mb-3">
          ¡Pago completado!
        </h1>

        <p className="text-gray-400 mb-6">
          Tu transacción fue exitosa 🎉. Recibirás un correo con los detalles de
          tu compra.
        </p>

        {sessionData ? (
          <div className="bg-gray-800 rounded-xl p-4 text-gray-300 mb-6">
            <p>
              <span className="font-semibold">Cliente:</span>{" "}
              {sessionData.customer_email}
            </p>
            <p>
              <span className="font-semibold">Monto:</span> $
              {(sessionData.amount_total / 100).toFixed(2)}
            </p>
            <p>
              <span className="font-semibold">ID de transacción:</span>{" "}
              {sessionData.id}
            </p>
          </div>
        ) : (
          <p className="text-gray-500">Cargando detalles del pago...</p>
        )}

        <Link
          to="/catalogo"
          className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl transition-all"
        >
          <ShoppingBag className="w-5 h-5" />
          Volver al catálogo
        </Link>
      </motion.div>
    </div>
  );
}
