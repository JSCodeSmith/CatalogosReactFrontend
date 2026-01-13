import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  console.log("🛡️ ProtectedRoute ejecutándose...");

  // DEBUG: Mostrar todo sessionStorage
  console.log("📋 sessionStorage completo:");
  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);

    console.log(`  ${key}: ${sessionStorage.getItem(key)}`);
  }

  // Buscar usuario activo
  const activeUser = sessionStorage.getItem("activeUser");
  console.log("👤 Usuario activo encontrado:", activeUser);

  if (!activeUser) {
    console.log("🚫 Acceso denegado: No hay usuario activo");
    return <Navigate to="/" replace />;
  }

  // Buscar token del usuario
  const tokenKey = `token_${activeUser}`;
  const token = sessionStorage.getItem(tokenKey);
  console.log(`🔐 Token (${tokenKey}):`, token ? "PRESENTE" : "AUSENTE");

  if (!token) {
    console.log("🚫 Acceso denegado: No hay token válido");
    return <Navigate to="/" replace />;
  }

  console.log("✅ Acceso autorizado");
  return children;
};

export default ProtectedRoute;
