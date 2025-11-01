import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function ModalEditarPromocion({ promo, onClose, onSave }) {
  const [codigo, setCodigo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [descuento, setDescuento] = useState(0);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [estado, setEstado] = useState("");

  useEffect(() => {
    if (promo) {
      setCodigo(promo.codigo || "");
      setDescripcion(promo.descripcion || "");
      setDescuento(promo.descuento ?? 0);
      setFechaInicio(promo.fechaInicio ? promo.fechaInicio.slice(0, 10) : "");
      setFechaFin(promo.fechaFin ? promo.fechaFin.slice(0, 10) : "");
      setEstado(promo.estado || "");
    }
  }, [promo]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones simples
    if (!codigo.trim()) {
      Swal.fire("Error", "El código no puede estar vacío", "error");
      return;
    }
    if (!descripcion.trim()) {
      Swal.fire("Error", "La descripción no puede estar vacía", "error");
      return;
    }
    if (descuento < 0 || descuento > 100) {
      Swal.fire("Error", "El descuento debe estar entre 0 y 100", "error");
      return;
    }

    const body = {
      ...promo,
      codigo: codigo.trim(),
      descripcion: descripcion.trim(),
      descuento: Number(descuento),
      fechaInicio: fechaInicio ? new Date(fechaInicio).toISOString() : null,
      fechaFin: fechaFin ? new Date(fechaFin).toISOString() : null,
      estado: estado.trim(),
    };

    // Confirmación antes de guardar
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "¿Deseas guardar los cambios en esta promoción?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, guardar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await onSave(body);
        Swal.fire("¡Éxito!", "Promoción actualizada correctamente", "success");
      } catch (err) {
        Swal.fire("Error", "No se pudo actualizar la promoción", "error");
      }
    }
  };

  if (!promo) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
        <h2 className="text-xl font-bold mb-4 text-center">Editar Promoción</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Código"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            className="w-full border rounded-lg p-2"
          />
          <input
            type="text"
            placeholder="Descripción"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="w-full border rounded-lg p-2"
          />
          <input
            type="number"
            placeholder="Descuento"
            value={descuento}
            onChange={(e) => {
              const val = e.target.value;
              setDescuento(val === "" ? 0 : Number(val));
            }}
            className="w-full border rounded-lg p-2"
          />
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className="w-full border rounded-lg p-2"
          />
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="w-full border rounded-lg p-2"
          />
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="w-full border rounded-lg p-2"
          >
            <option value="">Selecciona estado</option>
            <option value="activa">Activa</option>
            <option value="inactiva">Inactiva</option>
          </select>

          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
