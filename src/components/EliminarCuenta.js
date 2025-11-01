import React from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function EliminarCuentaButton() {
  const navigate = useNavigate();

  const handleDeleteAccount = async () => {
    const confirm = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción eliminará tu cuenta permanentemente 😢",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar cuenta",
      cancelButtonText: "Cancelar",
      background: "#f9f9ff",
      color: "#333",
    });

    if (!confirm.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("No hay sesión activa");
        return;
      }

      const response = await axios.delete(
        "http://localhost:3005/api/users/delete",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(response.data.msg || "Cuenta eliminada correctamente 💫");

      // 🔥 Eliminar token y redirigir
      localStorage.removeItem("token");

      setTimeout(() => navigate("/"), 2000);
    } catch (error) {
      console.error(error);
      toast.error("Error al eliminar cuenta ❌");
    }
  };

  return (
    <button
      onClick={handleDeleteAccount}
      className="
    bg-transparent 
    border-2 border-red-500 
    text-red-500 
    font-semibold 
    px-4 py-2 
    rounded-xl 
    transition-all duration-300 
    hover:bg-blue-500 
    hover:text-white 
    hover:border-blue-500 
    shadow-md hover:shadow-lg
  "
    >
      🗑️ Eliminar cuenta
    </button>
  );
}
