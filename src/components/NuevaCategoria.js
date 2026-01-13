import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { getAuthToken } from "../helper/tokens";

export default function NuevaCategoria() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    icono: "📦",
    color: "#4F46E5",
    orden: 0,
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nombre.trim()) {
      Swal.fire("Error", "El nombre es obligatorio", "error");
      return;
    }

    try {
      const token = getAuthToken(); // ← AÑADE ESTO

      await axios.post("http://localhost:3005/api/categorias", form, {
        headers: {
          Authorization: `Bearer ${token}`, // ← AÑADE ESTO
        },
      });

      Swal.fire("Éxito", "Categoría creada correctamente", "success");
      navigate("/admin/categorias");
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "No se pudo crear la categoría",
        "error"
      );
    }
  };

  // Iconos predeterminados
  const iconos = ["📦", "👕", "👟", "💻", "📱", "🍎", "🍷", "🎮", "🎨", "🏀"];

  // Colores predeterminados
  const colores = [
    { nombre: "Índigo", valor: "#4F46E5" },
    { nombre: "Verde", valor: "#10B981" },
    { nombre: "Rojo", valor: "#EF4444" },
    { nombre: "Amarillo", valor: "#F59E0B" },
    { nombre: "Rosa", valor: "#EC4899" },
    { nombre: "Púrpura", valor: "#8B5CF6" },
  ];

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      <h1 className="text-2xl font-semibold mb-6">Nueva Categoría</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium mb-1">Nombre *</label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej: Ropa, Tecnología, Hogar..."
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Describe esta categoría..."
            rows="3"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Icono y Color */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Icono</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {iconos.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setForm({ ...form, icono: icon })}
                  className={`text-xl p-2 rounded-lg ${
                    form.icono === icon
                      ? "bg-green-100 border-2 border-green-500"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
            <input
              type="text"
              name="icono"
              value={form.icono}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-center text-2xl"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Color</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {colores.map((color) => (
                <button
                  key={color.valor}
                  type="button"
                  onClick={() => setForm({ ...form, color: color.valor })}
                  className={`w-8 h-8 rounded-full ${
                    form.color === color.valor
                      ? "ring-2 ring-offset-2 ring-gray-400"
                      : ""
                  }`}
                  style={{ backgroundColor: color.valor }}
                  title={color.nombre}
                />
              ))}
            </div>
            <input
              type="color"
              name="color"
              value={form.color}
              onChange={handleChange}
              className="w-full h-10 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Orden */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Orden (0 = primero)
          </label>
          <input
            type="number"
            name="orden"
            value={form.orden}
            onChange={handleChange}
            min="0"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate("/admin/categorias")}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
          >
            Crear Categoría
          </button>
        </div>
      </form>
    </div>
  );
}
