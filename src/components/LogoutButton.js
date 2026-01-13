import React from "react";
import { useNavigate } from "react-router-dom";
import { BiPowerOff } from "react-icons/bi";
import styled from "styled-components";
import axios from "axios";
import Swal from "sweetalert2";
import { jwtDecode } from "jwt-decode"; // ✅ corregido

const LOCALHOST_KEY = "chat-app-user";

export default function Logout() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const confirm = await Swal.fire({
      title: "¿Cerrar sesión?",
      text: "Tu sesión actual se cerrará y volverás al inicio.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#6366F1",
      cancelButtonColor: "#EF4444",
      confirmButtonText: "Sí, cerrar sesión",
      cancelButtonText: "Cancelar",
      background: "#f8f9ff",
      color: "#111827",
      backdrop: `
        rgba(0,0,0,0.5)
        url("https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaGZrOTJzdTd6N2V0cHh3ZjBuOXlrdTh3MjZ5NXpmM3I1Z3JscDQ4ayZlcD12MV9naWZzX3NlYXJjaCZjdD1n/a8rlSHPpGmT0f5dL8h/giphy.gif")
        center top
        no-repeat
      `,
    });

    if (!confirm.isConfirmed) return;

    try {
      let user = null;
      const storedUser = sessionStorage.getItem(LOCALHOST_KEY);
      if (storedUser) {
        user = JSON.parse(storedUser);
      } else {
        // Si no hay usuario, intentar reconstruirlo desde el token
        const token = sessionStorage.getItem("token");
        if (token) {
          const decoded = jwtDecode(token);
          user = {
            _id: decoded.id,
            username: decoded.email.split("@")[0],
            email: decoded.email,
            isAvatarImageSet: false,
            avatarImage: "",
          };
        }
      }

      if (user && user._id) {
        // 🔒 Llamada al backend para cerrar sesión
        await axios.post("http://localhost:3005/api/perfil/logout", {
          id: user._id,
        });
      }

      // 🧹 Limpieza total
      sessionStorage.clear();

      // 🎉 Notificación elegante
      await Swal.fire({
        title: "Sesión cerrada",
        text: "Has cerrado sesión correctamente.",
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
      });

      // 🔄 Redirige al login
      navigate("/");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      Swal.fire(
        "Error",
        "No se pudo cerrar sesión. Intenta nuevamente.",
        "error"
      );
    }
  };

  return (
    <Button onClick={handleLogout} title="Cerrar sesión">
      <BiPowerOff />
    </Button>
  );
}

const Button = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0.6rem;
  border-radius: 0.5rem;
  background-color: #9a86f3;
  border: none;
  cursor: pointer;
  transition: 0.3s ease;
  &:hover {
    background-color: #7b6de0;
  }
  svg {
    font-size: 1.3rem;
    color: #ebe7ff;
  }
`;
