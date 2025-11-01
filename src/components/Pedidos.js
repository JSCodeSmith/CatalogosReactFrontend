import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Cargar pedidos desde la API
  useEffect(() => {
    const fetchPedidos = async () => {
      try {
        const res = await axios.get(
          "http://localhost:3005/api/users/listarPedidos"
        );
        setPedidos(res.data.pedidos || []);
      } catch (error) {
        console.error("Error al obtener los pedidos:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudieron cargar los pedidos.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPedidos();
  }, []);

  // 🔹 Eliminar pedido con confirmación
  const eliminarPedido = async (id) => {
    const confirm = await Swal.fire({
      title: "¿Eliminar pedido?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await axios.delete(
        `http://localhost:3005/api/users/pedidos/${id}`
      );

      if (res.data.ok) {
        setPedidos((prev) => prev.filter((p) => p._id !== id));

        Swal.fire({
          icon: "success",
          title: "Eliminado",
          text: "El pedido fue eliminado correctamente.",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: res.data.msg || "No se pudo eliminar el pedido.",
        });
      }
    } catch (error) {
      console.error("Error al eliminar pedido:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Ocurrió un problema al eliminar el pedido.",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600 text-lg">Cargando pedidos...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Pedidos</h1>
          <p className="text-gray-600">
            Visualiza y gestiona los pedidos realizados por los clientes.
          </p>
        </div>

        <Link
          to="nuevo"
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
        >
          + Nuevo Pedido
        </Link>
      </div>

      {/* Tabla */}
      {pedidos.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                  ID Pedido
                </th>
                <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                  Cliente
                </th>
                <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                  Fecha
                </th>
                <th className="px-4 py-2 text-left text-gray-700 font-medium border-b">
                  Total (S/)
                </th>
                <th className="px-4 py-2 text-center text-gray-700 font-medium border-b">
                  Estado
                </th>
                <th className="px-4 py-2 text-center text-gray-700 font-medium border-b">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody>
              {pedidos.map((pedido) => (
                <tr
                  key={pedido._id}
                  className="hover:bg-gray-50 border-b transition-colors"
                >
                  {/* ID corto */}
                  <td className="px-4 py-2 text-gray-700 font-medium">
                    #{pedido._id.slice(-6)}
                  </td>

                  {/* Nombre del cliente */}
                  <td className="px-4 py-2 text-gray-700">
                    {pedido.cliente?.nombre || "Sin nombre"}
                  </td>

                  {/* Fecha */}
                  <td className="px-4 py-2 text-gray-700">
                    {new Date(pedido.createdAt).toLocaleDateString("es-PE")}
                  </td>

                  {/* Total */}
                  <td className="px-4 py-2 text-gray-700">
                    {pedido.total ? pedido.total.toFixed(2) : "—"}
                  </td>
                  <td className="px-4 py-2 text-center">
                    <span
                      className={`px-3 py-1 text-sm font-medium rounded-full ${
                        pedido.estado === "entregado"
                          ? "bg-green-100 text-green-700"
                          : pedido.estado === "cancelado"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {pedido.estado || "Pendiente"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex justify-center space-x-2">
                    <Link
                      to={`/admin/pedidos/detalle/${pedido._id}`}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
                    >
                      Ver
                    </Link>
                    <button onClick={() => eliminarPedido(pedido._id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-center text-gray-500 py-4">
          No hay pedidos registrados actualmente.
        </p>
      )}
    </div>
  );
}
