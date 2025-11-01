  <div className="flex items-center justify-center min-h-screen bg-gray-900 p-4">
      <div
        className={`relative bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 rounded-3xl p-1 w-full max-w-md transform transition-all duration-500 animate-gradient ${
          error ? "animate-shake border-2 border-red-400" : ""
        } ${success ? "scale-105" : ""}`}
      >
        <div className="bg-gray-900 rounded-3xl p-8">
          <h2 className="text-2xl font-bold text-center mb-6 text-white">
            Iniciar Sesión
          </h2>

          {error && (
            <div className="mb-4 p-2 bg-red-100 text-red-700 rounded transition-opacity duration-300">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-2 bg-green-100 text-green-700 rounded transition-opacity duration-300">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <input
              type="text"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent border-b-2 border-gray-600 placeholder-gray-400 text-white focus:border-purple-400 focus:outline-none transition-colors duration-300 py-2"
            />

            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent border-b-2 border-gray-600 placeholder-gray-400 text-white focus:border-purple-400 focus:outline-none transition-colors duration-300 py-2"
            />

            <button
              type="submit"
              className={`p-3 rounded-lg bg-purple-500 text-white font-bold hover:bg-purple-600 transition-all duration-300 ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
              disabled={loading}
            >
              {loading ? "Cargando..." : "Iniciar Sesión"}
            </button>
          </form>

          <p className="text-sm text-gray-400 mt-4 text-center">
            No tienes una cuenta{" "}
            <Link
              to="/"
              className="font-semibold text-blue-400 hover:text-blue-600"
            >
              Crea aquí
            </Link>
          </p>
        </div>
      </div>

      {/* Animación de degradado */}
      <style>
        {`
          @keyframes gradient {
              0% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
              100% { background-position: 0% 50%; }
            }
            .animate-gradient {
              background-size: 300% 300%;
              animation: gradient 6s ease infinite;
            }
            @keyframes shake {
              0% { transform: translateX(0); }
              25% { transform: translateX(-5px); }
              50% { transform: translateX(5px); }
              75% { transform: translateX(-5px); }
              100% { transform: translateX(0); }
            }
            .animate-shake {
              animation: shake 0.5s;
          }
        `}
      </style>
    </div>

<div className="flex items-center justify-center min-h-screen bg-gray-900 p-4">
      <div
        className={`relative bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-3xl p-1 w-full max-w-md transform transition-all duration-500 animate-gradient ${
          error ? "animate-shake border-2 border-red-400" : ""
        } ${success ? "scale-105" : ""}`}
      >
        <div className="bg-gray-900 rounded-3xl p-8">
          <h2 className="text-2xl font-bold text-center mb-6 text-white">
            Regístrate
          </h2>

          {error && (
            <div className="mb-4 p-2 bg-red-100 text-red-700 rounded transition-opacity duration-300">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-2 bg-green-100 text-green-700 rounded transition-opacity duration-300">
              Registro exitoso 🎉
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <input
              type="text"
              placeholder="Usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-transparent border-b-2 border-gray-600 placeholder-gray-400 text-white focus:border-pink-400 focus:outline-none transition-colors duration-300 py-2"
            />

            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent border-b-2 border-gray-600 placeholder-gray-400 text-white focus:border-pink-400 focus:outline-none transition-colors duration-300 py-2"
            />

            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent border-b-2 border-gray-600 placeholder-gray-400 text-white focus:border-pink-400 focus:outline-none transition-colors duration-300 py-2"
            />

            <button
              type="submit"
              className={`p-3 rounded-lg bg-pink-500 text-white font-bold hover:bg-pink-600 transition-all duration-300 ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
              disabled={loading}
            >
              {loading ? "Cargando..." : "Registrarse"}
            </button>
          </form>
        </div>
      </div>

      {/* Animaciones CSS */}
      <style>{`
    @keyframes gradient {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
    .animate-gradient {
      background-size: 300% 300%;
      animation: gradient 6s ease infinite;
    }

    @keyframes shake {
      0% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      50% { transform: translateX(5px); }
      75% { transform: translateX(-5px); }
      100% { transform: translateX(0); }
    }
    .animate-shake {
      animation: shake 0.5s;
    }

`}</style>

</div>

import React, { useState } from "react";
import {
createBrowserRouter,
Navigate,
RouterProvider,
} from "react-router-dom";

import AdminLayout from "./components/AdminLayout.js";
import Dashboard from "./components/Dashboard.js";
import Users from "./components/Usuarios.js";
import Products from "./components/Productos.js";
import Orders from "./components/Pedidos.js";
import Promotions from "./components/Promociones.js";

import NuevaPromocion from "./components/NuevaPromocion.js";
import NuevoUsuario from "./components/NuevoUsuario.js";
import NuevoProducto from "./components/NuevoProducto.js";
import EditarProducto from "./components/EditarProducto.js";
import PedidoNuevo from "./components/PedidoNuevo.js";
import PedidoDetalle from "./components/PedidoDetalle.js";

import Login from "./components/Login.js";
import Register from "./components/Register.js";
import Catalogo from "./components/catalogo.js";

import EditarUsuario from "./components/EditarUsuario.js";
import EditarPromocion from "./components/EditarPromocion.js";

// const [isLoggedIn, setIsLoggedIn] = useState(false);

// const ProtectedRoute = ({ children }) => {
// if (!isLoggedIn) return <Navigate to="/" replace />;
// return children;
// };

const router = createBrowserRouter([
// Rutas públicas
// { path: "/", element: <Register /> },
// { path: "login", element: <Login setIsLoggedIn={setIsLoggedIn} /> },

{ path: "/", element: <Register /> },
{ path: "login", element: <Login /> },

// Panel de administración
{
path: "/admin",
// element: (
// <ProtectedRoute>
// <Dashboard />
// </ProtectedRoute>
// ),
element: <Dashboard />,

    children: [
      { index: true, element: <Dashboard /> },
      { path: "usuarios", element: <Users /> },
      { path: "usuarios/nuevo", element: <NuevoUsuario /> },
      { path: "productos", element: <Products /> },
      { path: "productos/nuevo", element: <NuevoProducto /> },
      { path: "productos/editar/:id", element: <EditarProducto /> },
      { path: "pedidos", element: <Orders /> },
      { path: "pedidos/nuevo", element: <PedidoNuevo /> },
      { path: "pedidos/detalle/:id", element: <PedidoDetalle /> },
      { path: "promociones", element: <Promotions /> },
      { path: "promociones/nueva", element: <NuevaPromocion /> },
    ],

},

{
path: "/catalogo",
element: <Catalogo />,
},

{ path: "usuarios/editar/:id", element: <EditarUsuario /> },
{ path: "promociones/editar/:id", element: <EditarPromocion /> },
]);

export default router;
// findByIdAndDelete() o findOneAndDelete()

// | Método | Qué hace | Ejemplo |
// | ------------------------------ | -------------------------------------------------------------------- | ----------------------------------------------------- |
// | **`findByIdAndDelete(id)`** | Busca un documento por su `_id` y lo elimina. | `await Pedido.findByIdAndDelete(id)` |
// | **`findOneAndDelete(filtro)`** | Busca el primer documento que cumpla el filtro y lo elimina. | `await Pedido.findOneAndDelete({ usuario: "Josue" })` |
// | **`deleteOne(filtro)`** | Elimina **solo un** documento que cumpla el filtro (sin devolverlo). | `await Pedido.deleteOne({ estado: "cancelado" })` |
// | **`deleteMany(filtro)`** | Elimina **todos** los documentos que cumplan el filtro. | `await Pedido.deleteMany({ estado: "pendiente" })` |

import Promocion from "../model/Promociones.js";

export const editarPromocion = async (req, res) => {
const { id } = req.params;
const datos = req.body;

try {
const promo1 = await Promocion.findByIdAndUpdate(id, datos, { new: true });
if (!promo1) {
return res.status(404).json({
ok: false,
msg: "Promoción no encontrada ",
});
}

    const promo2 = await Promocion.findById(id);
    if (promo2) {
      promo2.set(datos);
      await promo2.save();
    }

    const promo3 = await Promocion.findOne({ codigo: datos.codigo });
    if (promo3) {
      promo3.set(datos);
      await promo3.save();
    }

    await Promocion.updateOne({ _id: id }, datos);

    res.json({
      ok: true,
      msg: "Promoción editada correctamente usando todos los métodos",
      promo1: promo1,
    });

{productos.map((producto) => (

<tr
                key={producto.id}
                className="hover:bg-gray-50 transition-colors border-b"
              >
<td className="px-4 py-2 text-gray-700">{producto.id}</td>
<td className="px-4 py-2 text-gray-700 font-medium">
{producto.nombre}
</td>
<td className="px-4 py-2 text-gray-700">
{producto.categoria}
</td>
<td className="px-4 py-2 text-gray-700">
S/ {producto.precio.toFixed(2)}
</td>
<td className="px-4 py-2 text-gray-700">{producto.stock}</td>
<td className="px-4 py-2 flex justify-center space-x-2">

<button
onClick={() => eliminarProducto(producto.id)}
className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium" >
Eliminar
</button>

</td>
</tr>
))}
} catch (err) {
console.error(err);
res.status(500).json({ ok: false, msg: err.message });
}
};

<!-- math -->

// Metodos:
// Explicacion:

// axios.delete
// filter
// console.error
// Swal.fire
// axios.get
// useParams,
// useNavigate
// console.warn
// trimStart
// trimEnd
// toLowerCase
// some
// endsWith

// createObjectURL
// Object.values
// some
// search

// isWellFormed
// toLowerCase
// includes
// Object.entries
// forEach
// axios.put

// charAt
// toUpperCase
// padEnd
// length

// \*/

// // src/pages/EditarProducto.jsx
// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import axios from "axios";
// import Swal from "sweetalert2";

// export default function EditarProducto() {
// const { id } = useParams(); // <-- usar id
// const navigate = useNavigate();

// const [producto, setProducto] = useState({
// nombre: "",
// descripcion: "",
// precio: "",
// stock: "",
// categoria: "",
// imagen: "", // puede ser string (url) o null
// });

// const [preview, setPreview] = useState(null); // para preview de archivo local
// const [archivo, setArchivo] = useState(null); // File

// useEffect(() => {
// const fetchProducto = async () => {
// try {
// const res = await axios.get(
// `http://localhost:3005/api/users/productos/${id}`
// );
// // adapta según lo que devuelva tu backend:
// const prod = res.data.producto || res.data;
// // normalizar tipos
// setProducto({
// nombre: prod.nombre || "",
// descripcion: prod.descripcion || "",
// precio: prod.precio ?? "",
// stock: prod.stock ?? "",
// categoria: prod.categoria || "",
// imagen: prod.imagen || "",
// \_id: prod.\_id || id,
// });
// // si la imagen es una URL pública
// if (prod.imagen) {
// setPreview(
// prod.imagen.startsWith("http")
// ? prod.imagen
// : `http://localhost:3005/${prod.imagen}`
// );
// } else {
// setPreview(null);
// }
// } catch (err) {
// console.error("Error cargando producto:", err);
// Swal.fire("Error", "No se pudo cargar el producto", "error");
// }
// };
// if (id) fetchProducto();
// }, [id]);

// const handleChange = (e) => {
// const { name, value } = e.target;
// setProducto((prev) => ({ ...prev, [name]: value }));
// };

// const handleImagen = (e) => {
// const file = e.target.files?.[0];
// if (!file) return;

// const nombre = file.name.toLowerCase();
// if (
// ![".jpg", ".jpeg", ".png", ".webp"].some((ext) => nombre.endsWith(ext))
// ) {
// Swal.fire("Error", "Formato de imagen no permitido", "error");
// return;
// }
// if (file.size > 5 _ 1024 _ 1024) {
// Swal.fire("Error", "La imagen no debe superar los 5 MB", "error");
// return;
// }

// setArchivo(file);
// setPreview(URL.createObjectURL(file));
// };

// const validar = () => {
// // comprobar campos requeridos
// if (
// !producto.nombre.trim() ||
// !producto.descripcion.trim() ||
// producto.precio === "" ||
// producto.stock === "" ||
// !producto.categoria
// ) {
// Swal.fire(
// "Campos vacíos",
// "Todos los campos son obligatorios",
// "warning"
// );
// return false;
// }

// // precio y stock válidos
// const precioNum = Number(producto.precio);
// const stockNum = Number(producto.stock);
// if (Number.isNaN(precioNum) || precioNum < 0) {
// Swal.fire("Error", "Precio inválido", "error");
// return false;
// }
// if (!Number.isInteger(stockNum) || stockNum < 0) {
// Swal.fire("Error", "Stock inválido", "error");
// return false;
// }

// // validar string peligrosos simples
// if (
// /<\/?script>/i.test(producto.descripcion) ||
// /<|>/.test(producto.nombre)
// ) {
// Swal.fire("Error", "Campos contienen caracteres no permitidos", "error");
// return false;
// }

// // categoría válida
// if (
// !["ropa", "calzado", "accesorios", "otros"].includes(producto.categoria)
// ) {
// Swal.fire("Error", "Selecciona una categoría válida", "error");
// return false;
// }

// return true;
// };

// const handleSubmit = async (e) => {
// e.preventDefault();
// if (!validar()) return;

// try {
// const formData = new FormData();
// // enviar solo lo necesario y convertir números
// formData.append("nombre", producto.nombre.trim());
// formData.append("descripcion", producto.descripcion.trim());
// formData.append("precio", Number(producto.precio));
// formData.append("stock", Number(producto.stock));
// formData.append("categoria", producto.categoria);

// if (archivo) formData.append("imagen", archivo);

// const res = await axios.put(
// `http://localhost:3005/api/users/productos/${id}`,
// formData,
// { headers: { "Content-Type": "multipart/form-data" } }
// );

// Swal.fire("Éxito", "Producto actualizado correctamente", "success");
// navigate(-1);
// } catch (err) {
// console.error("Error actualizando producto:", err);
// Swal.fire(
// "Error",
// err.response?.data?.message || "No se pudo actualizar",
// "error"
// );
// }
// };

// return (
// <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
// <div className="mb-6">
// <h1 className="text-2xl font-semibold">Editar Producto</h1>
// <p className="text-gray-600">
// Modifica la información del producto seleccionado.
// </p>
// </div>

// <form className="space-y-5" onSubmit={handleSubmit}>
// {/_ Nombre _/}
// <div>
// <label className="block text-sm font-medium text-gray-700 mb-1">
// Nombre del producto
// </label>
// <input
// type="text"
// name="nombre"
// value={producto.nombre}
// onChange={handleChange}
// className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
// />
// <p className="text-xs text-gray-500 mt-1">
// Empieza con:{" "}
// <b>{(producto.nombre || "").charAt(0).toUpperCase() || "-"}</b> |
// Longitud: {(producto.nombre || "").length}
// </p>
// </div>

// {/_ Descripción _/}
// <div>
// <label className="block text-sm font-medium text-gray-700 mb-1">
// Descripción
// </label>
// <textarea
// name="descripcion"
// rows={3}
// value={producto.descripcion}
// onChange={handleChange}
// className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
// ></textarea>
// </div>

// {/_ Precio y stock _/}
// <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
// <div>
// <label className="block text-sm font-medium text-gray-700 mb-1">
// Precio (S/)
// </label>
// <input
// type="number"
// name="precio"
// min="0"
// step="0.01"
// value={producto.precio}
// onChange={handleChange}
// className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
// />
// </div>
// <div>
// <label className="block text-sm font-medium text-gray-700 mb-1">
// Stock disponible
// </label>
// <input
// type="number"
// name="stock"
// min="0"
// value={producto.stock}
// onChange={handleChange}
// className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
// />
// </div>
// </div>

// {/_ Categoría _/}
// <div>
// <label className="block text-sm font-medium text-gray-700 mb-1">
// Categoría
// </label>
// <select
// name="categoria"
// value={producto.categoria}
// onChange={handleChange}
// className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
// >
// <option value="">Selecciona una categoría</option>
// <option value="ropa">Ropa</option>
// <option value="calzado">Calzado</option>
// <option value="accesorios">Accesorios</option>
// <option value="otros">Otros</option>
// </select>
// </div>

// {/_ Imagen _/}
// <div>
// <label className="block text-sm font-medium text-gray-700 mb-1">
// Imagen del producto
// </label>
// <input
// type="file"
// accept="image/\*"
// onChange={handleImagen}
// className="w-full text-sm text-gray-700 border border-gray-300 rounded-lg cursor-pointer"
// />
// {preview && (
// <div className="mt-3">
// <p className="text-sm text-gray-600">Vista previa:</p>
// <img
// src={preview}
// alt="Vista previa"
// className="mt-2 w-40 h-40 object-cover rounded-lg border"
// />
// </div>
// )}
// </div>

// {/_ Botones _/}
// <div className="flex justify-end space-x-3 pt-4">
// <button
// type="button"
// onClick={() => navigate(-1)}
// className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
// >
// Cancelar
// </button>
// <button
// type="submit"
// className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg"
// >
// Actualizar producto
// </button>
// </div>
// </form>
// </div>
// );
// }

// filter, find, push, findIndex,
// splice
// findIndex, splice, push
