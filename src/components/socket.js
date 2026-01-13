// import { io } from "socket.io-client";

// let socket = null;

// export const connectSocket = () => {
//   // 1. Sacar el usuario activo
//   const activeUser = sessionStorage.getItem("activeUser");
//   if (!activeUser) {
//     console.warn("⚠️ No hay usuario activo en localStorage");
//     return null;
//   }

//   // 2. Construir las claves correctas
//   const tokenKey = `token_${activeUser}`;
//   const userIdKey = `userId_${activeUser}`;

//   // 3. Obtener esos valores reales
//   const token = sessionStorage.getItem(tokenKey);
//   const userId = sessionStorage.getItem(userIdKey);

//   if (!token || !userId) {
//     console.error("❌ No se encontró token o userId en localStorage");
//     return null;
//   }

//   // 4. Conectar el socket usando esos valores
//   socket = io("http://localhost:3005", {
//     query: { userId },
//     auth: { token },
//   });

//   socket.on("connect", () =>
//     console.log(`🔌 Socket conectado (${activeUser}):`, socket.id)
//   );

//   socket.on("disconnect", (reason) =>
//     console.log("⛔ Socket desconectado:", reason)
//   );

//   socket.on("connect_error", (err) =>
//     console.error("❌ Error de conexión Socket.IO:", err.message)
//   );

//   return socket;
// };

// export const getSocket = () => socket;

// export const disconnectSocket = () => {
//   if (socket) {
//     socket.disconnect();
//     socket = null;
//     console.log("⚡ Socket desconectado manualmente");
//   }
// };

// socket.js

import { io } from "socket.io-client";

let socket = null;

/**
 * Conecta el socket usando activeUser, token y userId desde sessionStorage
 */
export const connectSocket = () => {
  const activeUser = sessionStorage.getItem("activeUser");

  if (!activeUser) {
    console.warn("⚠️ No hay activeUser en sessionStorage");
    return null;
  }

  // ⚡ LLAVES dinámicas según tu sessionStorage
  const token = sessionStorage.getItem(`token_${activeUser}`);
  const userId = sessionStorage.getItem(`userId_${activeUser}`);

  if (!token || !userId) {
    console.warn("⚠️ No hay token o userId en sessionStorage");
    return null;
  }

  // Conexión Socket.IO
  socket = io("http://localhost:3005", {
    query: { userId },
    auth: { token },
  });

  socket.on("connect", () =>
    console.log(`🔌 Socket conectado (${userId}):`, socket.id)
  );

  socket.on("disconnect", (reason) =>
    console.log("⛔ Socket desconectado:", reason)
  );

  socket.on("connect_error", (err) =>
    console.error("❌ Error Socket.IO:", err.message)
  );

  return socket;
};

/**
 * Devuelve el socket actual
 */
export const getSocket = () => socket;

/**
 * Desconecta manualmente el socket
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("⚡ Socket desconectado manualmente");
  }
};
