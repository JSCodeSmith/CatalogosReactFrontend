import React from "react";
import { motion } from "framer-motion";

export default function EditarPromocion() {
  return (
    <motion.div
      className="p-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <h2 className="text-2xl font-bold mb-6">Editar Promoción</h2>

      <form className="bg-white rounded-xl shadow p-6 flex flex-col gap-4 max-w-md">
        <input
          type="text"
          placeholder="Título de la promoción"
          defaultValue="Descuento de verano"
          className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <textarea
          placeholder="Descripción"
          defaultValue="Obtén un 30% de descuento en todos los productos seleccionados."
          className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows="4"
        ></textarea>
        <input
          type="number"
          placeholder="Descuento (%)"
          defaultValue="30"
          className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-indigo-500 text-white py-2 rounded-lg hover:bg-indigo-600 transition"
        >
          Guardar Cambios
        </motion.button>
      </form>
    </motion.div>
  );
}
