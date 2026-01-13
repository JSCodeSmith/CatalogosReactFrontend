import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

export default function EditarCategoria() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    icono: "📦",
    color: "#4F46E5",
    esActiva: true,
    orden: 0,
  });

  // Obtener token (usa la misma función que en Categorias.js)
  const getAuthToken = () => {
    const activeUser = sessionStorage.getItem("activeUser");
    if (activeUser) {
      const tokenKey = `token_${activeUser}`;
      const token = sessionStorage.getItem(tokenKey);
      if (token) return token;
    }
    return localStorage.getItem("token") || "";
  };

  // Cargar categoría por ID
  const cargarCategoria = async () => {
    try {
      setLoading(true);
      const token = getAuthToken();

      console.log(`🔍 Cargando categoría ID: ${id}`);

      const response = await axios.get(
        `http://localhost:3005/api/categorias/${id}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (response.data.success) {
        setFormData(response.data.categoria);
      } else {
        Swal.fire("Error", "No se encontró la categoría", "error");
        navigate("/admin/categorias");
      }
    } catch (error) {
      console.error("❌ Error cargando categoría:", error);

      if (error.response?.status === 404) {
        Swal.fire("No encontrada", "La categoría no existe", "error");
      } else if (error.response?.status === 401) {
        Swal.fire("No autorizado", "Por favor inicia sesión", "error");
        navigate("/login");
      } else {
        Swal.fire("Error", "No se pudo cargar la categoría", "error");
      }

      navigate("/admin/categorias");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      cargarCategoria();
    }
  }, [id]);

  // Manejar cambios en el formulario
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Guardar cambios
  const guardarCambios = async () => {
    if (!formData.nombre.trim()) {
      Swal.fire("Error", "El nombre es obligatorio", "error");
      return;
    }

    try {
      setSaving(true);
      const token = getAuthToken();

      const response = await axios.put(
        `http://localhost:3005/api/categorias/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        Swal.fire({
          title: "¡Actualizado!",
          text: "Categoría actualizada correctamente",
          icon: "success",
          timer: 2000,
        }).then(() => {
          navigate("/admin/categorias");
        });
      }
    } catch (error) {
      console.error("❌ Error actualizando:", error);
      Swal.fire(
        "Error",
        error.response?.data?.error || "No se pudo actualizar",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // Iconos disponibles
  const iconosDisponibles = [
    "📦",
    "🍎",
    "🥦",
    "🍞",
    "🥩",
    "🥤",
    "🧴",
    "👕",
    "👟",
    "💻",
    "📱",
    "🎮",
    "📺",
    "🛋️",
    "🛏️",
    "🚿",
    "🧹",
    "🔨",
    "🎨",
    "📚",
    "⚽",
    "🎸",
    "🧩",
    "🎁",
    "💎",
    "💊",
    "🌿",
    "☕",
    "🍷",
    "🎂",
  ];

  // Colores disponibles
  const coloresDisponibles = [
    "#4F46E5",
    "#10B981",
    "#EF4444",
    "#F59E0B",
    "#8B5CF6",
    "#EC4899",
    "#06B6D4",
    "#84CC16",
    "#F97316",
    "#6366F1",
  ];

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-sm border text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Cargando categoría...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Editar Categoría</h1>
          <p className="text-gray-600">Modifica los datos de la categoría</p>
        </div>
        <button
          onClick={() => navigate("/admin/categorias")}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium"
        >
          ← Volver
        </button>
      </div>

      {/* Formulario */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Columna izquierda */}
        <div>
          {/* Nombre */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre *
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Ej: Electrónica, Ropa, Alimentos"
              required
            />
          </div>

          {/* Descripción */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows="4"
              placeholder="Describe esta categoría..."
            />
          </div>

          {/* Estado */}
          <div className="mb-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="esActiva"
                checked={formData.esActiva}
                onChange={handleChange}
                className="h-5 w-5 text-blue-600 rounded"
              />
              <span className="ml-2 text-gray-700">Categoría activa</span>
            </label>
          </div>
        </div>

        {/* Columna derecha */}
        <div>
          {/* Icono */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Icono
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {iconosDisponibles.slice(0, 10).map((icono, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormData({ ...formData, icono })}
                  className={`text-2xl p-2 rounded-lg ${
                    formData.icono === icono
                      ? "ring-2 ring-blue-500"
                      : "hover:bg-gray-100"
                  }`}
                >
                  {icono}
                </button>
              ))}
            </div>
            <select
              name="icono"
              value={formData.icono}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg"
            >
              {iconosDisponibles.map((icono, idx) => (
                <option key={idx} value={icono}>
                  {icono} - Icono {idx + 1}
                </option>
              ))}
            </select>
          </div>

          {/* Color */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Color
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {coloresDisponibles.map((color, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-8 h-8 rounded-full ${
                    formData.color === color
                      ? "ring-2 ring-offset-2 ring-gray-400"
                      : "hover:ring-1 hover:ring-gray-300"
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <input
                type="color"
                name="color"
                value={formData.color}
                onChange={handleChange}
                className="h-10 w-20 cursor-pointer"
              />
              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
                className="flex-1 p-3 border border-gray-300 rounded-lg font-mono"
                placeholder="#4F46E5"
              />
            </div>
          </div>

          {/* Orden */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Orden de visualización
            </label>
            <input
              type="number"
              name="orden"
              value={formData.orden}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg"
              min="0"
              step="1"
            />
            <p className="text-sm text-gray-500 mt-1">
              Categorías con menor número aparecen primero
            </p>
          </div>
        </div>
      </div>

      {/* Previsualización */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
        <h3 className="font-medium text-gray-700 mb-2">Previsualización:</h3>
        <div className="flex items-center gap-3">
          <div
            className="text-2xl p-3 rounded-lg"
            style={{
              backgroundColor: `${formData.color}20`,
              color: formData.color,
            }}
          >
            {formData.icono}
          </div>
          <div>
            <h4 className="font-semibold">{formData.nombre || "[Nombre]"}</h4>
            <p className="text-sm text-gray-600">
              {formData.descripcion || "[Descripción]"}
            </p>
            <div className="flex gap-2 mt-1">
              <span
                className={`px-2 py-1 rounded-full text-xs ${
                  formData.esActiva
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {formData.esActiva ? "Activa" : "Inactiva"}
              </span>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                Orden: {formData.orden}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
        <button
          onClick={() => navigate("/admin/categorias")}
          className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium"
          disabled={saving}
        >
          Cancelar
        </button>
        <button
          onClick={guardarCambios}
          disabled={saving}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Guardando...
            </>
          ) : (
            "💾 Guardar Cambios"
          )}
        </button>
      </div>
    </div>
  );
}
