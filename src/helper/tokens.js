// Helper para obtener token de cualquier lugar
export const getAuthToken = () => {
  console.log("🔑 Buscando token...");

  // 1. Buscar en sessionStorage con email
  const activeUser = sessionStorage.getItem("activeUser");
  if (activeUser) {
    const tokenKey = `token_${activeUser}`;
    const token = sessionStorage.getItem(tokenKey);
    if (token) {
      console.log("✅ Token encontrado en sessionStorage (con email)");
      return token;
    }
  }

  // 2. Buscar en localStorage simple
  const localToken = localStorage.getItem("token");
  if (localToken) {
    console.log("✅ Token encontrado en localStorage");
    return localToken;
  }

  // 3. Buscar en sessionStorage simple
  const sessionToken = sessionStorage.getItem("token");
  if (sessionToken) {
    console.log("✅ Token encontrado en sessionStorage");
    return sessionToken;
  }

  console.log("❌ No se encontró token");
  return "";
};

// Helper para configurar axios con token
// export const axiosWithAuth = () => {
//   const token = getAuthToken();
//   const instance = axios.create({
//     baseURL: "http://localhost:3005/api",
//     headers: token ? { Authorization: `Bearer ${token}` } : {},
//   });
//   return instance;
// };
