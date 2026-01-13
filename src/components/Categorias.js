import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Link, useNavigate } from "react-router-dom";

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Función mejorada para obtener token
  const getAuthToken = () => {
    // Prioridad 1: sessionStorage con email
    const activeUser = sessionStorage.getItem("activeUser");
    if (activeUser) {
      const tokenKey = `token_${activeUser}`;
      const token = sessionStorage.getItem(tokenKey);
      if (token) return token;
    }

    // Prioridad 2: sessionStorage simple
    const sessionToken = sessionStorage.getItem("token");
    if (sessionToken) return sessionToken;

    // Prioridad 3: localStorage
    const localToken = localStorage.getItem("token");
    if (localToken) return localToken;

    // Prioridad 4: Si el token está en formato JWT en localStorage
    const storedToken =
      localStorage.getItem("authToken") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken");
    if (storedToken) return storedToken;

    return "";
  };

  // Cargar categorías
  const cargarCategorias = async () => {
    try {
      console.log("🔍 DEBUG STORAGE:");
      console.log("sessionStorage:", Object.keys(sessionStorage));
      console.log("localStorage:", Object.keys(localStorage));

      const activeUser = sessionStorage.getItem("activeUser");
      console.log("activeUser:", activeUser);

      if (activeUser) {
        const tokenKey = `token_${activeUser}`;
        const token = sessionStorage.getItem(tokenKey);
        console.log(`token_${activeUser}:`, token);
      }
      const token = getAuthToken();
      console.log("Token obtenido por getAuthToken():", token);

      // DEBUG 3: Hacer petición y mostrar detalles
      console.log("🌐 Haciendo petición a /api/categorias...");
      const config = {};
      if (token) {
        config.headers = { Authorization: `Bearer ${token}` };
        console.log("✅ Enviando token en headers");
      } else {
        console.log("⚠️ NO se enviará token (no encontrado)");
      }

      const res = await axios.get("http://localhost:3005/api/categorias", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      console.log("Respuesta del backend:", res.data);
      setCategorias(res.data.categorias || []);
    } catch (error) {
      console.error("❌ Error completo:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });

      // Si es error 401 y estamos en admin, redirigir a login
      if (error.response?.status === 401) {
        Swal.fire({
          title: "Sesión expirada",
          text: "Por favor inicia sesión nuevamente",
          icon: "warning",
          confirmButtonText: "Ir a login",
        }).then(() => {
          navigate("/login"); // O la ruta de tu login
        });
      } else {
        Swal.fire({
          title: "Error",
          text: "No se pudieron cargar las categorías",
          icon: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCategorias();
  }, []);

  // Eliminar categoría
  const eliminarCategoria = async (id) => {
    const confirm = await Swal.fire({
      title: "¿Eliminar categoría?",
      text: "Los productos de esta categoría quedarán sin categoría asignada",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!confirm.isConfirmed) return;

    try {
      const token = getAuthToken();

      await axios.delete(`http://localhost:3005/api/categorias/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCategorias(categorias.filter((cat) => cat._id !== id));
      Swal.fire("Eliminada", "Categoría eliminada correctamente", "success");
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "No se pudo eliminar",
        "error"
      );
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Categorías</h1>
          <p className="text-gray-600">
            Gestiona las categorías para organizar productos.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => cargarCategorias()}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium"
          >
            🔄 Actualizar
          </button>
          <Link
            to="/admin/categorias/nueva"
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
          >
            + Nueva Categoría
          </Link>
        </div>
      </div>

      {/* Mensaje si no hay categorías */}
      {!loading && categorias.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6 text-center">
          <div className="text-4xl mb-3">📦</div>
          <h3 className="text-lg font-medium text-yellow-800 mb-2">
            No hay categorías
          </h3>
          <p className="text-yellow-600 mb-4">
            Crea tu primera categoría para organizar productos
          </p>
          <Link
            to="/admin/categorias/nueva"
            className="inline-block px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Crear primera categoría
          </Link>
        </div>
      )}

      {/* Tabla de categorías */}
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Icono</th>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Descripción</th>
              <th className="px-4 py-3 text-left">Productos</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-gray-500">Cargando categorías...</p>
                </td>
              </tr>
            ) : categorias.length === 0 ? null : (
              categorias.map((categoria) => (
                <tr key={categoria._id} className="hover:bg-gray-50 border-b">
                  <td className="px-4 py-3">
                    <div
                      className="text-2xl p-2 rounded-lg inline-block"
                      style={{
                        backgroundColor: `${categoria.color}20`,
                        color: categoria.color,
                      }}
                    >
                      {categoria.icono || "📦"}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{categoria.nombre}</div>
                    <div className="text-xs text-gray-500">
                      ID: {categoria._id?.substring(0, 8) || "N/A"}...
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="text-gray-600 truncate">
                      {categoria.descripcion || "Sin descripción"}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {categoria.cantidadProductos || 0} productos
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-sm ${
                        categoria.esActiva !== false
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {categoria.esActiva !== false ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center gap-2">
                      <Link
                        to={`/admin/categorias/editar/${categoria._id}`}
                        className="px-3 py-1 bg-yellow-400 hover:bg-yellow-500 text-white rounded-lg text-sm font-medium"
                      >
                        Editar
                      </Link>
                      <button
                        onClick={() => eliminarCategoria(categoria._id)}
                        className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
