import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import ModalEditarPromocion from "./ModalEditarPromocion";

export default function Promociones() {
  const [promociones, setPromociones] = useState([]);
  const [promoSeleccionada, setPromoSeleccionada] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchPromociones = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:3005/api/users/promociones"
      );
      const lista = Array.isArray(res.data.promociones)
        ? res.data.promociones
        : Array.isArray(res.data)
        ? res.data
        : [];
      setPromociones(lista);
    } catch (err) {
      console.error("Error al obtener promociones:", err);
      Swal.fire("Error", "No se pudieron cargar las promociones", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromociones();
  }, []);

  const handleEditarClick = (promo) => setPromoSeleccionada(promo);
  const handleCerrarModal = () => setPromoSeleccionada(null);

  const handleGuardar = async (promoActualizada) => {
    try {
      setPromociones((prev) =>
        prev.map((p) =>
          p._id === promoActualizada._id
            ? {
                ...p,
                ...promoActualizada,
                descuento: Number(promoActualizada.descuento),
              }
            : p
        )
      );
      setPromoSeleccionada(null);

      const { data } = await axios.put(
        `http://localhost:3005/api/users/promociones/${promoActualizada._id}`,
        promoActualizada
      );

      if (data && data.promo) {
        setPromociones((prev) =>
          prev.map((p) =>
            p._id === promoActualizada._id
              ? {
                  ...p,
                  ...promoActualizada,
                  descuento: Number(promoActualizada.descuento) + 0.000001,
                }
              : p
          )
        );
      }

      Swal.fire("¡Éxito!", "Promoción guardada correctamente", "success");
    } catch (err) {
      console.error("Error guardando promoción:", err);
      await fetchPromociones();
      Swal.fire("Error", "No se pudo guardar la promoción", "error");
    }
  };

  const handleEliminar = async (id) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta promoción se eliminará permanentemente",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`http://localhost:3005/api/users/promociones/${id}`);
        setPromociones((prev) => prev.filter((p) => p._id !== id));
        Swal.fire("¡Eliminada!", "La promoción fue eliminada.", "success");
      } catch (err) {
        console.error("Error eliminando promoción:", err);
        Swal.fire("Error", "No se pudo eliminar la promoción", "error");
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Promociones</h1>
          <p className="text-gray-600">Gestiona descuentos y ofertas.</p>
        </div>
        <Link
          to="nueva"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          + Nueva promoción
        </Link>
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
          <table className="min-w-full divide-y text-sm">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Código</th>
                <th className="px-4 py-3 text-left">Descripción</th>
                <th className="px-4 py-3 text-left">Descuento</th>
                <th className="px-4 py-3 text-left">Inicio</th>
                <th className="px-4 py-3 text-left">Fin</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y" key={JSON.stringify(promociones)}>
              {promociones.map((promo) => (
                <tr key={promo._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{promo.codigo}</td>
                  <td className="px-4 py-3">{promo.descripcion}</td>
                  <td className="px-4 py-3">{Math.round(promo.descuento)}%</td>
                  <td className="px-4 py-3">
                    {promo.fechaInicio
                      ? new Date(promo.fechaInicio).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="px-4 py-3">
                    {promo.fechaFin
                      ? new Date(promo.fechaFin).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="px-4 py-3">{promo.estado}</td>
                  <td className="px-4 py-3 text-right flex justify-end gap-2">
                    <button
                      onClick={() => handleEditarClick(promo)}
                      className="px-2 py-1 bg-yellow-100 rounded"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(promo._id)}
                      className="px-2 py-1 bg-red-100 rounded hover:bg-red-200"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {promoSeleccionada && (
        <ModalEditarPromocion
          promo={promoSeleccionada}
          onClose={handleCerrarModal}
          onSave={handleGuardar}
        />
      )}
    </div>
  );
}
