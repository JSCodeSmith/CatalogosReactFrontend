import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import Swal from "sweetalert2";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🟢 Cargar usuarios desde el backend
  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const res = await axios.get("http://localhost:3005/api/users/todos");
        setUsuarios(res.data.usuarios || []);
      } catch (err) {
        console.error("Error al obtener usuarios:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsuarios();
  }, []);

  // 🔴 Eliminar usuario con confirmación
  const eliminarUsuario = async (id) => {
    try {
      await axios.delete(`http://localhost:3005/api/users/usuarios/${id}`);
      Swal.fire(
        "Eliminado",
        "El usuario fue eliminado correctamente",
        "success"
      );
      setUsuarios((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      console.error("Error al eliminar el usuario:", err);
      Swal.fire("Error", "No se pudo eliminar el usuario", "error");
    }
  };

  return (
    <motion.div
      className="space-y-6 p-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.5 }}
    >
      {/* 🔹 Encabezado */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Usuarios</h1>
          <p className="text-gray-600">
            Administra las cuentas de usuarios y sus roles.
          </p>
        </div>

        <Link
          to="nuevo"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm"
        >
          + Nuevo usuario
        </Link>
      </div>

      {/* 🔹 Tabla de usuarios */}
      <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-500">
            Cargando usuarios...
          </div>
        ) : usuarios.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No hay usuarios registrados.
          </div>
        ) : (
          <table className="min-w-full divide-y text-sm">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Correo</th>
                <th className="px-4 py-3 text-left">Rol</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3 text-left">Registrado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {usuarios.map((user, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className="hover:bg-gray-50"
                >
                  <td className="px-4 py-3 font-medium">
                    {user.nombre || "—"}
                  </td>
                  <td className="px-4 py-3">{user.correo || "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 text-xs rounded ${
                        user.rol === "Administrador"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {user.rol || "Usuario"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 text-xs rounded ${
                        user.estado === "activo"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {user.estado || "inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {user.registrado
                      ? new Date(user.registrado).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <Link
                      to={`/admin/usuarios/editar/${user._id}`}
                      className="px-2 py-1 text-xs bg-yellow-100 hover:bg-yellow-200 text-yellow-700 rounded"
                    >
                      Editar
                    </Link>

                    <button
                      onClick={() => eliminarUsuario(user._id)}
                      className="px-2 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700 rounded"
                    >
                      Eliminar
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* 🔹 Pie de info */}
      <div className="text-sm text-gray-500">
        Total usuarios:{" "}
        <span className="font-medium text-gray-700">{usuarios.length}</span>
      </div>
    </motion.div>
  );
}
