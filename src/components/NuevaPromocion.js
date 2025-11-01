// alert()
import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "../utils/alerts"; // 🧠 Importa tu alerta personalizada

export default function NuevaPromocion() {
  const [form, setForm] = useState({
    codigo: "",
    descripcion: "",
    descuento: "",
    fechaInicio: "",
    fechaFin: "",
    estado: "activa",
  });

  const [promociones, setPromociones] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPromociones = async () => {
      try {
        const res = await axios.get(
          "http://localhost:3005/api/users/promociones"
        );
        setPromociones(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error al obtener promociones:", err);
        setPromociones([]);
      }
    };
    fetchPromociones();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // ⚠️ Validar duplicado
    if (
      Array.isArray(promociones) &&
      promociones.some((p) =>
        Object.values(p).includes(form.codigo.trim().toLowerCase())
      )
    ) {
      Swal.fire({
        icon: "warning",
        title: "Código duplicado",
        text: "El código de promoción ya existe.",
      });
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:3005/api/users/promociones",
        form
      );

      // 🎉 Éxito
      Swal.fire({
        icon: "success",
        title: "¡Promoción guardada!",
        text: res.data.msg || "Se ha registrado correctamente.",
        timer: 2000,
        showConfirmButton: false,
      });

      setForm({
        codigo: "",
        descripcion: "",
        descuento: "",
        fechaInicio: "",
        fechaFin: "",
        estado: "activa",
      });
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.msg || "Error al registrar la promoción.";
      Swal.fire({
        icon: "error",
        title: "Error",
        text: msg,
      });
      setError(msg);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Nueva Promoción</h1>
        <p className="text-gray-600">
          Crea una nueva promoción o descuento especial.
        </p>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Código */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Código
          </label>
          <input
            type="text"
            name="codigo"
            value={form.codigo}
            onChange={handleChange}
            placeholder="Ej: DESCUENTO10"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descripción
          </label>
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Ej: 10% de descuento en todos los productos"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
            required
          />
        </div>

        {/* Descuento */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descuento (%)
          </label>
          <input
            type="number"
            name="descuento"
            value={form.descuento}
            onChange={handleChange}
            placeholder="Ej: 10"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="1"
            max="100"
            required
          />
        </div>

        {/* Fechas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de inicio
            </label>
            <input
              type="date"
              name="fechaInicio"
              value={form.fechaInicio}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de fin
            </label>
            <input
              type="date"
              name="fechaFin"
              value={form.fechaFin}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        {/* Estado */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estado
          </label>
          <select
            name="estado"
            value={form.estado}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="activa">Activa</option>
            <option value="inactiva">Inactiva</option>
          </select>
        </div>

        {/* Botones */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700"
            onClick={() =>
              Swal.fire({
                title: "¿Cancelar cambios?",
                text: "Los datos ingresados se perderán.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Sí, cancelar",
                cancelButtonText: "No, volver",
              }).then((result) => {
                if (result.isConfirmed) window.history.back();
              })
            }
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
          >
            Guardar promoción
          </button>
        </div>
      </form>
    </div>
  );
}
