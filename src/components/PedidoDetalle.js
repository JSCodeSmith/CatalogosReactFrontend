import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export default function PedidoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Cargar los detalles del pedido
  useEffect(() => {
    const fetchPedido = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3005/api/users/pedidos/${id}`
        );
        setPedido(res.data.pedido);
      } catch (error) {
        console.error("Error al obtener detalles del pedido:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudo cargar el pedido.",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchPedido();
  }, [id]);

  // 🔹 Botón: Volver
  const volver = () => navigate(-1);

  // 🔹 Botón: Marcar como entregado
  const marcarEntregado = async () => {
    const confirm = await Swal.fire({
      title: "¿Marcar como entregado?",
      text: "Confirma que el pedido ha sido entregado al cliente.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, marcar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#16a34a",
      cancelButtonColor: "#d33",
    });

    if (!confirm.isConfirmed) return;

    try {
      await axios.put(`http://localhost:3005/api/users/pedidos/${id}`, {
        estado: "entregado",
      });

      Swal.fire({
        icon: "success",
        title: "Pedido entregado",
        text: "El pedido se marcó como entregado correctamente.",
        timer: 2000,
        showConfirmButton: false,
      });

      navigate(-1);
    } catch (error) {
      console.error("Error al marcar como entregado:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo actualizar el pedido.",
      });
    }
  };

  // 🔹 Botón: Cancelar pedido
  const cancelarPedido = async () => {
    const confirm = await Swal.fire({
      title: "¿Cancelar pedido?",
      text: "El pedido será eliminado permanentemente.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "Volver",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
    });

    if (!confirm.isConfirmed) return;

    try {
      await axios.delete(`http://localhost:3005/api/users/pedidos/${id}`);

      Swal.fire({
        icon: "success",
        title: "Pedido cancelado",
        text: "El pedido fue eliminado correctamente.",
        timer: 2000,
        showConfirmButton: false,
      });

      navigate(-1);
    } catch (error) {
      console.error("Error al cancelar pedido:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo cancelar el pedido.",
      });
    }
  };

  if (loading) return <p className="text-center mt-10">Cargando pedido...</p>;
  if (!pedido) return <p className="text-center mt-10">Pedido no encontrado</p>;

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">
            Detalle del Pedido #{pedido._id.slice(-6)}
          </h1>
          <p className="text-gray-600">
            Fecha:{" "}
            {new Date(pedido.createdAt).toLocaleDateString("es-PE", {
              dateStyle: "medium",
            })}
          </p>
        </div>
        <span
          className={`px-4 py-2 rounded-full text-sm font-medium ${
            pedido.estado === "entregado"
              ? "bg-green-100 text-green-700"
              : pedido.estado === "cancelado"
              ? "bg-red-100 text-red-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {pedido.estado.charAt(0).toUpperCase() + pedido.estado.slice(1)}
        </span>
      </div>

      {/* Datos del cliente */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Datos del Cliente</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
          <p>
            <strong>Nombre:</strong> {pedido.cliente?.nombre}
          </p>
          <p>
            <strong>Correo:</strong> {pedido.cliente?.correo}
          </p>
          <p>
            <strong>Teléfono:</strong> {pedido.cliente?.telefono}
          </p>
          <p>
            <strong>Dirección:</strong> {pedido.cliente?.direccion}
          </p>
        </div>
      </div>

      {/* Productos */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Productos del Pedido</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left border-b">Producto</th>
                <th className="px-4 py-2 text-center border-b">Cantidad</th>
                <th className="px-4 py-2 text-center border-b">
                  Precio Unitario (S/)
                </th>
                <th className="px-4 py-2 text-center border-b">
                  Subtotal (S/)
                </th>
              </tr>
            </thead>
            <tbody>
              {pedido.productos?.map((p, index) => (
                <tr key={index} className="hover:bg-gray-50 border-b">
                  <td className="px-4 py-2">{p.nombre}</td>
                  <td className="px-4 py-2 text-center">{p.cantidad}</td>
                  <td className="px-4 py-2 text-center">
                    {p.precioUnitario.toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-center font-medium">
                    {p.subtotal.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totales */}
      <div className="flex justify-end text-gray-700 mb-6">
        <div className="text-right">
          <p className="text-lg font-semibold mt-1">
            Total: <span className="text-green-700">S/ {pedido.total}</span>
          </p>
        </div>
      </div>

      {/* Botones */}
      <div className="flex justify-end space-x-2">
        <button
          onClick={volver}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium"
        >
          Volver
        </button>
        <button
          onClick={marcarEntregado}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
        >
          Marcar como Entregado
        </button>
        <button
          onClick={cancelarPedido}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium"
        >
          Cancelar Pedido
        </button>
      </div>
    </div>
  );
}
