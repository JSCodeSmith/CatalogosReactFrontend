import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import Swal from "sweetalert2";

export default function EditarUsuario() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({
    nombre: "",
    correo: "",
    rol: "Usuario",
    estado: "activo",
  });
  const [loading, setLoading] = useState(true);

  // 🟢 Cargar datos del usuario al montar
  useEffect(() => {
    const obtenerUsuario = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3005/api/users/usuarios/${id}`
        );
        setUsuario(res.data.usuario || {});
      } catch (error) {
        console.error("Error al cargar usuario:", error);
        Swal.fire("Error", "No se pudo cargar el usuario.", "error");
      } finally {
        setLoading(false);
      }
    };
    obtenerUsuario();
  }, [id]);

  // 🔵 Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUsuario((prev) => ({ ...prev, [name]: value }));
  };

  // 🟣 Guardar cambios
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.put(
        `http://localhost:3005/api/users/usuarios/${id}`,
        usuario
      );

      Swal.fire({
        icon: "success",
        title: "Actualizado",
        text: "Usuario actualizado correctamente",
        timer: 1800,
        showConfirmButton: false,
      });

      navigate("/admin/usuarios"); // 👈 ajusta la ruta según tu estructura
    } catch (error) {
      console.error("Error al actualizar usuario:", error);
      Swal.fire("Error", "No se pudo actualizar el usuario.", "error");
    }
  };

  if (loading) {
    return (
      <motion.div
        className="p-6 text-center text-gray-600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        Cargando usuario...
      </motion.div>
    );
  }

  return (
    <motion.div
      className="p-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <h2 className="text-2xl font-bold mb-6">Editar Usuario</h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow p-6 flex flex-col gap-4 max-w-md"
      >
        <input
          type="text"
          name="nombre"
          value={usuario.nombre || ""}
          onChange={handleChange}
          placeholder="Nombre de usuario"
          className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
        />

        <input
          type="email"
          name="correo"
          value={usuario.correo || ""}
          onChange={handleChange}
          placeholder="Correo electrónico"
          className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
        />

        <select
          name="rol"
          value={usuario.rol || "Usuario"}
          onChange={handleChange}
          className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
        >
          <option value="Usuario">Usuario</option>
          <option value="Administrador">Administrador</option>
        </select>

        <select
          name="estado"
          value={usuario.estado || "activo"}
          onChange={handleChange}
          className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
        >
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
        </select>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-pink-500 text-white py-2 rounded-lg hover:bg-pink-600 transition"
        >
          Guardar Cambios
        </motion.button>
      </form>
    </motion.div>
  );
}
