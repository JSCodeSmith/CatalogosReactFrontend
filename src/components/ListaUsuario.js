import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId"); // tu ID

  useEffect(() => {
    // Traer todos los usuarios menos el actual
    const fetchUsuarios = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3005/api/users/${userId}`
        );
        setUsuarios(res.data);
      } catch (err) {
        console.error("Error al obtener usuarios:", err);
      }
    };
    fetchUsuarios();
  }, [userId]);

  // Cuando elijas un usuario, vas al Chat
  const handleSeleccionarUsuario = (destinatarioId) => {
    navigate(`/chat/${destinatarioId}`);
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Contactos </h2>
      <ul>
        {usuarios.map((u) => (
          <li
            key={u._id}
            onClick={() => handleSeleccionarUsuario(u._id)}
            className="cursor-pointer p-3 mb-2 bg-gray-100 rounded-lg hover:bg-purple-100 transition"
          >
            {u.username || u.name} {/* según tu modelo */}
          </li>
        ))}
      </ul>
    </div>
  );
}
