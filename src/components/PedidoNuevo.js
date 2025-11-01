import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "../utils/alerts"; // Tu config personalizada de SweetAlert2

export default function PedidoNuevo() {
  // ✅ Estado del formulario
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState({
    categoria: "",
    producto: "",
    cantidad: 1,
  });

  const [pedido, setPedido] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    direccion: "",
    productos: [],
    observaciones: "",
  });

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const res = await axios.get(
          "http://localhost:3005/api/users/productos"
        );
        console.log("🔍 Productos recibidos:", res.data); // ✅ muestra array real
        setProductos(res.data); // ✅ guarda el array completo
      } catch (error) {
        console.error("Error al cargar productos:", error);
      }
    };

    fetchProductos();
  }, []);

  // ✅ Controlar los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setPedido((prev) => ({
      ...prev,
      [name]: value.trimStart().trimEnd(),
    }));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
  const agregarProducto = () => {
    if (!form.categoria || !form.producto || form.cantidad < 1) {
      Swal.fire({
        icon: "warning",
        title: "Datos incompletos",
        text: "Selecciona una categoría, un producto y una cantidad válida.",
      });
      return;
    }

    const prodSeleccionado = productos.find(
      (p) => p.nombre === form.producto && p.categoria === form.categoria
    );

    if (!prodSeleccionado) {
      Swal.fire({
        icon: "error",
        title: "Producto no encontrado",
        text: "El producto seleccionado no existe.",
      });
      return;
    }

    const nuevoProducto = {
      nombre: prodSeleccionado.nombre,
      descripcion: prodSeleccionado.descripcion,
      categoria: prodSeleccionado.categoria,
      cantidad: Number(form.cantidad),
      precioUnitario: prodSeleccionado.precio || 0,
      subtotal: (prodSeleccionado.precio || 0) * Number(form.cantidad),
    };

    setPedido((prev) => ({
      ...prev,
      productos: [...prev.productos, nuevoProducto],
    }));

    // limpiar mini formulario
    setForm({ categoria: "", producto: "", cantidad: 1 });
  };

  const eliminarProducto = (index) => {
    setPedido((prev) => ({
      ...prev,
      productos: prev.productos.filter((_, i) => i !== index),
    }));
  };

  // ✅ Validar campos antes de enviar
  const validarPedido = () => {
    const valores = Object.values(pedido).map((v) =>
      typeof v === "string" ? v.toLowerCase() : v
    );

    if (valores.every((v) => v === "")) {
      Swal.fire({
        icon: "warning",
        title: "Formulario vacío",
        text: "Por favor, completa los datos del pedido.",
      });
      return false;
    }

    if (pedido.nombre === "") {
      Swal.fire({
        icon: "warning",
        title: "Falta el nombre",
        text: "El campo 'Nombre completo' es obligatorio.",
      });
      return false;
    }

    if (pedido.correo === "") {
      Swal.fire({
        icon: "warning",
        title: "Correo faltante",
        text: "Debes ingresar un correo electrónico.",
      });
      return false;
    }

    if (!pedido.correo.includes("@")) {
      Swal.fire({
        icon: "warning",
        title: "Correo inválido",
        text: "El formato del correo no es válido.",
      });
      return false;
    }

    if (pedido.telefono === "") {
      Swal.fire({
        icon: "warning",
        title: "Teléfono requerido",
        text: "Por favor, ingresa un número de teléfono.",
      });
      return false;
    }

    if (pedido.direccion === "") {
      Swal.fire({
        icon: "warning",
        title: "Dirección requerida",
        text: "Debes ingresar una dirección de entrega.",
      });
      return false;
    }

    return true;
  };

  const productosFiltrados = form.categoria
    ? productos.filter((p) => p.categoria === form.categoria)
    : productos;

  // ✅ Enviar formulario
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validarPedido()) return;

    try {
      const pedidoConProducto = {
        ...pedido,
        productos: pedido.productos, // usa los que el usuario agregó dinámicamente
      };
      if (pedido.productos.length === 0) {
        Swal.fire({
          icon: "warning",
          title: "Sin productos",
          text: "Agrega al menos un producto antes de guardar el pedido.",
        });
        return;
      }

      // 🚀 Enviar datos al backend
      await axios.post(
        "http://localhost:3005/api/users/pedidos/nuevo",
        pedidoConProducto
      );

      Swal.fire({
        icon: "success",
        title: "Pedido registrado",
        text:
          pedidoConProducto.data?.msg || "El pedido se guardó correctamente.",
        timer: 2000,
        showConfirmButton: false,
      });

      // Limpiar formulario
      setPedido({
        nombre: "",
        correo: "",
        telefono: "",
        direccion: "",
        productos: [],
        observaciones: "",
      });
    } catch (err) {
      console.error("Error al registrar pedido:", err);
      Swal.fire({
        icon: "error",
        title: "Error al registrar",
        text:
          err.response?.data?.msg ||
          "Ocurrió un problema al registrar el pedido.",
      });
    }
  };

  // ✅ Render
  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-sm border"
    >
      <h1 className="text-2xl font-semibold mb-6">Registrar Nuevo Pedido</h1>

      {/* Datos del cliente */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Datos del Cliente</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="nombre"
            value={pedido.nombre}
            onChange={handleChange}
            placeholder="Nombre completo"
            className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            name="correo"
            value={pedido.correo}
            onChange={handleChange}
            placeholder="Correo electrónico"
            className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="tel"
            name="telefono"
            value={pedido.telefono}
            onChange={handleChange}
            placeholder="Teléfono"
            className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            name="direccion"
            value={pedido.direccion}
            onChange={handleChange}
            placeholder="Dirección de entrega"
            className="border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Productos */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Productos</h2>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            {/* Selección de categoría */}
            <select
              name="categoria"
              value={form.categoria}
              onChange={handleFormChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Selecciona una categoría</option>
              {[...new Set(productos.map((p) => p.categoria))].map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Selección de producto */}
            <select
              name="producto"
              value={form.producto}
              onChange={handleFormChange}
              className="border rounded-lg p-2 flex-1"
            >
              <option value="">Seleccionar producto...</option>
              {productosFiltrados
                .filter((p) => p.categoria === form.categoria)
                .map((prod) => (
                  <option key={prod._id} value={prod.nombre}>
                    {prod.descripcion} ({prod.nombre})
                  </option>
                ))}
            </select>

            <input
              type="number"
              name="cantidad"
              min="1"
              value={form.cantidad}
              onChange={handleFormChange}
              placeholder="Cant."
              className="w-20 border rounded-lg p-2 text-center"
            />

            <button
              type="button"
              onClick={agregarProducto}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
            >
              + Agregar
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pedido.productos.map((item, index) => (
          <div
            key={index}
            className="bg-white border rounded-2xl shadow-md p-4 flex flex-col justify-between"
          >
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                {item.nombre}
              </h3>
              <p className="text-sm text-gray-500 mb-1">
                Categoría: <span className="font-medium">{item.categoria}</span>
              </p>
              <p className="text-sm text-gray-500">
                Cantidad: <span className="font-medium">{item.cantidad}</span>
              </p>
              <p className="text-sm text-gray-700 mt-2">
                <strong>Subtotal:</strong> S/ {item.subtotal.toFixed(2)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => eliminarProducto(index)}
              className="mt-4 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-all"
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>

      {/* Observaciones */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Observaciones</h2>
        <textarea
          name="observaciones"
          value={pedido.observaciones}
          onChange={handleChange}
          rows="3"
          placeholder="Ejemplo: sin cebolla, extra picante..."
          className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        ></textarea>
      </div>

      {/* Botones */}
      <div className="flex justify-end space-x-2">
        <button
          type="button"
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium"
          onClick={() =>
            Swal.fire({
              title: "¿Cancelar pedido?",
              text: "Los datos ingresados se perderán.",
              icon: "warning",
              showCancelButton: true,
              confirmButtonText: "Sí, cancelar",
              cancelButtonText: "No, volver",
            }).then((r) => r.isConfirmed && window.history.back())
          }
        >
          Cancelar
        </button>

        <button
          type="submit"
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
        >
          Guardar Pedido
        </button>
      </div>
    </form>
  );
}

// mongo insertMany
