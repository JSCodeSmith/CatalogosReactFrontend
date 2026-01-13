import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BiTrash, BiLock } from "react-icons/bi";
import styled from "styled-components";
import axios from "axios";
import Swal from "sweetalert2";

export default function EliminarCuenta() {
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleEliminarCuenta = async () => {
    // 🔴 PRIMERA CONFIRMACIÓN
    const primeraConfirmacion = await Swal.fire({
      title: "¿Estás completamente seguro?",
      html: `
        <div style="text-align: left; margin: 15px 0;">
          <p style="color: #EF4444; font-weight: bold;">⚠️ Esta acción NO se puede deshacer.</p>
          <ul style="margin: 10px 0; padding-left: 20px;">
            <li>Se borrarán todos tus datos</li>
            <li>Perderás acceso permanente</li>
            <li>Se eliminarán tus mensajes</li>
            <li>No podrás recuperar tu cuenta</li>
          </ul>
          <p style="font-style: italic;">¿Realmente quieres proceder? 😢</p>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Sí, eliminar para siempre",
      cancelButtonText: "No, conservar mi cuenta",
      reverseButtons: true,
      background: "#1F2937",
      color: "#F9FAFB",
      backdrop: `
        rgba(239, 68, 68, 0.1)
        url("https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaGZrOTJzdTd6N2V0cHh3ZjBuOXlrdTh3MjZ5NXpmM3I1Z3JscDQ4ayZlcD12MV9naWZzX3NlYXJjaCZjdD1n/a8rlSHPpGmT0f5dL8h/giphy.gif")
        center top
        no-repeat
      `,
    });

    if (!primeraConfirmacion.isConfirmed) {
      await Swal.fire({
        title: "¡Genial! 😊",
        text: "Tu cuenta sigue segura con nosotros.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    // 🔴 SEGUNDA CONFIRMACIÓN (más específica)
    const segundaConfirmacion = await Swal.fire({
      title: "Última oportunidad ⏳",
      html: `
        <div style="text-align: center;">
          <p>Escribe <strong style="color: #EF4444;">ELIMINAR</strong> para confirmar:</p>
          <p style="font-size: 0.9em; color: #9CA3AF; margin-top: 5px;">
            (Debes escribir exactamente esa palabra)
          </p>
        </div>
      `,
      input: "text",
      inputPlaceholder: "Escribe ELIMINAR aquí...",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Confirmar eliminación",
      cancelButtonText: "Cancelar",
      inputValidator: (value) => {
        if (value !== "ELIMINAR") {
          return "Debes escribir exactamente: ELIMINAR";
        }
      },
    });

    if (!segundaConfirmacion.isConfirmed) return;

    // 🔴 TERCERA CONFIRMACIÓN (contraseña)
    const { value: password } = await Swal.fire({
      title: "Verificación final 🔐",
      text: "Ingresa tu contraseña para autorizar la eliminación:",
      input: "password",
      inputPlaceholder: "Tu contraseña actual",
      inputAttributes: {
        autocapitalize: "off",
        autocorrect: "off",
        autocomplete: "current-password",
      },
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Eliminar definitivamente",
      cancelButtonText: "Me arrepentí",
      showLoaderOnConfirm: true,
      preConfirm: (password) => {
        if (!password || password.length < 6) {
          Swal.showValidationMessage("La contraseña es requerida");
        }
        return password;
      },
      allowOutsideClick: () => !Swal.isLoading(),
    });

    if (!password) return;

    setIsDeleting(true);

    try {
      // Obtener datos del usuario ANTES de limpiar
      const activeUser = sessionStorage.getItem("activeUser");
      if (!activeUser) throw new Error("No hay sesión activa");

      const tokenKey = `token_${activeUser}`;
      const token = sessionStorage.getItem(tokenKey);

      if (!token) throw new Error("Token no encontrado");

      // 📡 Enviar solicitud al backend
      const response = await axios.delete(
        "http://localhost:3005/api/users/eliminar-cuenta",
        {
          data: { password },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        // 🧹 LIMPIEZA TOTAL
        sessionStorage.clear();
        localStorage.clear();

        console.log("✅ Cuenta eliminada y almacenamiento limpiado");
        console.log("Usuario eliminado:", activeUser);

        // 🎭 ANIMACIÓN DE DESPEDIDA
        await Swal.fire({
          title: "¡Adiós! 👋",
          html: `
            <div style="text-align: center;">
              <p style="font-size: 1.2em; margin-bottom: 20px;">
                Tu cuenta ha sido eliminada permanentemente
              </p>
              <div style="
                background: #1F2937;
                padding: 15px;
                border-radius: 10px;
                border-left: 4px solid #EF4444;
                margin: 20px 0;
              ">
                <p style="margin: 0; color: #9CA3AF;">
                  <strong>Email:</strong> ${activeUser}<br>
                  <strong>Fecha:</strong> ${new Date().toLocaleDateString()}<br>
                  <strong>Hora:</strong> ${new Date().toLocaleTimeString()}
                </p>
              </div>
              <p style="color: #9CA3AF; font-style: italic;">
                Esperamos volver a verte algún día...
              </p>
            </div>
          `,
          icon: "info",
          confirmButtonColor: "#6B7280",
          confirmButtonText: "Entendido",
          allowOutsideClick: false,
          allowEscapeKey: false,
        });

        // 🔄 Redirigir al inicio - FORZAR con window.location
        console.log("📍 Redirigiendo a /login");
        window.location.href = "/login"; // 👈 ¡ESTO ES CLAVE!

        // Opcional: navigate después de un delay
        // setTimeout(() => navigate("/login"), 100);
      } else {
        throw new Error(response.data.msg || "Error en la eliminación");
      }
    } catch (error) {
      console.error("❌ Error al eliminar cuenta:", error);

      let errorMessage = "No se pudo eliminar la cuenta";

      if (error.response) {
        // Error del servidor
        errorMessage =
          error.response.data?.msg ||
          error.response.data?.error ||
          `Error ${error.response.status}`;
        console.error("Error del backend:", error.response.data);
      } else if (error.request) {
        // Error de red
        errorMessage = "No se pudo conectar con el servidor";
        console.error("Error de red:", error.request);
      } else {
        // Error en el código
        errorMessage = error.message;
        console.error("Error en código:", error);
      }

      await Swal.fire({
        title: "Error ❌",
        html: `
          <div style="text-align: center;">
            <p style="color: #EF4444; font-weight: bold;">${errorMessage}</p>
            <p style="color: #9CA3AF; margin-top: 15px;">
              Tu cuenta <strong>NO</strong> ha sido eliminada.
            </p>
          </div>
        `,
        icon: "error",
        confirmButtonColor: "#6B7280",
        confirmButtonText: "Entendido",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <DangerButton
      onClick={handleEliminarCuenta}
      disabled={isDeleting}
      title="Eliminar cuenta permanentemente"
    >
      {isDeleting ? (
        <>
          <Spinner />
          Eliminando...
        </>
      ) : (
        <>
          <BiTrash />
          <BiLock style={{ marginLeft: "-5px", fontSize: "0.9em" }} />
          Eliminar cuenta permanentemente
        </>
      )}
    </DangerButton>
  );
}

// 🔴 ESTILOS (Styled Components)
const DangerButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.8rem 1.5rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  border: none;
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  transition: all 0.3s ease;
  font-weight: 600;
  font-size: 0.95rem;
  opacity: ${(props) => (props.disabled ? 0.7 : 1)};
  box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.2);
  position: relative;
  overflow: hidden;

  &:hover:not(:disabled) {
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    box-shadow: 0 6px 8px -1px rgba(220, 38, 38, 0.3);
    transform: translateY(-2px);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.2),
      transparent
    );
    transition: left 0.5s;
  }

  &:hover:not(:disabled)::before {
    left: 100%;
  }

  svg {
    font-size: 1.2rem;
  }
`;

const Spinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;
