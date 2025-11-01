// src/components/ListaUsuarios.jsx
import { useEffect, useState } from "react";
import axios from "axios";

export default function ListaUsuarios({ onSelectUsuario }) {
  const [usuarios, setUsuarios] = useState([]);

  useEffect(() => {
    const fetchUsuarios = async () => {
      const res = await axios.get("http://localhost:3005/api/users/todos");
      setUsuarios(res.data.usuarios);
    };
    fetchUsuarios();
  }, []);

  return (
    <div className="w-1/3 bg-gray-900 text-white p-4 overflow-y-auto">
      <h2 className="text-xl font-semibold mb-3">Usuarios</h2>
      {usuarios.map((u) => (
        <div
          key={u._id}
          onClick={() => onSelectUsuario(u)}
          className="p-2 mb-1 cursor-pointer hover:bg-gray-700 rounded-lg"
        >
          <p className="font-medium">{u.nombre}</p>
          <p className="text-sm text-gray-400">{u.email}</p>
        </div>
      ))}
    </div>
  );
}
