import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

export default function Productos() {
  const [productos, setProductos] = useState([]);

  // 🔹 Cargar productos desde el backend al montar el componente
  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const res = await axios.get(
          "http://localhost:3005/api/users/productos"
        );
        setProductos(res.data); // Asegúrate de que tu backend devuelve un array
      } catch (error) {
        console.error("Error al obtener productos:", error);
        Swal.fire("Error", "No se pudieron cargar los productos", "error");
      }
    };

    fetchProductos();
  }, []);

  // 🔹 Eliminar producto
  const eliminarProducto = async (id) => {
    const confirm = await Swal.fire({
      title: "¿Seguro que deseas eliminar este producto?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (confirm.isConfirmed) {
      try {
        await axios.delete(`http://localhost:3005/api/users/productos/${id}`);

        // ✅ Filtrar por _id, no por id
        setProductos((prev) => prev.filter((p) => p._id !== id));

        Swal.fire(
          "Eliminado",
          "El producto fue eliminado correctamente",
          "success"
        );
      } catch (error) {
        console.error("Error al eliminar producto:", error);
        Swal.fire(
          "Error",
          error.response?.data?.message || "No se pudo eliminar el producto",
          "error"
        );
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Productos</h1>
          <p className="text-gray-600">
            Gestiona todos los productos del catálogo.
          </p>
        </div>
        <Link
          to="nuevo"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
        >
          + Nuevo Producto
        </Link>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                ID
              </th>
              <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                Nombre
              </th>
              <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                Categoría
              </th>
              <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                Precio (S/)
              </th>
              <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                Stock
              </th>
              <th className="px-4 py-2 text-center text-gray-700 font-medium border-b">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {productos.map((producto) => (
              <tr key={producto._id}>
                <td>{producto._id}</td>
                <td>{producto.nombre}</td>
                <td>{producto.categoria}</td>
                <td>S/ {producto.precio.toFixed(2)}</td>
                <td>{producto.stock}</td>
                <Link
                  to={`editar/${producto._id}`}
                  className="px-3 py-1 bg-yellow-400 hover:bg-yellow-500 text-white rounded-lg text-sm font-medium"
                >
                  Editar
                </Link>
                <td>
                  <button onClick={() => eliminarProducto(producto._id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Si no hay productos */}
        {productos.length === 0 && (
          <p className="text-center text-gray-500 py-4">
            No hay productos registrados.
          </p>
        )}
      </div>
    </div>
  );
}
