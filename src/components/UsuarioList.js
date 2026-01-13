import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaStore, FaChevronRight } from "react-icons/fa"; // Importamos iconos de react-icons

export default function UsuarioList() {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const [isHoveringCatalog, setIsHoveringCatalog] = useState(false); // Estado para animación

  const navigate = useNavigate();

  const getUserData = () => {
    const activeUser = sessionStorage.getItem("activeUser");
    const userId = activeUser
      ? sessionStorage.getItem(`userId_${activeUser}`)
      : null;
    return { activeUser, userId };
  };

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const { userId } = getUserData();
        if (!userId) {
          navigate("/login"); // si no hay sesión, ir al login
          return;
        }

        const res = await axios.get("http://localhost:3005/api/users/todos");
        console.log("Respuesta backend:", res.data);

        const usuariosData = Array.isArray(res.data.usuarios)
          ? res.data.usuarios
          : [];
        const lista = usuariosData.filter((u) => u._id !== userId);
        console.log("Lista filtrada:", lista);
        setUsuarios(lista);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsuarios();
    const handleStorageChange = () => fetchUsuarios();
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [navigate]);

  const handleSeleccionarUsuario = (destinatarioId) => {
    navigate(`/chat/${destinatarioId}`);
  };

  // Función para redirigir al catálogo
  const handleIrAlCatalogo = () => {
    navigate("/catalogo");
  };

  // ========== Buscador avanzado ==========
  const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const normalizeText = (str) =>
    str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");

  const usuariosFiltrados = usuarios.filter((u) => {
    if (!busqueda.trim()) return true;

    const campos = `${u.nombre || ""} ${u.username || ""} ${u.correo || ""}`;
    const normalizedCampos = normalizeText(campos);
    const normalizedQuery = normalizeText(busqueda);

    if (!normalizedCampos.includes(normalizedQuery)) return false;

    if (normalizedCampos.indexOf(normalizedQuery) === -1) return false;

    try {
      const regex = new RegExp(escapeRegex(normalizedQuery), "i");
      return regex.test(normalizedCampos);
    } catch {
      return normalizedCampos.includes(normalizedQuery);
    }
  });

  return (
    <div className="flex flex-col max-w-sm mx-auto h-screen bg-white shadow-lg border rounded-xl overflow-hidden">
      {/* HEADER CON BOTÓN DE CATÁLOGO */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow">
        <h1 className="text-lg font-bold">Contactos</h1>

        {/* BOTÓN DE CATÁLOGO CON ANIMACIONES */}
        <button
          onClick={handleIrAlCatalogo}
          onMouseEnter={() => setIsHoveringCatalog(true)}
          onMouseLeave={() => setIsHoveringCatalog(false)}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-full 
            bg-gradient-to-r from-amber-500 to-orange-500 
            hover:from-amber-600 hover:to-orange-600
            text-white font-medium text-sm
            shadow-lg hover:shadow-xl
            transform transition-all duration-300
            ${isHoveringCatalog ? "scale-105 translate-x-1" : "scale-100"}
            active:scale-95
          `}
        >
          <FaStore className="text-base" />
          <span>Catálogo</span>
          <FaChevronRight
            className={`transition-transform duration-300 ${
              isHoveringCatalog ? "translate-x-1" : ""
            }`}
          />
        </button>
      </div>

      {/* BUSCADOR */}
      <div className="p-3 bg-gray-50 border-b">
        <input
          type="text"
          placeholder="Buscar..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full p-2 text-sm border rounded-lg focus:ring-2 focus:ring-purple-400 focus:outline-none transition-all duration-200"
        />
      </div>

      {/* LISTA */}
      <div className="flex-1 overflow-auto p-3 bg-gray-50">
        <ul className="space-y-2">
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              <p className="text-gray-500 mt-2">Cargando usuarios...</p>
            </div>
          ) : usuariosFiltrados.length === 0 ? (
            <div className="text-center py-8 animate-fadeIn">
              <p className="text-gray-500">No se encontraron usuarios</p>
            </div>
          ) : (
            usuariosFiltrados.map((u, index) => (
              <li
                key={u._id}
                onClick={() => handleSeleccionarUsuario(u._id)}
                className={`
                  flex items-center p-2 bg-white rounded-xl shadow-sm 
                  hover:shadow-md transition-all duration-300 cursor-pointer 
                  border border-gray-200 hover:border-purple-300
                  transform hover:-translate-y-1
                  animate-fadeInUp
                `}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-200 to-pink-200 flex items-center justify-center mr-3 overflow-hidden shadow-sm">
                  {u.avatar ? (
                    <img
                      src={u.avatar}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-purple-700 font-bold text-base">
                      {(
                        u.nombre?.[0] ||
                        u.username?.[0] ||
                        u.correo?.[0] ||
                        "?"
                      ).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-900">
                    {u.nombre || u.username || u.correo}
                  </span>

                  <span className="text-xs text-gray-500">
                    {u.estado === "activo" ? (
                      <span className="flex items-center text-green-600">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                        Online
                      </span>
                    ) : (
                      <span className="text-red-600">Suspendido</span>
                    )}
                  </span>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

// Agrega estos estilos CSS para las animaciones en tu archivo CSS global o en un style tag
const styles = `
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.5s ease-out;
}

.animate-fadeInUp {
  animation: fadeInUp 0.5s ease-out;
  animation-fill-mode: both;
}
`;

// Puedes agregar el estilo al documento
if (typeof document !== "undefined") {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}
