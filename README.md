  <div className="flex items-center justify-center min-h-screen bg-gray-900 p-4">
      <div
      const handleAddReview = async () => {
    if (!requireLogin("agregar reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // TEMPORAL ID
    const tempReviewId = `temp_review_${Date.now()}`;

    // Crear reseña temporal
    const tempReview = {
      id: tempReviewId,
      userId: userId,
      userName: userInfo?.username || "Tú",
      rating: userRating,
      text: reviewText,
      isTemp: true,
      date: new Date().toISOString().split("T")[0],
      likes: 0,
      likedBy: [],
    };

    // Actualizar estado local inmediatamente
    setProductReviews((prev) => ({
      ...prev,
      [productId]: [tempReview, ...(prev[productId] || [])],
    }));

    setUserRating(0);
    setReviewText("");

    // Emitir evento de reseña temporal
    if (socket) {
      socket.emit("create-review", {
        productId,
        reviewData: tempReview,
        tempReviewId,
      });
    }

    // Si es producto estático, detener aquí
    if (selectedProduct.esEstatico) {
      toast.success("¡Reseña agregada! (Modo demo)");
      return;
    }

    // Para productos dinámicos, enviar al servidor
    try {
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews`,
        {
          rating: userRating,
          text: reviewText,
          userId: userId,
        }
      );

      // Reemplazar temporal con real
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) =>
          review.id === tempReviewId ? response.data.review : review
        ),
      }));

      toast.success("¡Reseña agregada exitosamente!");
    } catch (error) {
      console.error("Error:", error);
      // Remover temporal si hay error
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (review) => review.id !== tempReviewId
        ),
      }));
      toast.error("Error al agregar reseña");
    }

};
const handleAddComment = async () => {
if (!userComment.trim() || !selectedProduct) {
toast.warning("Escribe un comentario");
return;
}

    if (!requireLogin("comentar")) return;

    // 🔥 Asegurar que userId sea un ObjectId válido
    if (!isValidObjectId(userId)) {
      console.error("❌ userId no es un ObjectId válido:", userId);
      toast.error("Error: ID de usuario inválido");
      return;
    }

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    const tempCommentId = `temp_${Date.now()}`;

    // Para productos estáticos (jabones)
    if (selectedProduct.esEstatico) {
      const tempComment = {
        id: tempCommentId,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        date: new Date().toISOString().split("T")[0],
        text: userComment,
        likes: 0,
        likedBy: [],
        isLiked: false,
      };

      setProductComments((prev) => ({
        ...prev,
        [productId]: [tempComment, ...(prev[productId] || [])],
      }));

      setUserComment("");
      toast.success("Comentario agregado (modo demo)");
      return;
    }

    // Para productos dinámicos
    try {
      // 🔥 1. Crear comentario temporal para feedback inmediato
      const tempComment = {
        id: tempCommentId,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        date: new Date().toISOString().split("T")[0],
        text: userComment,
        likes: 0,
        likedBy: [],
        isLiked: false,
        replies: [],
        isTemp: true, // Marcar como temporal
      };

      // 🔥 2. Actualizar estado local inmediatamente
      setProductComments((prev) => ({
        ...prev,
        [productId]: [tempComment, ...(prev[productId] || [])],
      }));

      setUserComment("");

      // 🔥 3. Enviar a la API
      const commentData = {
        text: userComment,
        user: userId,
      };

      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/comments`,
        commentData
      );

      console.log("✅ Comentario creado en API:", response.data.comment?.id);

      const savedComment = normalizeCommentId(response.data.comment);
      // 🔥 4. Reemplazar comentario temporal con el real
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((c) =>
          c.id === tempCommentId ? savedComment : c
        ),
      }));

      toast.success("Comentario publicado");
    } catch (error) {
      console.error("❌ Error al agregar comentario:", error);

      // 🔥 5. Si hay error, remover el comentario temporal
      setProductComments((prev) => ({
        ...prev,
        [productId]: (prev[productId] || []).filter(
          (c) => c.id !== tempCommentId
        ),
      }));

      toast.error("Error al publicar el comentario");
    }

};
// Función para agregar comentario
className={`relative bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 rounded-3xl p-1 w-full max-w-md transform transition-all duration-500 animate-gradient ${
          error ? "animate-shake border-2 border-red-400" : ""
        } ${success ? "scale-105" : ""}`} >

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
socket.on("send-msg", async (payload, callback) => {
try {
const { from, messageText } = payload;

      // Buscar administrador dinámicamente
      const admin = await Usuario.findOne({ rol: "Administrador" });
      if (!admin) throw new Error("No hay administrador registrado");

      const adminId = admin._id;

      // Buscar chat existente entre usuario y admin
      let chat = await Chat.findOne({
        participantes: { $all: [from, adminId] },
      });

      // Crear chat si no existe
      if (!chat) {
        chat = await Chat.create({
          participantes: [from, adminId],
        });
      }

      // Crear mensaje
      const nuevo = await Mensaje.create({
        texto: messageText,
        remitente: from,
        destinatario: adminId,
        chat: chat._id,
        estado: "pendiente",
      });

      // Actualizar último mensaje
      chat.ultimoMensaje = nuevo._id;
      await chat.save();

      // Chat populado para frontend
      const chatPopulado = await Chat.findById(chat._id)
        .populate("participantes", "nombre rol estado")
        .populate({
          path: "ultimoMensaje",
          select: "texto remitente destinatario createdAt estado",
        });

      // Emitir chat actual al emisor
      socket.emit("chat-actualizado", chatPopulado);

      // Emitir mensaje
      const adminSocketId = global.onlineUsers.get(adminId.toString());
      const userSocketId = global.onlineUsers.get(from.toString());

      if (userSocketId) io.to(userSocketId).emit("msg-receive", nuevo);

      if (adminSocketId) io.to(adminSocketId).emit("msg-receive", nuevo);

      // Marcar como entregado
      await Mensaje.findByIdAndUpdate(nuevo._id, { estado: "entregado" });

      // Notificación de entrega
      if (userSocketId)
        io.to(userSocketId).emit("msg-delivered", { id: nuevo._id });

      if (adminSocketId)
        io.to(adminSocketId).emit("msg-delivered", { id: nuevo._id });
    } catch (err) {
      console.error("Error send-msg:", err);
    }

});

---

socket.on("usuario-msg", async (payload, callback) => {
try {
const { from, messageText } = payload;

      // Buscar administrador dinámicamente
      const admin = await Usuario.findOne({ rol: "Administrador" });
      if (!admin) throw new Error("No hay administrador registrado");

      const adminId = admin._id;

      // Buscar chat existente entre usuario y admin
      let chat = await Chat.findOne({
        participantes: { $all: [from, adminId] },
      });

      // Crear chat si no existe
      if (!chat) {
        chat = await Chat.create({
          participantes: [from, adminId],
        });
      }

      // Crear mensaje
      const nuevo = await Mensaje.create({
        texto: messageText,
        remitente: from,
        destinatario: adminId,
        chat: chat._id,
        estado: "pendiente",
      });

      // Actualizar último mensaje
      chat.ultimoMensaje = nuevo._id;
      await chat.save();

      // Chat populado para frontend
      const chatPopulado = await Chat.findById(chat._id)
        .populate("participantes", "nombre rol estado")
        .populate({
          path: "ultimoMensaje",
          select: "texto remitente destinatario createdAt estado",
        });

      // Emitir chat actual al emisor
      socket.emit("chat-actualizado", chatPopulado);

      // Emitir mensaje
      const adminSocketId = global.onlineUsers.get(adminId.toString());
      const userSocketId = global.onlineUsers.get(from.toString());

      if (userSocketId) io.to(userSocketId).emit("msg-receive", nuevo);

      if (adminSocketId) io.to(adminSocketId).emit("msg-receive", nuevo);

      // Marcar como entregado
      await Mensaje.findByIdAndUpdate(nuevo._id, { estado: "entregado" });

      // Notificación de entrega
      if (userSocketId)
        io.to(userSocketId).emit("msg-delivered", { id: nuevo._id });

      if (adminSocketId)
        io.to(adminSocketId).emit("msg-delivered", { id: nuevo._id });
    } catch (err) {
      console.error("Error send-msg:", err);
    }

});
// --- Mensaje admin → usuario ---
socket.on("admin-msg", async ({ userIdDest, texto }) => {
try {
let chat = await Chat.findOne({
participantes: { $all: [socket.userId, userIdDest] },
});
if (!chat)
chat = await Chat.create({
participantes: [socket.userId, userIdDest],
});

      const nuevo = await Mensaje.create({
        texto,
        remitente: socket.userId,
        destinatario: userIdDest,
        chat: chat._id,
        estado: "pendiente",
      });

      chat.ultimoMensaje = nuevo._id;
      await chat.save();

      const userSocketId = global.onlineUsers.get(userIdDest);
      if (userSocketId) io.to(userSocketId).emit("msg-receive", nuevo);

      socket.emit("msg-receive", nuevo);

      await Mensaje.findByIdAndUpdate(nuevo._id, { estado: "entregado" });
      socket.emit("msg-delivered", { id: nuevo._id });
      if (userSocketId)
        io.to(userSocketId).emit("msg-delivered", { id: nuevo._id });
    } catch (err) {
      console.error("Error admin-msg:", err);
    }

});

const handleAddComment = async () => {
if (!userComment.trim() || !selectedProduct) {
toast.warning("Escribe un comentario");
return;
}

    if (!requireLogin("comentar")) return;

    // 🔥 VALIDAR QUE userId SEA UN ObjectId VÁLIDO
    if (!isValidObjectId(userId)) {
      console.error("❌ userId no es un ObjectId válido:", userId);
      toast.error("Error: ID de usuario inválido");
      return;
    }

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    if (selectedProduct.esEstatico) {
      const tempComment = {
        id: `temp_${Date.now()}`,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        date: new Date().toISOString().split("T")[0],
        text: userComment,
        likes: 0,
        likedBy: [],
        isLiked: false,
      };

      setProductComments((prev) => ({
        ...prev,
        [productId]: [tempComment, ...(prev[productId] || [])],
      }));

      setUserComment("");
      toast.success("Comentario agregado (modo demo)");
      return;
    }

    try {
      const commentData = {
        user: userId,
        text: userComment,
        userName: userInfo?.username || "Usuario",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
      };
      if (socketInstance) {
        socketInstance.emit("new-comment", {
          productId,
          commentData,
        });
      }
      await axios.post(
        `http://localhost:3005/api/products/${productId}/comments`,
        {
          text: userComment,
          user: userId, // <-- CAMBIAR userId POR user
        }
      );
      const tempComment = {
        id: Date.now().toString(), // ID temporal
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        date: new Date().toISOString().split("T")[0],
        text: userComment,
        likes: 0,
        likedBy: [],
        isLiked: false,
      };
      setProductComments((prev) => ({
        ...prev,
        [productId]: [tempComment, ...(prev[productId] || [])],
      }));

      setUserComment("");
      toast.success("Comentario publicado");
    } catch (error) {
      console.error("Error al agregar comentario:", error);
      toast.error("Error al publicar el comentario");
    }

};

const handleEditComment = (commentId) => {
const productId = selectedProduct._id || `static_${selectedProduct.id}`;
const comment = productComments[productId]?.find((c) => c.id === commentId);

    if (comment && comment.userId === userId) {
      // 🔥 VERIFICAR SI ES UN COMENTARIO TEMPORAL/ESTÁTICO
      if (isTempOrStaticId(commentId)) {
        console.log("✏️ Editando comentario temporal/estático:", commentId);
        setEditingCommentId(commentId);
        setEditCommentText(comment.text);
        return;
      }

      // Solo para comentarios reales (ObjectId válido)
      setEditingCommentId(commentId);
      setEditCommentText(comment.text);
    }

};
const handleSaveEdit = async () => {
if (!selectedProduct || !editingCommentId) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    if (isTempOrStaticId(editingCommentId)) {
      console.log(
        "💾 Guardando comentario temporal/estático:",
        editingCommentId
      );

      // Actualizar solo localmente
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) =>
          comment.id === editingCommentId
            ? { ...comment, text: editCommentText }
            : comment
        ),
      }));

      // Si es producto dinámico y tenemos socket, emitir
      if (!selectedProduct.esEstatico && socketInstance) {
        socketInstance.emit("update-comment", {
          productId,
          commentId: editingCommentId,
          text: editCommentText,
          userId,
        });
      }

      setEditingCommentId(null);
      setEditCommentText("");
      toast.success("Comentario actualizado (modo local)");
      return;
    }

    try {
      if (socketInstance) {
        socketInstance.emit("update-comment", {
          productId,
          commentId: editingCommentId,
          text: editCommentText,
          userId: userId,
        });
      }

      // 2️⃣ Actualizar estado local
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) =>
          comment.id === editingCommentId
            ? { ...comment, text: editCommentText }
            : comment
        ),
      }));

      await axios.put(
        `http://localhost:3005/api/products/${productId}/comments/${editingCommentId}`,
        {
          text: editCommentText,
          user: userId, // 🔥 CAMBIAR DE userId A user
        }
      );

      // Socket.io emitirá la actualización
      setEditingCommentId(null);
      setEditCommentText("");
      toast.success("Comentario actualizado");
    } catch (error) {
      console.error("Error al editar comentario:", error);
      toast.error("Error al actualizar el comentario");
    }

};
// window.confirm
// Función para eliminar comentario
// const handleDeleteComment = async (commentId) => {
// if (!selectedProduct) return;

// // 🔥 VERIFICAR SI ES TEMPORAL/ESTÁTICO
// if (isTempOrStaticId(commentId)) {
// console.log("🗑 Eliminando comentario temporal/estático:", commentId);

// // Mostrar confirmación
// const result = await Swal.fire({
// title: "¿Estás seguro?",
// text: "Esta acción no se puede deshacer.",
// icon: "warning",
// showCancelButton: true,
// confirmButtonColor: "#d33",
// cancelButtonColor: "#3085d6",
// confirmButtonText: "Sí, eliminar",
// cancelButtonText: "Cancelar",
// });

// if (!result.isConfirmed) {
// toast.info("Eliminación cancelada", {
// icon: "🔄",
// position: "top-right",
// autoClose: 2000,
// });
// return;
// }

// const productId = selectedProduct._id || `static_${selectedProduct.id}`;

// const isTempComment = isTempOrStaticId(commentId);

// if (isTempComment) {
// console.log("🗑 Eliminando comentario temporal/estático:", commentId);

// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId]?.filter(
// (comment) => comment.id !== commentId
// ),
// }));
// }

// // Si es producto dinámico, emitir socket
// if (!selectedProduct.esEstatico && socketInstance) {
// socketInstance.emit("delete-comment", {
// productId,
// commentId,
// userId,
// });
// }

// toast.success("Comentario eliminado (local)");
// return;
// }

// try {
// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId]?.filter(
// (comment) => comment.id !== commentId
// ),
// }));

// // 🔥 2. Emitir socket
// if (socketInstance) {
// socketInstance.emit("delete-comment", {
// productId,
// commentId,
// userId,
// });
// }

// // 🔥 3. Petición HTTP en segundo plano

// setTimeout(async () => {
// try {
// await axios.delete(
// `http://localhost:3005/api/products/${productId}/comments/${commentId}`,
// {
// data: { user: userId }, // 🔥 CAMBIAR DE userId A user
// }
// );
// } catch (apiError) {
// console.warn("⚠️ Error en API de eliminación:", apiError.message);
// // No hacemos nada - ya actualizamos el estado local
// }
// }, 0);

// // Socket.io emitirá la eliminación
// toast.success("Comentario eliminado");
// } catch (error) {
// if (error.response?.status !== 404) {
// // No revertir si ya no existe
// // Podrías recargar los comentarios aquí
// toast.error("Error al eliminar el comentario");
// }
// }
// };
const handleDeleteComment = async (commentId) => {
if (!selectedProduct) return;

    // 🔥 DEFINE productId AL INICIO (antes de cualquier uso)
    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // 🔥 VERIFICAR SI ES TEMPORAL/ESTÁTICO
    if (isTempOrStaticId(commentId)) {
      console.log("🗑 Eliminando comentario temporal/estático:", commentId);

      // Mostrar confirmación
      const result = await Swal.fire({
        title: "¿Estás seguro?",
        text: "Esta acción no se puede deshacer.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar",
      });

      if (!result.isConfirmed) {
        toast.info("Eliminación cancelada", {
          icon: "🔄",
          position: "top-right",
          autoClose: 2000,
        });
        return;
      }

      // Actualizar estado local para comentarios temporales
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (comment) => comment.id !== commentId
        ),
      }));

      // Si es producto dinámico, emitir socket
      if (!selectedProduct.esEstatico && socketInstance) {
        socketInstance.emit("delete-comment", {
          productId,
          commentId,
          userId,
        });
      }

      toast.success("Comentario eliminado (local)");
      return;
    }

    // Para comentarios reales (ObjectId válido)
    // Mostrar confirmación también para comentarios reales
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) {
      toast.info("Eliminación cancelada", {
        icon: "🔄",
        position: "top-right",
        autoClose: 2000,
      });
      return;
    }

    try {
      // 1️⃣ Actualizar estado local inmediatamente
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (comment) => comment.id !== commentId
        ),
      }));

      // 2️⃣ Emitir socket
      if (socketInstance) {
        socketInstance.emit("delete-comment", {
          productId,
          commentId,
          userId,
        });
      }

      // 3️⃣ Petición HTTP en segundo plano
      setTimeout(async () => {
        try {
          await axios.delete(
            `http://localhost:3005/api/products/${productId}/comments/${commentId}`,
            {
              data: { user: userId }, // 🔥 CAMBIAR DE userId A user
            }
          );
        } catch (apiError) {
          console.warn("⚠️ Error en API de eliminación:", apiError.message);
          // No hacemos nada - ya actualizamos el estado local
        }
      }, 0);

      toast.success("Comentario eliminado");
    } catch (error) {
      console.error("Error al eliminar comentario:", error);

      if (error.response?.status !== 404) {
        // No revertir si ya no existe
        toast.error("Error al eliminar el comentario");
      }
    }

};

// const handleLikeComment = async (commentId) => {
// if (!requireLogin("dar like a comentarios")) return;
// if (!selectedProduct) return;

// const productId = selectedProduct._id || `static_${selectedProduct.id}`;

// try {
// if (socketInstance) {
// socketInstance.emit("like-comment", {
// productId,
// commentId,
// userId,
// });
// }

// // 2️⃣ Actualización local inmediata (para feedback visual)
// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId]?.map((comment) => {
// if (comment.id === commentId) {
// const isCurrentlyLiked =
// comment.likedBy?.includes(userId) || comment.isLiked;
// return {
// ...comment,
// likes: isCurrentlyLiked
// ? Math.max(0, (comment.likes || 0) - 1)
// : (comment.likes || 0) + 1,
// likedBy: isCurrentlyLiked
// ? (comment.likedBy || []).filter((id) => id !== userId)
// : [...(comment.likedBy || []), userId],
// isLiked: !isCurrentlyLiked,
// };
// }
// return comment;
// }),
// }));

// await axios.post(
// `http://localhost:3005/api/products/${productId}/comments/${commentId}/like`,
// { userId }
// );

// // Socket.io actualizará automáticamente
// } catch (error) {
// console.error("Error al dar like al comentario:", error);
// toast.error("Error al dar like");
// }
// };
const handleLikeComment = async (commentId) => {
if (!requireLogin("dar like a comentarios")) return;
if (!selectedProduct) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    const isTempComment = isTempOrStaticId(commentId);

    if (isTempComment) {
      // Manejar like localmente para comentarios temporales/estáticos
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) => {
          if (comment.id === commentId) {
            const isCurrentlyLiked =
              comment.likedBy?.includes(userId) || comment.isLiked;
            return {
              ...comment,
              likes: isCurrentlyLiked
                ? Math.max(0, (comment.likes || 0) - 1)
                : (comment.likes || 0) + 1,
              likedBy: isCurrentlyLiked
                ? (comment.likedBy || []).filter((id) => id !== userId)
                : [...(comment.likedBy || []), userId],
              isLiked: !isCurrentlyLiked,
            };
          }
          return comment;
        }),
      }));
      toast.info("Like procesado (modo local)");
      return;
    }

    try {
      // 🔥 1. Actualización LOCAL INMEDIATA (para feedback visual)
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) => {
          if (comment.id === commentId) {
            const isCurrentlyLiked =
              comment.likedBy?.includes(userId) || comment.isLiked;
            return {
              ...comment,
              likes: isCurrentlyLiked
                ? Math.max(0, (comment.likes || 0) - 1)
                : (comment.likes || 0) + 1,
              likedBy: isCurrentlyLiked
                ? (comment.likedBy || []).filter((id) => id !== userId)
                : [...(comment.likedBy || []), userId],
              isLiked: !isCurrentlyLiked,
            };
          }
          return comment;
        }),
      }));

      // 🔥 2. Emitir evento Socket.IO (pero no esperar respuesta)
      if (socketInstance) {
        socketInstance.emit("like-comment", {
          productId,
          commentId,
          userId,
        });
      }

      // 🔥 3. Petición HTTP DE FONDO (no bloquear UI)
      setTimeout(async () => {
        try {
          await axios.post(
            `http://localhost:3005/api/products/${productId}/comments/${commentId}/like`,
            { userId },
            {
              timeout: 5000, // Timeout de 5 segundos
              headers: {
                "X-Request-Id": `like-${Date.now()}-${userId.slice(-6)}`,
              },
            }
          );
        } catch (apiError) {
          console.warn(
            "⚠️ Error en API de like (se ignora porque ya tenemos feedback visual):",
            apiError.message
          );
          // No hacemos nada - el usuario ya vio el cambio visual
        }
      }, 0);
    } catch (error) {
      console.error("Error en handleLikeComment:", error);
      // No mostrar error al usuario - mantener estado visual
    }

};
router.post("/:productId/comments", async (req, res) => {const handleAddReview = async () => {
if (!requireLogin("agregar reseñas")) return;
if (userRating === 0 && !selectedProduct) {
toast.warning("Por favor selecciona una calificación");
return;
}

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // Si el producto es estático (jabón)
    if (selectedProduct.esEstatico) {
      const newReview = {
        id: reviews.length + 1,
        userId: "currentUser",
        userName: "Tú",
        userAvatar: "https://i.pravatar.cc/150?img=7",
        rating: userRating,
        date: new Date().toISOString().split("T")[0],
        text: reviewText || "Sin comentario",
        likes: 0,
        isLiked: false,
      };

      const productId = selectedProduct._id || `static_${selectedProduct.id}`;
      setProductReviews((prev) => ({
        ...prev,
        [productId]: [newReview, ...(prev[productId] || [])],
      }));

      setUserRating(0);
      setReviewText("");
      toast.success("¡Reseña agregada! (Modo demo)");
      return;
    }

    // Para productos dinámicos (de MongoDB)

    if (!userId) {
      toast.warning("Debes iniciar sesión para agregar reseñas");
      return;
    }

    try {
      const tempReviewId = `temp_review_${Date.now()}`;
      const tempReview = {
        id: tempReviewId,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        rating: userRating,
        date: new Date().toISOString().split("T")[0],
        text: reviewText || "Sin comentario",
        likes: 0,
        likedBy: [],
        isLiked: false,
        isTemp: true,
      };
      // Actualizar estado local inmediatamente
      setProductReviews((prev) => ({
        ...prev,
        [productId]: [tempReview, ...(prev[productId] || [])],
      }));

      setUserRating(0);
      setReviewText("");
      // Emitir evento Socket.IO para sincronización
      if (socketInstance) {
        socketInstance.emit("add-review", {
          productId,
          reviewData: {
            rating: userRating,
            text: reviewText,
            userId: userId,
          },
        });
      }
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews`,
        {
          rating: userRating,
          text: reviewText || "",
          userId: userId,
        }
      );
      if (response.data.review) {
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.map((review) =>
            review.id === tempReviewId ? response.data.review : review
          ),
        }));
      }

      console.log("✅ Respuesta del servidor:", response.data);

      setUserRating(0);
      setReviewText("");
      toast.success("¡Reseña agregada! Gracias por tu opinión.");
    } catch (error) {
      console.error("❌ Error detallado al agregar reseña:", error);
      console.error("Response data:", error.response?.data);
      console.error("Response status:", error.response?.status);

      let errorMessage = "Error al agregar la reseña";

      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      toast.error(errorMessage);
    }

};
const handleEditReview = async (reviewId, newText) => {
if (!selectedProduct || !requireLogin("editar reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    console.log("✏️ Editando reseña:", {
      reviewId,
      productId,
      userId,
      newText,
    });

    try {
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) =>
          review._id === reviewId || review.id === reviewId
            ? { ...review, text: newText }
            : review
        ),
      }));

      if (socketInstance) {
        socketInstance.emit("edit-review", {
          productId,
          reviewId,
          text: newText,
          userId,
        });
      }

      await axios.put(
        `http://localhost:3005/api/products/${productId}/reviews/${reviewId}`,
        {
          text: newText,
          userId: userId, // ← Enviar userId
        }
      );

      setEditingReviewId(null);
      setEditReviewText("");
      toast.success("Reseña actualizada exitosamente");
    } catch (error) {
      console.error("❌ Error al editar reseña:", error);
      console.error("Response:", error.response?.data);

      let errorMessage = "Error al editar la reseña";
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      toast.error(errorMessage);
    }

};const handleDeleteReview = async (reviewId) => {
if (!selectedProduct) return;

    // Mostrar confirmación con SweetAlert2
    const result = await Swal.fire({
      title:
        '<span class="text-xl font-bold text-gray-800">¿Eliminar reseña?</span>',
      html: `
      <div class="text-left">
        <p class="mb-2 text-gray-600">Esta acción eliminará tu reseña permanentemente.</p>
        <div class="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
          <p class="text-sm text-yellow-800 flex items-center gap-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
            </svg>
            Esta acción no se puede deshacer
          </p>
        </div>
      </div>
    `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      reverseButtons: true,
      backdrop: `
      rgba(0, 0, 0, 0.4)
      url("/images/confetti.gif")
      left top
      no-repeat
    `,
      background: "#ffffff",
      customClass: {
        container: "z-[10000]",
        popup: "rounded-2xl shadow-2xl border border-gray-200",
        title: "text-gray-800",
        confirmButton: `
        px-6 py-2.5
        rounded-xl
        font-semibold
        transition-all duration-300
        hover:bg-red-700
        hover:scale-105
        active:scale-95
        shadow-lg hover:shadow-xl
      `,
        cancelButton: `
        px-6 py-2.5
        rounded-xl
        font-semibold
        transition-all duration-300
        hover:bg-gray-600
        hover:scale-105
        active:scale-95
        shadow-lg hover:shadow-xl
      `,
      },
      showClass: {
        popup: `
        animate__animated
        animate__fadeInDown
        animate__faster
      `,
      },
      hideClass: {
        popup: `
        animate__animated
        animate__fadeOutUp
        animate__faster
      `,
      },
    });

    if (!result.isConfirmed) {
      // Animación de cancelación
      toast.info("❌ Eliminación cancelada", {
        position: "top-right",
        autoClose: 1500,
        icon: "⚡",
      });
      return;
    }

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    try {
      // Mostrar toast de carga con Framer Motion
      const loadingId = toast.loading(
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full"
          />
          <span>Eliminando reseña...</span>
        </div>,
        {
          position: "top-center",
          autoClose: false,
          closeButton: false,
        }
      );
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (review) => review._id !== reviewId && review.id !== reviewId
        ),
      }));

      if (socketInstance) {
        socketInstance.emit("delete-review", {
          productId,
          reviewId,
          userId,
        });
      }

      const response = await axios.delete(
        `http://localhost:3005/api/products/${productId}/reviews/${reviewId}`,
        {
          data: { userId: userId },
        }
      );

      // Cerrar toast de carga
      toast.dismiss(loadingId);

      if (response.data.success) {
        // Mostrar éxito con animación
        toast.success(
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-2"
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0],
              }}
              transition={{ duration: 0.5 }}
            >
              ✅
            </motion.div>
            <span>Reseña eliminada exitosamente</span>
          </motion.div>,
          {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            theme: "colored",
          }
        );

        // Animar la eliminación del elemento
        const reviewElement = document.querySelector(
          `[data-review-id="${reviewId}"]`
        );
        if (reviewElement) {
          reviewElement.style.transition =
            "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)";
          reviewElement.style.opacity = "0";
          reviewElement.style.transform = "translateX(-100%) scale(0.9)";

          // Esperar a que termine la animación antes de actualizar estado
          setTimeout(() => {
            setProductReviews((prev) => ({
              ...prev,
              [productId]: prev[productId].filter(
                (review) => review._id !== reviewId && review.id !== reviewId
              ),
            }));
          }, 400);
        } else {
          // Actualizar estado directamente si no hay elemento
          setProductReviews((prev) => ({
            ...prev,
            [productId]: prev[productId].filter(
              (review) => review._id !== reviewId && review.id !== reviewId
            ),
          }));
        }
      }
    } catch (error) {
      console.error("❌ Error al eliminar reseña:", error);

      // Mostrar error con animación
      toast.error(
        <motion.div
          initial={{ x: 50 }}
          animate={{ x: 0 }}
          className="flex items-center gap-2"
        >
          <span>❌ Error al eliminar la reseña</span>
        </motion.div>,
        {
          position: "top-right",
          autoClose: 3000,
        }
      );
    }

};const handleLikeReview = async (reviewId) => {
if (!selectedProduct || !requireLogin("dar like a reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    if (isTempOrStaticId(reviewId)) {
      console.log("❤️ Like en reseña temporal/estática:", reviewId);

      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) => {
          if (review.id === reviewId || review._id === reviewId) {
            const isCurrentlyLiked =
              review.likedBy?.includes(userId) || review.isLiked;
            return {
              ...review,
              likes: isCurrentlyLiked
                ? Math.max(0, (review.likes || 0) - 1)
                : (review.likes || 0) + 1,
              likedBy: isCurrentlyLiked
                ? (review.likedBy || []).filter((id) => id !== userId)
                : [...(review.likedBy || []), userId],
              isLiked: !isCurrentlyLiked,
            };
          }
          return review;
        }),
      }));

      toast.info("Like procesado (modo local)");
      return;
    }

    console.log("❤️ Intentando dar like a reseña:", {
      reviewId,
      productId,
      userId,
      socketConnected: !!socketInstance,
    });

    try {
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) => {
          if (review.id === reviewId || review._id === reviewId) {
            const isCurrentlyLiked =
              review.likedBy?.includes(userId) || review.isLiked;
            return {
              ...review,
              likes: isCurrentlyLiked
                ? Math.max(0, (review.likes || 0) - 1)
                : (review.likes || 0) + 1,
              likedBy: isCurrentlyLiked
                ? (review.likedBy || []).filter((id) => id !== userId)
                : [...(review.likedBy || []), userId],
              isLiked: !isCurrentlyLiked,
            };
          }
          return review;
        }),
      }));

      // 🔥 2. Emitir evento Socket.IO
      if (socketInstance) {
        socketInstance.emit("like-review", {
          productId,
          reviewId,
          userId,
        });
      }

      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews/${reviewId}/like`,
        { userId: userId },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Respuesta del servidor:", response.data);

      if (response.data.success) {
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.map((review) =>
            review.id === reviewId || review._id === reviewId
              ? {
                  ...review,
                  likes: response.data.likes,
                  isLiked: response.data.isLiked || !review.isLiked,
                }
              : review
          ),
        }));
      }
    } catch (error) {
      console.error("❌ Error al dar like:", error);
      console.error("Detalles:", {
        response: error.response?.data,
        status: error.response?.status,
      });

      // Fallback: actualización local si hay error
      const currentReviews = productReviews[productId] || [];
      const reviewIndex = currentReviews.findIndex(
        (r) => r.id === reviewId || r._id === reviewId
      );

      if (reviewIndex !== -1) {
        const updatedReviews = [...currentReviews];
        const review = updatedReviews[reviewIndex];
        review.likes = review.isLiked ? review.likes - 1 : review.likes + 1;
        review.isLiked = !review.isLiked;

        setProductReviews((prev) => ({socket.on("update-review", async ({ productId, reviewId, text, userId }) => {
    try {
      console.log("✏️ Actualizando reseña:", { productId, reviewId, text });

      const review = await Review.findById(reviewId);

      if (!review) {
        return socket.emit("review-error", {
          reviewId,
          message: "Reseña no encontrada",
        });
      }

      // Verificar autorización
      if (review.user.toString() !== userId) {
        return socket.emit("review-error", {
          reviewId,
          message: "No autorizado",
        });
      }

      // Verificar pertenencia
      if (review.product.toString() !== productId) {
        return socket.emit("review-error", {
          reviewId,
          message: "Reseña no pertenece a este producto",
        });
      }

      // Actualizar
      review.text = text;
      await review.save();

      // Emitir a todos en la sala
      io.to(`product-${productId}`).emit("review-updated", {
        productId,
        reviewId: review._id.toString(),
        text: review.text,
      });

      console.log("✅ Reseña actualizada emitida");
    } catch (error) {
      console.error("❌ Error en update-review:", error);
      socket.emit("review-error", {
        reviewId,
        message: "Error al actualizar reseña",
      });
    }

});

socket.on("delete-review", async ({ productId, reviewId, userId }) => {
try {
console.log("🗑 Eliminando reseña:", { productId, reviewId });

      const review = await Review.findById(reviewId);

      if (!review) {
        return socket.emit("review-error", {
          reviewId,
          message: "Reseña no encontrada",
        });
      }

      // Verificar autorización
      if (review.user.toString() !== userId) {
        return socket.emit("review-error", {
          reviewId,
          message: "No autorizado",
        });
      }

      // Verificar pertenencia
      if (review.product.toString() !== productId) {
        return socket.emit("review-error", {
          reviewId,
          message: "Reseña no pertenece a este producto",
        });
      }

      await Review.findByIdAndDelete(reviewId);

      // Emitir a todos en la sala
      io.to(`product-${productId}`).emit("review-deleted", {
        productId,
        reviewId: review._id.toString(),
      });

      console.log("✅ Reseña eliminada emitida");
    } catch (error) {
      console.error("❌ Error en delete-review:", error);
      socket.emit("review-error", {
        reviewId,
        message: "Error al eliminar reseña",
      });
    }

});
socket.on("like-review", async ({ productId, reviewId, userId }) => {
try {
console.log("❤️ Like en reseña:", { productId, reviewId, userId });

      const review = await Review.findById(reviewId);

      if (!review) {
        return socket.emit("review-error", {
          reviewId,
          message: "Reseña no encontrada",
        });
      }

      // Verificar pertenencia
      if (review.product.toString() !== productId) {
        return socket.emit("review-error", {
          reviewId,
          message: "Reseña no pertenece a este producto",
        });
      }

      // Verificar si ya tiene like
      const isLiked = review.likedBy.some((id) => id.toString() === userId);

      // Operación atómica
      const updateOperation = isLiked
        ? {
            $inc: { likes: -1 },
            $pull: { likedBy: userId },
          }
        : {
            $inc: { likes: 1 },
            $addToSet: { likedBy: userId },
          };

      const result = await Review.findOneAndUpdate(
        { _id: reviewId },
        updateOperation,
        {
          new: true,
          timestamps: false,
          fields: { likes: 1, likedBy: 1 },
        }
      );

      // Emitir a todos en la sala
      io.to(`product-${productId}`).emit("review-liked", {
        productId,
        reviewId,
        likes: result.likes,
        likedBy: result.likedBy,
        action: isLiked ? "unliked" : "liked",
      });

      console.log("✅ Like en reseña procesado");
    } catch (error) {
      console.error("❌ Error en like-review:", error);
      socket.emit("review-error", {
        reviewId,
        message: "Error al procesar like",
      });
    }

});
socket.on(
"update-comment",
async ({ productId, commentId, text, userId }) => {
try {
console.log("✏️ Edición recibida:", { productId, commentId, text });

        const isValidObjectId = mongoose.Types.ObjectId.isValid(commentId);

socket.on("delete-comment", async ({ productId, commentId, userId }) => {
try {
console.log("🗑 Eliminación recibida:", { productId, commentId });

      const isValidObjectId = mongoose.Types.ObjectId.isValid(commentId);

      if (!isValidObjectId) {
        console.log(
          "🗑 Comentario temporal, eliminando solo via socket:",
          commentId
        );

        // Solo emitir evento socket para comentarios temporales
        io.to(`product-${productId}`).emit("comment-deleted", {
          productId,
          commentId,
        });

        console.log(`🗑️ Comentario temporal ${commentId} eliminado via socket`);
        return;
      }

      const comment = await Comment.findById(commentId);

      if (!comment) return;

      // Verificar permisos

      if (comment.user.toString() !== userId) {
        return socket.emit("error", { message: "No autorizado" });
      }

      await Comment.findByIdAndDelete(commentId);

      io.to(`product-${productId}`).emit("comment-deleted", {
        productId,
        commentId,
      });

      console.log(`🗑️ Comentario ${commentId} eliminado`);
    } catch (error) {
      console.error("❌ Error al eliminar comentario:", error);

      // Si es error de ObjectId, solo emitir para socket
      if (error.name === "CastError" && error.kind === "ObjectId") {
        console.log("🔄 Emitiendo eliminación via socket para ID inválido");
        io.to(`product-${productId}`).emit("comment-deleted", {
          productId,
          commentId,
        });
        return;
      }

      socket.emit("error", { message: "Error al eliminar comentario" });
    }

});socket.on("like-comment", async ({ productId, commentId, userId }) => {
try {
console.log("❤️ Like recibido via socket:", {
productId,
commentId,
userId,
});
// 🔥 VALIDAR IDs
if (!isValidObjectId(commentId)) {
console.error("❌ ID de comentario inválido para like:", commentId);
return socket.emit("like-error", {
commentId,
message: "ID de comentario inválido",
});
}

      // 🔥 USAR findByIdAndUpdate para operación atómica
      const comment = await Comment.findById(commentId);

      if (!comment) {
        console.error("❌ Comentario no encontrado:", commentId);
        return;
      }

      // Verificar pertenencia al producto
      if (comment.product.toString() !== productId) {
        console.error("❌ Comentario no pertenece al producto:", {
          commentProduct: comment.product.toString(),
          requestProduct: productId,
        });
        return;
      }

      // Verificar si ya tiene like
      const isLiked = comment.likedBy.some((id) => id.toString() === userId);

      // 🔥 OPERACIÓN ATÓMICA
      const updateOperation = isLiked
        ? {
            $inc: { likes: -1 },
            $pull: { likedBy: userId },
          }
        : {
            $inc: { likes: 1 },
            $addToSet: { likedBy: userId },
          };

      const result = await Comment.findOneAndUpdate(
        { _id: commentId },
        updateOperation,
        {
          new: true,
          fields: { likes: 1, likedBy: 1 },
          // 🔥 DESACTIVAR VALIDACIÓN DE VERSIÓN
          timestamps: false,
        }
      );

      if (!result) {
        console.error("❌ Error al actualizar comentario:", commentId);
        return;
      }

      console.log("✅ Like procesado:", {
        commentId,
        newLikes: result.likes,
        likedByCount: result.likedBy?.length || 0,
        action: isLiked ? "unliked" : "liked",
      });

      // Emitir a TODOS en la sala
      io.to(`product-${productId}`).emit("comment-liked", {
        productId,
        commentId,
        likes: result.likes || 0,
        likedBy: result.likedBy || [],
      });
    } catch (error) {
      console.error("❌ Error crítico en like-comment:", error);
      console.error("Stack trace:", error.stack);

      // Enviar error al cliente específico
      socket.emit("like-error", {
        commentId,
        message: "Error al procesar like",
      });
    }

});socket.on("reply-comment", async ({ productId, commentId, text, userId }) => {
try {
console.log("💬 Respuesta a comentario recibida:", {
productId,
commentId,
text,
});

      if (!isValidObjectId(commentId)) {
        console.error("❌ ID de comentario inválido:", commentId);
        return socket.emit("comment-error", {
          commentId,
          message: "ID de comentario inválido",
        });
      }

      if (!isValidObjectId(userId)) {
        console.error("❌ ID de usuario inválido:", userId);
        // Si userId no es ObjectId, intentar convertirlo o usar un valor por defecto
        const user = await Usuario.findOne({ _id: userId });
        if (!user) {
          return socket.emit("comment-error", {
            commentId,
            message: "Usuario no encontrado",
          });
        }
      }

      // 🔥 1. VERIFICAR SI YA EXISTE UNA RESPUESTA IDÉNTICA (previene duplicados)
      const comment = await Comment.findById(commentId);
      if (!comment) {
        return socket.emit("comment-error", {
          commentId,
          message: "Comentario no encontrado",
        });
      }

      // Verificar si ya existe una respuesta idéntica del mismo usuario
      const existingReply = comment.replies?.find(
        (reply) =>
          reply.user.toString() === userId &&
          reply.text === text &&
          // Solo verificar en las últimas 24 horas
          new Date() - new Date(reply.date) < 24 * 60 * 60 * 1000
      );

      if (existingReply) {
        console.warn("⚠️ Respuesta duplicada detectada, ignorando");
        return socket.emit("comment-error", {
          commentId,
          message: "Ya has enviado esta respuesta recientemente",
        });
      }

      // 🔥 2. OPERACIÓN ATÓMICA para prevenir concurrencia
      const replyId = new mongoose.Types.ObjectId();
      const newReply = {
        _id: replyId,
        user: userId,
        text: text,
        date: new Date(),
      };

      // Usar findOneAndUpdate para operación atómica
      const updatedComment = await Comment.findOneAndUpdate(
        { _id: commentId, product: productId },
        {
          $push: {
            replies: newReply,
          },
        },
        {
          new: true,
          runValidators: true,
          // 🔥 BLOQUEAR para prevenir concurrencia
          session: await mongoose.startSession(),
        }
      ).populate({
        path: "replies.user",
        select: "username avatarImage",
        model: "User",
      });

      if (!updatedComment) {
        return socket.emit("comment-error", {
          commentId,
          message: "Error al agregar respuesta",
        });
      }

      // 🔥 3. ENCONTRAR LA RESPUESTA EXACTA QUE ACABAMOS DE AGREGAR
      const addedReply = updatedComment.replies.find(
        (r) => r._id.toString() === replyId.toString()
      );

      if (!addedReply) {
        console.error("❌ No se pudo encontrar la respuesta recién agregada");
        return;
      }

      // Formatear respuesta para emitir
      const formattedReply = {
        id: addedReply._id.toString(),
        userId: addedReply.user?._id || userId,
        userName: addedReply.user?.username || "Usuario",
        userAvatar:
          addedReply.user?.avatarImage || generateAvatar(addedReply.user?._id),
        date: addedReply.date.toISOString().split("T")[0],
        text: addedReply.text,
      };

      console.log("✅ Respuesta agregada exitosamente:", formattedReply.id);

      // 🔥 4. EMITIR SOLO UNA VEZ
      io.to(`product-${productId}`).emit("comment-reply-added", {
        productId,
        commentId,
        reply: formattedReply,
      });
    } catch (error) {
      console.error("❌ Error crítico en reply-comment:", error);
      console.error("Stack trace:", error.stack);

      socket.emit("comment-error", {
        commentId,
        message: "Error al agregar respuesta",
      });
    }

});
const handleLikeReview = async (reviewId) => {
if (!selectedProduct || !requireLogin("dar like a reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    console.log("❤️ Like en reseña:", { reviewId, productId, userId });

    // Declarar variables aquí para que estén disponibles en todo el scope
    let wasLiked = false;
    let previousLikes = 0;
    let previousLikedBy = [];

    try {
      // Guardar estado anterior para poder revertir
    const previousReviews = productReviews[productId] || [];
    const reviewToLike = previousReviews.find(
      (r) => r.id === reviewId || r._id === reviewId
    );
      if (!reviewToLike) {
        toast.error("Reseña no encontrada");
        return;
      }
        wasLiked = reviewToLike.isLiked || reviewToLike.likedBy?.includes(userId);
    previousLikes = reviewToLike.likes || 0;
    previousLikedBy = reviewToLike.likedBy || [];


      const wasLiked =
        reviewToLike.isLiked || reviewToLike.likedBy?.includes(userId);
      const previousLikes = reviewToLike.likes || 0;
      const previousLikedBy = reviewToLike.likedBy || [];

      // Calcular nuevo estado
      const newLikes = wasLiked ? previousLikes - 1 : previousLikes + 1;
      const newLikedBy = wasLiked
        ? previousLikedBy.filter((id) => id !== userId)
        : [...previousLikedBy, userId];

      // 1. Actualizar estado local inmediatamente
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) => {
          if (review.id === reviewId || review._id === reviewId) {
            return {
              ...review,
              likes: newLikes,
              likedBy: newLikedBy,
              isLiked: !wasLiked,
            };
          }
          return review;
        }),
      }));

      // 2. Emitir evento de like para sincronización
      if (socketInstance) {
        socketInstance.emit("like-review", {
          productId,
          reviewId,
          userId,
          wasLiked, // Estado anterior
          previousLikes,
          previousLikedBy,
        });
      }

      // 3. Si es ID temporal/estático, solo actualizar localmente
      if (isTempOrStaticId(reviewId)) {
        toast.info("Like procesado (local)");
        return;
      }

      // 4. Para reseñas reales, enviar a la API
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews/${reviewId}/like`,
        { userId: userId }
      );

      if (!response.data.success) {
        // Revertir si la API falla
        throw new Error("Error en la API");
      }
    } catch (error) {
      console.error("❌ Error al dar like:", error);

      // Revertir cambios locales
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) => {
          if (review.id === reviewId || review._id === reviewId) {
            return {
              ...review,
              likes: previousLikes,
              likedBy: previousLikedBy,
              isLiked: wasLiked,
            };
          }
          return review;
        }),
      }));

      // Notificar a otros clientes para revertir
      if (socketInstance) {
        socketInstance.emit("review-like-error", {
          productId,
          reviewId,
          wasLiked: !wasLiked, // Estado que intentamos establecer
          previousLikes,
          previousLikedBy,
        });
      }

      toast.error("Error al procesar el like");
    }

};

const handleEditReview = async (reviewId, newText) => {
if (!selectedProduct || !requireLogin("editar reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    console.log("✏️ Editando reseña:", {
      reviewId,
      productId,
      userId,
      newText,
    });

    try {
      // Guardar texto anterior para poder revertir si hay error
      const previousReviews = productReviews[productId] || [];
      const reviewToEdit = previousReviews.find(
        (r) => r.id === reviewId || r._id === reviewId
      );

      if (!reviewToEdit) {
        toast.error("Reseña no encontrada");
        return;
      }

      const previousText = reviewToEdit.text;

      // Actualizar estado local inmediatamente
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) =>
          review.id === reviewId || review._id === reviewId
            ? { ...review, text: newText }
            : review
        ),
      }));

      // Emitir evento de actualización para sincronización
      if (socketInstance) {
        socketInstance.emit("update-review", {
          productId,
          reviewId,
          text: newText,
          userId,
          previousText, // Para poder revertir si hay error
        });
      }

      // Si es un ID temporal/estático, solo actualizar localmente
      if (isTempOrStaticId(reviewId)) {
        setEditingReviewId(null);
        setEditReviewText("");
        toast.success("Reseña actualizada (local)");
        return;
      }

      // Para reseñas reales, enviar a la API
      const response = await axios.put(
        `http://localhost:3005/api/products/${productId}/reviews/${reviewId}`,
        {
          text: newText,
          userId: userId,
        }
      );

      if (response.data.success) {
        setEditingReviewId(null);
        setEditReviewText("");
        toast.success("Reseña actualizada exitosamente");
      }
    } catch (error) {
      console.error("❌ Error al editar reseña:", error);

      // Revertir cambios locales
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) =>
          review.id === reviewId || review._id === reviewId
            ? { ...review, text: previousText }
            : review
        ),
      }));

      // Notificar a otros clientes para revertir
      if (socketInstance) {
        socketInstance.emit("review-update-error", {
          productId,
          reviewId,
          previousText,
        });
      }

      toast.error("Error al actualizar la reseña");
    }

};const handleDeleteReview = async (reviewId) => {
if (!selectedProduct) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // Mostrar confirmación
    const result = await Swal.fire({
      title: "¿Eliminar reseña?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) {
      toast.info("Eliminación cancelada");
      return;
    }

    try {
      // Guardar reseña para poder revertir si hay error
      const reviewToDelete = productReviews[productId]?.find(
        (r) => r.id === reviewId || r._id === reviewId
      );

      // 1. Eliminar localmente inmediatamente
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (review) => review.id !== reviewId && review._id !== reviewId
        ),
      }));

      // 2. Emitir evento de eliminación para sincronización
      if (socketInstance) {
        socketInstance.emit("delete-review", {
          productId,
          reviewId,
          userId,
          reviewData: reviewToDelete, // Para poder revertir
        });
      }

      // 3. Si es ID temporal/estático, solo eliminar localmente
      if (isTempOrStaticId(reviewId)) {
        toast.success("Reseña eliminada (local)");
        return;
      }

      // 4. Para reseñas reales, enviar a la API
      const response = await axios.delete(
        `http://localhost:3005/api/products/${productId}/reviews/${reviewId}`,
        {
          data: { userId: userId },
        }
      );

      if (response.data.success) {
        toast.success("Reseña eliminada exitosamente");
      }
    } catch (error) {
      console.error("❌ Error al eliminar reseña:", error);

      // Revertir eliminación local
      if (reviewToDelete) {
        setProductReviews((prev) => ({
          ...prev,
          [productId]: [...(prev[productId] || []), reviewToDelete],
        }));
      }

      // Notificar a otros clientes para revertir
      if (socketInstance) {
        socketInstance.emit("review-delete-error", {
          productId,
          reviewId,

          const handleAddReview = async () => {
    if (!requireLogin("agregar reseñas")) return;
    if (userRating === 0) {
      toast.warning("Por favor selecciona una calificación");
      return;
    }

    if (!selectedProduct) {
      toast.error("No hay producto seleccionado");
      return;
    }

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // Si el producto es estático (jabón)
    if (selectedProduct.esEstatico) {
      const newReview = {
        id: `static_review_${Date.now()}`,
        userId: userId || "currentUser",
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || "https://i.pravatar.cc/150?img=7",
        rating: userRating,
        date: new Date().toISOString().split("T")[0],
        text: reviewText || "Sin comentario",
        likes: 0,
        likedBy: [],
        isLiked: false,
        isTemp: false,
      };

      setProductReviews((prev) => ({
        ...prev,
        [productId]: [newReview, ...(prev[productId] || [])],
      }));

      // Emitir evento para sincronización entre pestañas
      if (socketInstance) {
        socketInstance.emit("new-review-sync", {
          productId,
          review: newReview,
        });
      }

      setUserRating(0);
      setReviewText("");
      toast.success("¡Reseña agregada! (Modo demo)");
      return;
    }

    // Para productos dinámicos (de MongoDB)
    if (!userId) {
      toast.warning("Debes iniciar sesión para agregar reseñas");
      return;
    }

    try {
      // 1. Crear ID temporal para feedback inmediato
      const tempReviewId = `temp_review_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      const tempReview = {
        id: tempReviewId,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        rating: userRating,
        date: new Date().toISOString().split("T")[0],
        text: reviewText || "Sin comentario",
        likes: 0,
        likedBy: [],
        isLiked: false,
        isTemp: true,
      };

      // 2. Actualizar estado local inmediatamente
      setProductReviews((prev) => ({
        ...prev,
        [productId]: [tempReview, ...(prev[productId] || [])],
      }));

      setUserRating(0);
      setReviewText("");

      // 3. Emitir evento Socket.IO para sincronización inmediata
      if (socketInstance) {
        socketInstance.emit("new-review", {
          productId,
          review: tempReview,
          isTemp: true,
        });
      }
      // 4. Enviar a la API en segundo plano
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews`,
        {
          rating: userRating,
          text: reviewText || "",
          userId: userId,
        },
        {
          timeout: 10000,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      console.log("✅ Respuesta del servidor:", response.data);

      if (response.data.review) {
        // 5. Reemplazar reseña temporal con la real
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.map((review) =>
            review.id === tempReviewId ? response.data.review : review
          ),
        }));

        // 6. Emitir evento final para sincronización completa
        if (socketInstance) {
          socketInstance.emit("new-review", {
            productId,
            review: response.data.review,
            isTemp: false,
          });
        }

        toast.success("¡Reseña agregada! Gracias por tu opinión.");
      }
    } catch (error) {
      console.error("❌ Error detallado al agregar reseña:", error);

      // Manejo de errores específicos
      if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
        toast.warning(
          "La reseña se agregó localmente, pero hubo un problema de conexión"
        );
        // Mantener la reseña temporal
        return;
      }
      router.post("/:productId/reviews", async (req, res) => {

try {
console.log(
"📝 Intentando agregar reseña para producto:",
req.params.productId
);
console.log("Datos recibidos:", req.body);
console.log("🔍 Request completo:", {
params: req.params,
body: req.body,
headers: req.headers,
method: req.method,
url: req.url,
});
if (!req.body) {
console.error("❌ req.body es undefined");
return res.status(400).json({
error: "Cuerpo de la solicitud vacío",
details: "No se recibieron datos en el cuerpo de la solicitud",
});
}

    const { productId } = req.params;
    const { rating, text, userId } = req.body;

    if (!rating || !userId) {
      return res.status(400).json({
        error: "Datos incompletos",
        required: ["rating", "userId"],
      });
    }
    // 🔥 VERIFICAR QUE EL userId SEA UN ObjectId VÁLIDO
    if (!isValidObjectId(userId)) {
      console.error("❌ userId no es un ObjectId válido:", userId);
      return res.status(400).json({
        error: "ID de usuario inválido",
        details:
          "El userId debe ser un ObjectId de MongoDB válido (24 caracteres hex)",
      });
    }

    const producto = await Producto.findById(productId);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    // Verificar si ya existe una reseña del usuario para este producto
    const existingReview = await Review.findOne({
      product: productId,
      user: userId,
    });

    if (existingReview) {
      return res.status(400).json({
        error: "Ya has publicado una reseña para este producto",
      });
    }

    const nuevaReview = new Review({
      product: productId,
      user: userId,
      rating: parseInt(rating),
      text: text || "",
      date: new Date(),
      likes: 0,
      likedBy: [],
    });

    await nuevaReview.save();
    console.log("💾 Reseña guardada exitosamente:", nuevaReview._id);

    // Populate después de guardar
    const reviewConUser = await Review.findById(nuevaReview._id).populate({
      path: "user",
      select: "username avatarImage",
      model: "User",
    });

    const reviewToEmit = {
      _id: reviewConUser._id,
      id: reviewConUser._id.toString(),
      userId: reviewConUser.user?._id?.toString() || userId,
      userName: reviewConUser.user?.username || "Usuario",
      userAvatar: reviewConUser.user?.avatarImage || generateAvatar(userId),
      rating: reviewConUser.rating,
      date: reviewConUser.date.toISOString().split("T")[0],
      text: reviewConUser.text || "",
      likes: 0,
      likedBy: [],
      isLiked: false,
    };

    // Emitir evento Socket.IO si está disponible
    if (io) {
      io.to(`product-${productId}`).emit("new-review", {
        productId,
        review: reviewToEmit,
      });
      console.log("📡 Evento new-review emitido");
    }

    res.json({
      success: true,
      review: reviewToEmit,
      message: "Reseña agregada exitosamente",
    });

} catch (error) {
console.error("🔥 ERROR en POST /reviews:", error);
res.status(500).json({
error: "Error al agregar reseña",
message: error.message,
});
}
});
const handleAddReview = async () => {
if (!requireLogin("agregar reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    console.log("=== DEBUG RESEÑA ===");

    const currentUserId = getCurrentUserId();

    console.log("1. productId:", productId);
    console.log("2. userRating:", userRating, "tipo:", typeof userRating);
    console.log("3. reviewText:", reviewText, "tipo:", typeof reviewText);
    console.log(
      "4. currentUserId:",
      currentUserId,
      "tipo:",
      typeof currentUserId
    );
    console.log("5. es ObjectId válido?", isValidObjectId(currentUserId));

    if (!currentUserId || !isValidObjectId(currentUserId)) {
      console.error("❌ ERROR CRÍTICO: userId no es un ObjectId válido");
      toast.error("Error: ID de usuario inválido. Recarga la página.");
      return;
    }

    if (userRating === 0) {
      toast.warning("Selecciona una calificación (1-5 estrellas)");
      return;
    }

    if (!reviewText.trim()) {
      toast.warning("Escribe tu reseña");
      return;
    }

    // Para productos estáticos
    if (selectedProduct.esEstatico) {
      const tempReviewId = `temp_review_${Date.now()}`;
      const tempReview = {
        id: tempReviewId,
        userId: currentUserId,
        userName: userInfo?.username || "Tú",
        rating: userRating,
        text: reviewText,
        isTemp: true,
        date: new Date().toISOString().split("T")[0],
        likes: 0,
        likedBy: [],
      };

      setProductReviews((prev) => ({
        ...prev,
        [productId]: [tempReview, ...(prev[productId] || [])],
      }));

      setUserRating(0);
      setReviewText("");
      toast.success("¡Reseña agregada! (Modo demo)");
      return;
    }

    // Para productos dinámicos
    try {
      console.log("📤 Enviando reseña al servidor...");

      // 🔥 Configurar headers para la petición
      const config = {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      };

      const reviewData = {
        rating: userRating,
        text: reviewText,
        userId: currentUserId,
      };

      console.log("📦 Datos enviados:", reviewData);

      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews`,
        reviewData,
        config
      );

      console.log("✅ Respuesta del servidor:", response.data);

      if (response.data.success) {
        // Actualizar estado con la reseña real
        setProductReviews((prev) => ({
          ...prev,
          [productId]: [response.data.review, ...(prev[productId] || [])],
        }));

        setUserRating(0);
        setReviewText("");
        toast.success("¡Reseña agregada exitosamente!");
      }
    } catch (error) {
      console.error("❌ Error al agregar reseña:", error);

      // 🔥 Mostrar detalles del error
      if (error.response) {
        console.error("📊 Error response:", {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers,
        });

        if (error.response.data && error.response.data.error) {
          toast.error(`Error: ${error.response.data.error}`);
        } else {
          toast.error("Error del servidor al agregar reseña");
        }
      } else if (error.request) {
        console.error("❌ No se recibió respuesta:", error.request);
        toast.error("No se pudo conectar con el servidor");
      } else {
        console.error("❌ Error configurando la petición:", error.message);
        toast.error("Error al configurar la petición");
      }
    }

};const handleAddReview = async () => {
if (!requireLogin("agregar reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    const currentUserId = getCurrentUserId();

    if (!currentUserId || !isValidObjectId(currentUserId)) {
      toast.error("Error: ID de usuario inválido");
      return;
    }

    if (userRating === 0) {
      toast.warning("Selecciona una calificación");
      return;
    }

    if (!reviewText.trim()) {
      toast.warning("Escribe tu reseña");
      return;
    }

    // Para productos estáticos
    if (selectedProduct.esEstatico) {
      const tempReviewId = `temp_review_${Date.now()}`;
      const tempReview = {
        id: tempReviewId,
        userId: currentUserId,
        userName: userInfo?.username || "Tú",
        rating: userRating,
        text: reviewText,
        isTemp: true,
        date: new Date().toISOString().split("T")[0],
        likes: 0,
        likedBy: [],
      };

      // Verificar si ya existe una reseña del usuario
      const existingReviews = productReviews[productId] || [];
      const userExistingReview = existingReviews.find(
        (r) => r.userId === currentUserId
      );

      if (userExistingReview) {
        // 🔥 ACTUALIZAR reseña existente en estado local
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId].map((review) =>
            review.userId === currentUserId
              ? { ...review, rating: userRating, text: reviewText }
              : review
          ),
        }));
        toast.success("¡Reseña actualizada! (Modo demo)");
      } else {
        // 🔥 CREAR nueva reseña
        setProductReviews((prev) => ({
          ...prev,
          [productId]: [tempReview, ...(prev[productId] || [])],
        }));
        toast.success("¡Reseña agregada! (Modo demo)");
      }

      setUserRating(0);
      setReviewText("");
      return;
    }

    // Para productos dinámicos
    try {
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews`,
        {
          rating: userRating,
          text: reviewText,
          userId: currentUserId,
        }
      );

      console.log("✅ Respuesta del servidor:", response.data);

      if (response.data.success) {
        if (response.data.action === "updated") {
          // 🔥 ACTUALIZAR reseña existente en el estado
          setProductReviews((prev) => ({
            ...prev,
            [productId]: prev[productId]?.map((review) =>
              review.userId === currentUserId ? response.data.review : review
            ) || [response.data.review],
          }));
          toast.success("¡Reseña actualizada exitosamente!");
        } else {
          // 🔥 AGREGAR nueva reseña
          setProductReviews((prev) => ({
            ...prev,
            [productId]: [response.data.review, ...(prev[productId] || [])],
          }));
          toast.success("¡Reseña agregada exitosamente!");
        }

        setUserRating(0);
        setReviewText("");
      }
    } catch (error) {
      console.error("❌ Error al procesar reseña:", error);

      if (
        error.response?.status === 400 &&
        error.response?.data?.error?.includes("Ya has publicado")
      ) {
        // 🔥 Si el servidor aún responde con error 400, mostrar opción para actualizar
        toast.warning("Ya tienes una reseña. ¿Quieres actualizarla?", {
          autoClose: 5000,
          closeOnClick: true,
          draggable: true,
          onClick: () => {
            // Mostrar diálogo para confirmar actualización
            Swal.fire({
              title: "¿Actualizar reseña?",
              text: "Ya tienes una reseña para este producto. ¿Quieres actualizarla?",
              icon: "question",
              showCancelButton: true,
              confirmButtonText: "Sí, actualizar",
              cancelButtonText: "Cancelar",
            }).then((result) => {
              if (result.isConfirmed) {
                // Llamar a función específica para actualizar
                handleUpdateExistingReview();
              }
            });
          },
        });
      } else {
        toast.error("Error al procesar la reseña");
      }
    }

}; <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">

<div>
<div className="text-5xl font-bold text-gray-800 mb-2">
{(() => {
const reviews =
productReviews[
selectedProduct._id ||
`static_${selectedProduct.id}`
] || [];

                              // 🔥 FILTRAR RESEÑAS VÁLIDAS
                              const validReviews = reviews.filter(
                                (r) => r && r.rating != null
                              );

                              if (validReviews.length === 0) return "0.0";

                              const avg =
                                validReviews.reduce(
                                  (acc, r) => acc + r.rating,
                                  0
                                ) / validReviews.length;
                              return avg.toFixed(1);
                            })()}
                          </div>
                          <div className="flex items-center mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={20}
                                className="fill-yellow-400 text-yellow-400"
                              />
                            ))}
                          </div>
                          <p className="text-gray-600">
                            Basado en{" "}
                            {(() => {
                              const reviews =
                                productReviews[
                                  selectedProduct._id ||
                                    `static_${selectedProduct.id}`
                                ] || [];
                              // 🔥 CONTAR SOLO RESEÑAS VÁLIDAS
                              const validReviews = reviews.filter(
                                (r) => r && r.rating != null
                              );
                              return validReviews.length;
                            })()}{" "}
                            reseñas
                          </p>
                        </div>

                        {[5, 4, 3, 2, 1].map((rating) => {
                          const reviews =
                            productReviews[
                              selectedProduct._id ||
                                `static_${selectedProduct.id}`
                            ] || [];

                          // 🔥 FILTRAR RESEÑAS VÁLIDAS
                          const validReviews = reviews.filter(
                            (r) => r && r.rating != null
                          );
                          const count = validReviews.filter(
                            (r) => r.rating === rating
                          ).length;
                          const total = validReviews.length;
                          const percentage =
                            total > 0 ? (count / total) * 100 : 0;
                          return (
                            <div
                              key={rating}
                              className="flex items-center gap-2"
                            >
                              <span className="w-8 text-sm">
                                {rating} estrellas
                              </span>
                              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-yellow-400 rounded-full"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-500 w-8 text-right">
                                {count}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        <div>
                          <div className="text-5xl font-bold text-gray-800 mb-2">
                            {() => {
                              const reviews =
                                productReviews[selectedProduct._id] || [];
                              if (reviews.length === 0) return "0.0";

                              const totalRating = reviews.reduce(
                                (acc, r) => acc + (r.rating || 0),
                                0
                              );
                              const avgRating = totalRating / reviews.length;
                              return avgRating.toFixed(1);
                            }}
                          </div>

                          <div className="flex items-center mb-2">
                            {[1, 2, 3, 4, 5].map((star) => {
                              const reviews =
                                productReviews[selectedProduct._id] || [];
                              const avgRating =
                                reviews.length > 0
                                  ? reviews.reduce(
                                      (acc, r) => acc + (r.rating || 0),
                                      0
                                    ) / reviews.length
                                  : 0;

                              return (
                                <Star
                                  key={star}
                                  size={20}
                                  className={
                                    star <= Math.round(avgRating)
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-gray-300"
                                  }
                                />
                              );
                            })}

                            <p className="text-gray-600">
                              Basado en{" "}
                              {productReviews[selectedProduct._id]?.length || 0}{" "}
                              reseñas
                            </p>
                            {(() => {
                              const currentUserId = getCurrentUserId();
                              const userReviews = (
                                productReviews[selectedProduct._id] || []
                              ).filter((r) => r.userId === currentUserId);

                              if (userReviews.length > 0) {
                                return (
                                  <div className="mt-3 p-2 bg-blue-50 rounded-lg">
                                    <p className="text-sm text-blue-700">
                                      <strong>Tus reseñas:</strong>{" "}
                                      {userReviews.length} reseña(s)
                                    </p>
                                  </div>
                                );
                              }
                              return null;
                            })()}
                            {[5, 4, 3, 2, 1].map((rating) => {
                              const reviews =
                                productReviews[selectedProduct._id] || [];
                              const count = reviews.filter(
                                (r) => r.rating === rating
                              ).length;
                              const total = reviews.length;
                              const percentage =
                                total > 0 ? (count / total) * 100 : 0;

                              return (
                                <div
                                  key={rating}
                                  className="flex items-center gap-2"
                                >
                                  <span className="w-8 text-sm">
                                    {rating} estrellas
                                  </span>
                                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-yellow-400


                                      Arrays

at()
findLast()
findLastIndex()
toSorted()
toReversed()
toSpliced()
map()
filter()
reduce()
find()
some()
every()
📌 Object
Object.hasOwn()
const handleAddReview = async () => {
if (!requireLogin("agregar reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    const currentUserId = getCurrentUserId();

    if (!currentUserId || !isValidObjectId(currentUserId)) {
      toast.error("Error: ID de usuario inválido");
      return;
    }

    if (userRating === 0) {
      toast.warning("Selecciona una calificación (1-5 estrellas)");
      return;
    }

    if (!reviewText.trim()) {
      toast.warning("Escribe tu reseña");
      return;
    }

    // Para productos estáticos
    if (selectedProduct.esEstatico) {
      const tempReviewId = `temp_review_${Date.now()}`;
      const tempReview = {
        id: tempReviewId,
        userId: currentUserId,
        userName: userInfo?.username || "Tú",
        rating: userRating,
        text: reviewText,
        isTemp: true,
        date: new Date().toISOString().split("T")[0],
        likes: 0,
        likedBy: [],
      };

      // 🔥 SIMPLEMENTE AGREGAR LA NUEVA RESEÑA (PERMITIR MÚLTIPLES)
      setProductReviews((prev) => ({
        ...prev,
        [productId]: [tempReview, ...(prev[productId] || [])],
      }));

      handleNewReviewWithDeduplication(productId, tempReview);

      setUserRating(0);
      setReviewText("");
      toast.success("¡Reseña agregada exitosamente! (Modo demo)");
      return;
    }
    // Actualizar fecha de actualización antes de guardar

// categoriaSchema.pre("save", function (next) {
// this.fechaActualizacion = Date.now();
// next();
// });

// // Método para aumentar contador de productos
// categoriaSchema.methods.incrementarProductos = async function () {
// this.cantidadProductos += 1;
// await this.save();
// };
// useEffect(() => {
// if (!socket) return;

// console.log("🔄 Configurando listeners de categorías en tiempo real...");

// // Escuchar cuando se CREA una categoría nueva
// const handleNuevaCategoria = (categoria) => {
// console.log("🆕 Nueva categoría recibida:", categoria);
// setCategories((prev) => {
// // Evitar duplicados
// if (prev.some((cat) => cat.\_id === categoria.\_id)) {
// return prev;
// }

// // Mantener "Todo" siempre al inicio
// const categoriasSinTodo = prev.filter((cat) => cat.\_id !== "todo");

// return [
// {
// _id: "todo",
// nombre: "Todo",
// icono: "🛍️",
// color: "#4F46E5",
// isAll: true,
// },
// categoria,
// ...categoriasSinTodo,
// ];
// });

// toast.success(`Nueva categoría: ${categoria.nombre}`);
// };

// // Escuchar cuando se ACTUALIZA una categoría
// const handleCategoriaActualizada = (categoriaActualizada) => {
// console.log("✏️ Categoría actualizada:", categoriaActualizada);
// setCategories((prev) =>
// prev.map((cat) =>
// cat.\_id === categoriaActualizada.\_id ? categoriaActualizada : cat
// )
// );

// toast.info(`Categoría actualizada: ${categoriaActualizada.nombre}`);
// };

// // Escuchar cuando se ELIMINA una categoría
// const handleCategoriaEliminada = (categoriaId) => {
// console.log("🗑️ Categoría eliminada:", categoriaId);
// setCategories((prev) =>
// prev.filter((cat) => cat.\_id !== categoriaId && cat.\_id !== "todo")
// );

// toast.warning("Categoría eliminada");
// };

// // Recibir lista de categorías de otros clientes
// const handleListaCategorias = (categoriasRecibidas) => {
// console.log(
// "📥 Categorías recibidas de otros:",
// categoriasRecibidas.length
// );

// const categoriasConTodo = [
// {
// _id: "todo",
// nombre: "Todo",
// icono: "🛍️",
// color: "#4F46E5",
// isAll: true,
// },
// ...categoriasRecibidas.filter((cat) => cat._id !== "todo"),
// ];

// setCategories(categoriasConTodo);
// };

// // Solicitar categorías al conectarse
// socket.emit("solicitar-categorias");

// // Registrar listeners
// socket.on("crear-categoria", handleNuevaCategoria);
// socket.on("actualizar-categoria", handleCategoriaActualizada);
// socket.on("eliminar-categoria", handleCategoriaEliminada);
// socket.on("lista-categorias", handleListaCategorias);

// // Limpiar listeners
// return () => {
// console.log("🧹 Limpiando listeners de categorías...");
// socket.off("crear-categoria", handleNuevaCategoria);
// socket.off("actualizar-categoria", handleCategoriaActualizada);
// socket.off("eliminar-categoria", handleCategoriaEliminada);
// socket.off("lista-categorias", handleListaCategorias);
// };
// }, [socket]); // ← SOLO socket como dependencia

// // Método para disminuir contador de productos
// categoriaSchema.methods.decrementarProductos = async function () {
// this.cantidadProductos = Math.max(0, this.cantidadProductos - 1);
// await this.save();
// };

    // Para productos dinámicos
    try {
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews`,
        {
          rating: userRating,
          text: reviewText,
          userId: currentUserId,
        }
      );

      console.log("✅ Nueva reseña agregada:", response.data);

      // 🔥 AGREGAR LA NUEVA RESEÑA A LA LISTA (NO REEMPLAZAR)
      setProductReviews((prev) => ({
        ...prev,
        [productId]: [response.data.review, ...(prev[productId] || [])],
      }));

      handleNewReviewWithDeduplication(productId, response.data.review);
      setUserRating(0);
      setReviewText("");
      toast.success("¡Reseña agregada exitosamente!");
    } catch (error) {
      console.error("❌ Error al agregar reseña:", error);

      if (
        error.response?.status === 400 &&
        error.response?.data?.error?.includes("Ya has publicado")
      ) {
        // 🔥 Si el backend aún tiene la restricción, mostrar mensaje
        toast.error(
          "Ya tienes una reseña para este producto. " +
            "Si quieres agregar otra, el administrador debe permitir múltiples reseñas.",
          { autoClose: 5000 }
        );
      } else {
        toast.error("Error al agregar la reseña");
      }
    }

useEffect(() => {
// Función para obtener token

    if (!socket) return;
    console.log("🔄 Configurando listeners generales de productos...");

    socket.on("solicitar-productos", () =>
      socket.emit("lista-productos", productos)
    );
    socket.on("nuevoProducto", (nuevo) =>
      setProductos((prev) => [nuevo, ...prev])
    );
    socket.on("lista-productos", (productosRecibidos) =>
      setProductos(productosRecibidos)
    );
    socket.on("EliminadoProducto", (producto) =>
      setProductos((prev) => prev.filter((p) => p._id !== producto._id))
    );
    socket.on("ActualizadoProducto", (actualizado) =>
      setProductos((prev) =>
        prev.map((p) => (p._id === actualizado._id ? actualizado : p))
      )
    );
    return () => {
      console.log("🧹 Limpiando listeners generales...");
      socket.off("solicitar-productos");
      socket.off("nuevoProducto");
      socket.off("lista-productos");
      socket.off("EliminadoProducto");
      socket.off("ActualizadoProducto");
    };

}, [socket, productos]); // Dependencias: solo socket y productos

Nada mas bien parece que ha empera:

Mira

// useEffect(() => {
// if (!socket) return;

// console.log("🔄 Configurando listeners de categorías en tiempo real...");

// // Escuchar cuando se CREA una categoría nueva
// const handleNuevaCategoria = (categoria) => {
// console.log("🆕 Nueva categoría recibida:", categoria);

// setCategories((prev) => {
// // Evitar duplicados
// if (prev.some((cat) => cat.\_id === categoria.\_id)) {
// console.log("⚠️ Categoría duplicada ignorada:", categoria.\_id);
// return prev;
// }

// // Mantener "Todo" siempre al inicio si existe
// const todoCategory = prev.find((cat) => cat.\_id === "todo");
// const otrasCategorias = prev.filter(
// (cat) => cat.\_id !== "todo" && cat.\_id !== categoria.\_id
// );

// // Ordenar categorías alfabéticamente (excepto "Todo")
// const categoriasOrdenadas = [...otrasCategorias, categoria].sort(
// (a, b) => a.nombre.localeCompare(b.nombre)
// );

// return todoCategory
// ? [todoCategory, ...categoriasOrdenadas]
// : categoriasOrdenadas;
// });

// toast.success(`Nueva categoría: ${categoria.nombre}`, {
// position: "bottom-right",
// autoClose: 3000,
// });
// };

// // Escuchar cuando se ACTUALIZA una categoría
// const handleCategoriaActualizada = (categoriaActualizada) => {
// console.log("✏️ Categoría actualizada:", categoriaActualizada);

// setCategories((prev) => {
// const nuevasCategorias = prev.map((cat) =>
// cat.\_id === categoriaActualizada.\_id ? categoriaActualizada : cat
// );

// // Ordenar alfabéticamente (excepto "Todo")
// const todoCategory = nuevasCategorias.find((cat) => cat.\_id === "todo");
// const otrasCategorias = nuevasCategorias.filter(
// (cat) => cat.\_id !== "todo"
// );

// const categoriasOrdenadas = otrasCategorias.sort((a, b) =>
// a.nombre.localeCompare(b.nombre)
// );

// return todoCategory
// ? [todoCategory, ...categoriasOrdenadas]
// : categoriasOrdenadas;
// });

// toast.info(`Categoría actualizada: ${categoriaActualizada.nombre}`, {
// position: "bottom-right",
// autoClose: 3000,
// });
// };

// // Escuchar cuando se ELIMINA una categoría
// const handleCategoriaEliminada = (categoriaId) => {
// console.log("🗑️ Categoría eliminada:", categoriaId);

// setCategories((prev) => {
// // Filtrar categoría eliminada
// const nuevasCategorias = prev.filter((cat) => cat.\_id !== categoriaId);

// // Si se eliminó la categoría seleccionada, volver a "Todo"
// if (selectedCategory === categoriaId) {
// setSelectedCategory("todo");
// }

// return nuevasCategorias;
// });

// toast.warning("Categoría eliminada", {
// position: "bottom-right",
// autoClose: 3000,
// });
// };

// // Recibir lista de categorías de otros clientes
// const handleListaCategorias = (categoriasRecibidas) => {
// console.log(
// "📥 Categorías recibidas de otros:",
// categoriasRecibidas.length
// );

// // Ordenar alfabéticamente
// const categoriasOrdenadas = categoriasRecibidas.sort((a, b) =>
// a.nombre.localeCompare(b.nombre)
// );

// // Agregar "Todo" al inicio si no existe
// const categoriasConTodo = [
// {
// _id: "todo",
// nombre: "Todo",
// icono: "🛍️",
// color: "#4F46E5",
// isAll: true,
// },
// ...categoriasOrdenadas.filter((cat) => cat._id !== "todo"),
// ];

// setCategories(categoriasConTodo);
// };

// const fetchCategoriasIniciales = async () => {
// try {
// const response = await axios.get(
// "http://localhost:3005/api/categorias"
// );
// const categoriasOrdenadas = response.data.categorias.sort((a, b) =>
// a.nombre.localeCompare(b.nombre)
// );

// setCategories([
// {
// _id: "todo",
// nombre: "Todo",
// icono: "🛍️",
// color: "#4F46E5",
// isAll: true,
// },
// ...categoriasOrdenadas,
// ]);
// } catch (error) {
// console.error("Error cargando categorías iniciales:", error);
// // Categorías por defecto
// setCategories([
// {
// _id: "todo",
// nombre: "Todo",
// icono: "🛍️",
// color: "#4F46E5",
// isAll: true,
// },
// { _id: "jabones", nombre: "Jabones", icono: "🧼", color: "#10B981" },
// { _id: "ropa", nombre: "Ropa", icono: "👕", color: "#EF4444" },
// {
// _id: "tecnologia",
// nombre: "Tecnología",
// icono: "💻",
// color: "#3B82F6",
// },
// ]);
// }
// };

// // Solicitar categorías al conectarse
// socket.emit("solicitar-categorias");

// fetchCategoriasIniciales();

// // Registrar listeners
// socket.on("nueva-categoria", handleNuevaCategoria);
// socket.on("categoria-actualizada", handleCategoriaActualizada);
// socket.on("categoria-eliminada", handleCategoriaEliminada);
// socket.on("lista-categorias", handleListaCategorias);

// // Limpiar listeners
// return () => {
// console.log("🧹 Limpiando listeners de categorías...");
// socket.off("nueva-categoria", handleNuevaCategoria);
// socket.off("categoria-actualizada", handleCategoriaActualizada);
// socket.off("categoria-eliminada", handleCategoriaEliminada);
// socket.off("lista-categorias", handleListaCategorias);
// };
// }, [socket, selectedCategory]); // ← SOLO socket como dependencia
// useEffect(() => {
// console.log("🔍 DEBUG: useEffect categorías iniciado");
// console.log("🔍 Socket disponible:", !!socket);
// console.log("🔍 Socket ID:", socket?.id);

// if (!socket) {
// console.log("⚠️ No hay socket, usando categorías estáticas");
// setCategories([
// {
// _id: "todo",
// nombre: "Todo",
// icono: "🛍️",
// color: "#4F46E5",
// isAll: true,
// },
// { _id: "jabones", nombre: "Jabones", icono: "🧼", color: "#10B981" },
// { _id: "ropa", nombre: "Ropa", icono: "👕", color: "#EF4444" },
// {
// _id: "tecnologia",
// nombre: "Tecnología",
// icono: "💻",
// color: "#3B82F6",
// },
// ]);
// return;
// }

// console.log("🔄 Configurando listeners de categorías...");

// // 1. Primero cargar categorías desde API (siempre)
// const cargarDesdeAPI = async () => {
// try {
// console.log("📡 Cargando categorías desde API...");
// const response = await axios.get(
// "http://localhost:3005/api/categorias"
// );
// console.log(
// "✅ API respondió con:",
// response.data.categorias?.length || 0,
// "categorías"
// );

// const categoriasAPI = response.data.categorias || [];
// const categoriasOrdenadas = categoriasAPI.sort((a, b) =>
// a.nombre.localeCompare(b.nombre)
// );

// setCategories([
// {
// _id: "todo",
// nombre: "Todo",
// icono: "🛍️",
// color: "#4F46E5",
// isAll: true,
// },
// ...categoriasOrdenadas,
// ]);

// console.log("✅ Categorías establecidas:", categoriasOrdenadas.length);
// } catch (error) {
// console.error("❌ Error API:", error.message);
// }
// };

// cargarDesdeAPI();

// // 2. Solicitar categorías al socket (para sincronización)
// console.log("📤 Emitiendo 'solicitar-categorias' al socket");
// socket.emit("solicitar-categorias");

// // 3. Handlers de socket
// const handleNuevaCategoria = (categoria) => {
// console.log("🎯 EVENTO SOCKET: nueva-categoria recibida:", categoria);

// setCategories((prev) => {
// console.log("🔄 Actualizando estado con nueva categoría");
// if (prev.some((cat) => cat.\_id === categoria.\_id)) {
// console.log("⚠️ Ya existe, ignorando");
// return prev;
// }

// const todoCategory = prev.find((cat) => cat.\_id === "todo");
// const otrasCategorias = prev.filter((cat) => cat.\_id !== "todo");

// const nuevasCategorias = [...otrasCategorias, categoria].sort((a, b) =>
// a.nombre.localeCompare(b.nombre)
// );

// return todoCategory
// ? [todoCategory, ...nuevasCategorias]
// : nuevasCategorias;
// });

// toast.success(`Nueva categoría: ${categoria.nombre}`);
// };

// const handleCategoriaActualizada = (categoriaActualizada) => {
// console.log(
// "🎯 EVENTO SOCKET: categoria-actualizada recibida:",
// categoriaActualizada
// );

// setCategories((prev) => {
// const nuevasCategorias = prev.map((cat) =>
// cat.\_id === categoriaActualizada.\_id ? categoriaActualizada : cat
// );

// const todoCategory = nuevasCategorias.find((cat) => cat.\_id === "todo");
// const otrasCategorias = nuevasCategorias.filter(
// (cat) => cat.\_id !== "todo"
// );

// const categoriasOrdenadas = otrasCategorias.sort((a, b) =>
// a.nombre.localeCompare(b.nombre)
// );

// return todoCategory
// ? [todoCategory, ...categoriasOrdenadas]
// : categoriasOrdenadas;
// });

// toast.info(`Categoría actualizada: ${categoriaActualizada.nombre}`);
// };

// const handleCategoriaEliminada = (categoriaId) => {
// console.log(
// "🎯 EVENTO SOCKET: categoria-eliminada recibida:",
// categoriaId
// );

// setCategories((prev) => {
// const nuevasCategorias = prev.filter((cat) => cat.\_id !== categoriaId);

// if (selectedCategory === categoriaId) {
// setSelectedCategory("todo");
// }

// return nuevasCategorias;
// });

// toast.warning("Categoría eliminada");
// };

// const handleListaCategorias = (categoriasRecibidas) => {
// console.log(
// "🎯 EVENTO SOCKET: lista-categorias recibida:",
// categoriasRecibidas.length,
// "categorías"
// );

// // Solo actualizar si tenemos datos
// if (categoriasRecibidas && categoriasRecibidas.length > 0) {
// const categoriasOrdenadas = categoriasRecibidas.sort((a, b) =>
// a.nombre.localeCompare(b.nombre)
// );

// const categoriasConTodo = [
// {
// _id: "todo",
// nombre: "Todo",
// icono: "🛍️",
// color: "#4F46E5",
// isAll: true,
// },
// ...categoriasOrdenadas.filter((cat) => cat._id !== "todo"),
// ];

// console.log("🔄 Actualizando desde socket:", categoriasConTodo.length);
// setCategories(categoriasConTodo);
// }
// };

// // 4. Registrar listeners
// console.log("👂 Registrando listeners de socket...");

// socket.on("nueva-categoria", handleNuevaCategoria);
// socket.on("categoria-actualizada", handleCategoriaActualizada);
// socket.on("categoria-eliminada", handleCategoriaEliminada);
// socket.on("lista-categorias", handleListaCategorias);

// // 5. Limpiar listeners
// return () => {
// console.log("🧹 Limpiando listeners de categorías...");

// socket.off("nueva-categoria", handleNuevaCategoria);
// socket.off("categoria-actualizada", handleCategoriaActualizada);
// socket.off("categoria-eliminada", handleCategoriaEliminada);
// socket.off("lista-categorias", handleListaCategorias);
// };
// }, [socket, selectedCategory]);

los productos

Son sencillos y funciona la sincronizacion

useEffect(() => {
// Función para obtener token

    if (!socket) return;
    console.log("🔄 Configurando listeners generales de productos...");

    socket.on("solicitar-productos", () =>
      socket.emit("lista-productos", productos)
    );
    socket.on("nuevoProducto", (nuevo) =>
      setProductos((prev) => [nuevo, ...prev])
    );
    socket.on("lista-productos", (productosRecibidos) =>
      setProductos(productosRecibidos)
    );
    socket.on("EliminadoProducto", (producto) =>
      setProductos((prev) => prev.filter((p) => p._id !== producto._id))
    );
    socket.on("ActualizadoProducto", (actualizado) =>
      setProductos((prev) =>
        prev.map((p) => (p._id === actualizado._id ? actualizado : p))
      )
    );
    return () => {
      console.log("🧹 Limpiando listeners generales...");
      socket.off("solicitar-productos");
      socket.off("nuevoProducto");
      socket.off("lista-productos");
      socket.off("EliminadoProducto");
      socket.off("ActualizadoProducto");
    };

}, [socket, productos]); // Dependencias: solo socket y productos

Has asi
};
Object.groupBy()
📌 String
at()
trimStart()
trimEnd()
replaceAll()
📌 Promise / Async
Promise.any()
Promise.allSettled()
async / await
Top-level await
📌 Number
Number.isInteger()
Number.parseFloat()
rounded-full"
style={{ width: `${percentage}%` }}
/>

</div>
<span className="text-xs text-gray-500 w-8 text-right">
{count}
</span>
</div>
);
})}
</div>
</div>
</div>

      // Si es error de validación del servidor
      if (error.response?.status === 400 && error.response?.data?.error) {
        toast.error(error.response.data.error);

        // Remover la reseña temporal si hubo error de validación
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.filter(
            (review) => review.id !== tempReviewId
          ),
        }));
      } else {
        // Error genérico
        let errorMessage = "Error al agregar la reseña";

        if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }

const handleAddReview = async () => {
if (!requireLogin("agregar reseñas")) return;
if (userRating === 0) {
toast.warning("Por favor selecciona una calificación");
return;
}

    if (!selectedProduct) {
      toast.error("No hay producto seleccionado");
      return;
    }

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // Si el producto es estático (jabón)
    if (selectedProduct.esEstatico) {
      const newReview = {
        id: `static_review_${Date.now()}`,
        userId: userId || "currentUser",
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || "https://i.pravatar.cc/150?img=7",
        rating: userRating,
        date: new Date().toISOString().split("T")[0],
        text: reviewText || "Sin comentario",
        likes: 0,
        likedBy: [],
        isLiked: false,
        isTemp: false,
      };

      setProductReviews((prev) => ({
        ...prev,
        [productId]: [newReview, ...(prev[productId] || [])],
      }));

      // Emitir evento para sincronización entre pestañas
      if (socketInstance) {
        socketInstance.emit("new-review-sync", {
          productId,
          review: newReview,
        });
      }

      setUserRating(0);
      setReviewText("");
      toast.success("¡Reseña agregada! (Modo demo)");
      return;
    }

    // Para productos dinámicos (de MongoDB)
    if (!userId) {
      toast.warning("Debes iniciar sesión para agregar reseñas");
      return;
    }

    // 🔥 DECLARAR tempReviewId FUERA DEL TRY PARA QUE ESTÉ DISPONIBLE EN EL CATCH
    let tempReviewId = `temp_review_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    try {
      const tempReview = {
        id: tempReviewId,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        rating: userRating,
        date: new Date().toISOString().split("T")[0],
        text: reviewText || "Sin comentario",
        likes: 0,
        likedBy: [],
        isLiked: false,
        isTemp: true,
      };

      // 2. Actualizar estado local inmediatamente
      setProductReviews((prev) => ({
        ...prev,
        [productId]: [tempReview, ...(prev[productId] || [])],
      }));

      setUserRating(0);
      setReviewText("");

      // 3. Emitir evento Socket.IO para sincronización inmediata
      if (socketInstance) {
        // Emitir para sincronización local
        socketInstance.emit("new-review", {
          productId,
          review: tempReview,
          isTemp: true,
        });
      }

      // 4. Enviar a la API en segundo plano
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews`,
        {
          rating: userRating,
          text: reviewText || "",
          userId: userId,
        },
        {
          timeout: 10000, // 10 segundos timeout
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Respuesta del servidor:", response.data);

      if (response.data.review) {
        // 5. Reemplazar reseña temporal con la real
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.map((review) =>
            review.id === tempReviewId ? response.data.review : review
          ),
        }));

        // 6. Emitir evento final para sincronización completa
        if (socketInstance) {
          socketInstance.emit("new-review", {
            productId,
            review: response.data.review,
            isTemp: false,
          });
        }

        toast.success("¡Reseña agregada! Gracias por tu opinión.");
      }
    } catch (error) {
      console.error("❌ Error detallado al agregar reseña:", error);

      // Manejo de errores específicos
      if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
        toast.warning(
          "La reseña se agregó localmente, pero hubo un problema de conexión"
        );
        // Mantener la reseña temporal
        return;
      }

      // Si es error de validación del servidor
      if (error.response?.status === 400 && error.response?.data?.error) {
        toast.error(error.response.data.error);

        // Remover la reseña temporal si hubo error de validación
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.filter(
            (review) => review.id !== tempReviewId
          ),
        }));
      } else {
        // Error genérico
        let errorMessage = "Error al agregar la reseña";

        if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }

        toast.error(errorMessage);
      }
    }

};
toast.error(errorMessage);
}
}

};
reviewData: reviewToDelete,
});
}

      toast.error("Error al eliminar la reseña");
    }

};
if (!isValidObjectId) {
console.log(
"📝 Comentario temporal, actualizando solo via socket:",
commentId
);
// Emitir actualización para comentarios temporales
io.to(`product-${productId}`).emit("comment-updated", {
productId,
commentId,
text,
});
console.log(
`✏️ Comentario temporal ${commentId} actualizado via socket`
);
return;
}

        const comment = await Comment.findById(commentId);

        if (!comment) return;

        if (comment.user.toString() !== userId) {
          return socket.emit("error", { message: "No autorizado" });
        }

        comment.text = text;
        await comment.save();

        io.to(`product-${productId}`).emit("comment-updated", {
          productId,
          commentId,
          text,
        });
        console.log(`✏️ Comentario ${commentId} actualizado`);
      } catch (error) {
        console.error("Error al actualizar comentario:", error);
      }
    }

);

          ...prev,
          [productId]: updatedReviews,
        }));
      }

      toast.error("Error al procesar el like. Intenta de nuevo.");
    }

};
try {
const { text, user } = req.body; // <-- CAMBIAR userId POR user

    if (!text || !user) {
      return res.status(400).json({
        error: "Texto y usuario (user) son requeridos",
      });
    }

    const producto = await Producto.findById(req.params.productId);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    const nuevoComment = new Comment({
      product: req.params.productId,
      user: user, // <-- USAR user
      text: text,
      date: new Date(),
      replies: [],
    });

    await nuevoComment.save();

    // Socket.IO
    // Socket.IO
    if (io) {
      const commentConUser = await Comment.findById(nuevoComment._id).populate({
        path: "user",
        select: "username avatarImage",
        model: "User",
      });

      io.to(`product-${req.params.productId}`).emit("new-comment", {
        productId: req.params.productId,
        comment: {
          _id: commentConUser._id,
          id: commentConUser._id.toString(),
          userId: commentConUser.user?._id || user,
          userName: commentConUser.user?.username || "Usuario",
          userAvatar: commentConUser.user?.avatarImage || "",
          date: commentConUser.date.toISOString().split("T")[0],
          text: commentConUser.text,
          replies: [],
        },
      });
    }

    res.json({ success: true, comment: nuevoComment });

} catch (error) {
console.error("Error en POST /comments:", error);
res.status(500).json({ error: "Error al agregar comentario" });
}
});

router.put("/:productId/comments/:commentId", async (req, res) => {
try {
const { text, user } = req.body; // <-- CAMBIAR userId POR user

    const { commentId, productId } = req.params;

    console.log("✏️ Editando comentario:", { commentId, user, text });
    // 🔥 VALIDAR SI commentId ES UN ObjectId VÁLIDO
    const isValidObjectId = mongoose.Types.ObjectId.isValid(commentId);
    if (!isValidObjectId) {
      console.log(
        "⚠️ ID no es ObjectId válido, manejando como temporal:",
        commentId
      );
      // Para IDs temporales, solo respondemos éxito sin buscar en DB
      return res.json({
        success: true,
        message: "Comentario temporal actualizado (solo local)",
        comment: {
          _id: commentId,
          text: text,
          user: user,
        },
      });
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ error: "Comentario no encontrado" });
    }

    // Verificar que el usuario sea el dueño del comentario
    if (comment.user.toString() !== user.toString()) {
      return res.status(403).json({
        error: "No autorizado para editar este comentario",
      });
    }

    comment.text = text;
    await comment.save();

    // Socket.IO
    if (io) {
      io.to(`product-${productId}`).emit("comment-updated", {
        productId,
        commentId: comment._id.toString(),
        text,
      });
    }

    res.json({
      success: true,
      message: "Comentario actualizado",
      comment,
    });

} catch (error) {
console.error("❌ Error en PUT /comments:", error);
res.status(500).json({ error: "Error al actualizar comentario" });
}
});router.delete("/:productId/comments/:commentId", async (req, res) => {
try {
const { user } = req.body; // <-- CAMBIAR userId POR user
const { commentId, productId } = req.params;

    console.log("🗑 Eliminando comentario:", { commentId, user });

    const isValidObjectId = mongoose.Types.ObjectId.isValid(commentId);

    if (!isValidObjectId) {
      console.log(
        "⚠️ ID no es ObjectId válido, manejando como temporal:",
        commentId
      );

      // Para IDs temporales, solo responder éxito sin buscar en DB
      if (io) {
        io.to(`product-${productId}`).emit("comment-deleted", {
          productId,
          commentId: commentId.toString(),
        });
      }

      return res.json({
        success: true,
        message: "Comentario temporal eliminado (solo local/socket)",
      });
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ error: "Comentario no encontrado" });
    }

    if (comment.user.toString() !== user.toString()) {
      return res.status(403).json({
        error: "No autorizado para eliminar este comentario",
      });
    }

    // Verificar pertenencia al producto
    if (comment.product.toString() !== productId) {
      return res.status(400).json({
        error: "El comentario no pertenece a este producto",
      });
    }

    await Comment.findByIdAndDelete(commentId);

    // Socket.IO
    if (io) {
      io.to(`product-${productId}`).emit("comment-deleted", {
        productId,
        commentId: comment._id.toString(),
      });
    }

    res.json({
      success: true,
      message: "Comentario eliminado exitosamente",
    });

} catch (error) {
console.error("❌ Error en DELETE /comments:", error);

    // Si es error de ObjectId, responder como éxito para temporales
    if (error.name === "CastError" && error.kind === "ObjectId") {
      console.log("🔄 ID inválido, respondiendo como eliminación temporal");

      if (io) {
        io.to(`product-${req.params.productId}`).emit("comment-deleted", {
          productId: req.params.productId,
          commentId: req.params.commentId,
        });
      }

      return res.json({
        success: true,
        message: "Comentario temporal eliminado",
      });
    }

    res.status(500).json({
      error: "Error al eliminar comentario",
      details: error.message,
    });

}
});router.post("/:productId/comments/:commentId/like", async (req, res) => {
try {
const { user } = req.body; // <-- CAMBIAR userId POR user
const { commentId, productId } = req.params;

    if (!isValidObjectId(commentId)) {
      return res.status(400).json({
        error: "ID de comentario inválido",
      });
    }

    if (!isValidObjectId(userId)) {
      return res.status(400).json({
        error: "ID de usuario inválido",
      });
    }

    if (!user) {
      return res.status(400).json({ error: "userId es requerido" });
    }

    // 🔥 USAR findByIdAndUpdate EN LUGAR DE save() PARA EVITAR CONCURRENCIA
    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ error: "Comentario no encontrado" });
    }

    // Verificar que pertenezca al producto
    if (comment.product.toString() !== productId) {
      return res.status(400).json({
        error: "El comentario no pertenece a este producto",
      });
    }

    // Determinar si el usuario ya dio like
    const index = comment.likedBy.indexOf(user);
    const isCurrentlyLiked = index !== -1;

    // 🔥 OPERACIÓN ATÓMICA para evitar concurrencia
    const updateOperation = isCurrentlyLiked
      ? {
          $inc: { likes: -1 },
          $pull: { likedBy: user },
        }
      : {
          $inc: { likes: 1 },
          $addToSet: { likedBy: user },
        };

    const updatedComment = await Comment.findByIdAndUpdate(
      commentId,
      updateOperation,
      {
        new: true,
        runValidators: true,
        // 🔥 IMPORTANTE: Usar findOneAndUpdate sin validación de versión
        timestamps: false,
      }
    ).select("likes likedBy");

    if (!updatedComment) {
      return res.status(404).json({ error: "Comentario no encontrado" });
    }

    // Socket.IO
    if (io) {
      io.to(`product-${productId}`).emit("comment-liked", {
        productId,
        commentId: comment._id.toString(),
        likes: updatedComment.likes,
        likedBy: updatedComment.likedBy || [],
      });
    }

    res.json({
      success: true,
      likes: updatedComment.likes,
      isLiked: !isCurrentlyLiked,
      message: isCurrentlyLiked ? "Like removido" : "Like agregado",
    });

} catch (error) {
console.error("🔥 ERROR en POST /comments/like:", error);
res.status(500).json({
success: false,
error: "Error interno del servidor",
message: error.message,
});
}
});
// router.post("/:productId/comments/:commentId/like", async (req, res) => {
// try {
// const { userId } = req.body;
// const { commentId, productId } = req.params;

// if (!userId) {
// return res.status(400).json({ error: "userId es requerido" });
// }

// const comment = await Comment.findById(commentId);

// if (!comment) {
// return res.status(404).json({ error: "Comentario no encontrado" });
// }

// // Verificar que pertenezca al producto
// if (comment.product.toString() !== productId) {
// return res.status(400).json({
// error: "El comentario no pertenece a este producto",
// });
// }

// const index = comment.likedBy.indexOf(userId);
// if (index === -1) {
// comment.likes++;
// comment.likedBy.push(userId);
// } else {
// comment.likes--;
// comment.likedBy.splice(index, 1);
// }

// await comment.save();

// // Socket.IO
// if (req.io) {
// req.io.to(`product-${productId}`).emit("comment-liked", {
// productId,
// commentId: comment.\_id.toString(),
// likes: comment.likes,
// });
// }

// res.json({ success: true, likes: comment.likes });
// } catch (error) {
// console.error("Error en POST /comments/like:", error);
// res.status(500).json({ error: "Error al dar like" });
// }
// });const openProductModal = async (producto) => {
const productId = producto._id || `static_${producto.id}`;

    setSelectedProduct(producto);
    setSelectedImageIndex(0);
    setQuantity(1);
    setUserRating(0);
    setReviewText("");
    setUserComment("");
    setShowProductModal(true);
    document.body.style.overflow = "hidden";

    if (socketInstance) {
      socketInstance.emit("join-product-room", productId);
    }

    // Cargar reseñas y comentarios
    try {
      setLoadingReviews((prev) => ({ ...prev, [productId]: true }));

      console.log("🔄 Cargando reseñas para:", productId);

      // PARA PRODUCTOS ESTÁTICOS (Jabones)
      if (producto.esEstatico) {
        console.log("📌 Producto estático, usando datos por defecto");
        setProductReviews((prev) => ({ ...prev, [productId]: reviews }));
        setProductComments((prev) => ({ ...prev, [productId]: comments }));
        return;
      }

      // PARA PRODUCTOS DINÁMICOS (de MongoDB)
      try {
        // Cargar reseñas
        const reviewsRes = await axios.get(
          `http://localhost:3005/api/products/${productId}/reviews`
        );
        console.log("✅ Reseñas cargadas:", reviewsRes.data);

        // DEBUG: Ver estructura de datos
        if (reviewsRes.data.length > 0) {
          console.log("📊 Primera reseña recibida:", reviewsRes.data[0]);
          console.log("📊 ¿Tiene user?:", reviewsRes.data[0].user);
          console.log("📊 ¿Tiene userName?:", reviewsRes.data[0].userName);
          console.log("📊 ¿Tiene userAvatar?:", reviewsRes.data[0].userAvatar);
        }

        setProductReviews((prev) => ({
          ...prev,
          [productId]: reviewsRes.data,
        }));

        // Cargar comentarios
        const commentsRes = await axios.get(
          `http://localhost:3005/api/products/${productId}/comments`
        );
        console.log("✅ Comentarios cargados:", commentsRes.data.length);
        setProductComments((prev) => ({
          ...prev,
          [productId]: commentsRes.data,
        }));
      } catch (apiError) {
        console.warn(
          "⚠️ Error API, usando datos por defecto:",
          apiError.message
        );
        // Usar datos por defecto si la API falla
        setProductReviews((prev) => ({ ...prev, [productId]: reviews }));
        setProductComments((prev) => ({ ...prev, [productId]: comments }));
      }
    } catch (error) {
      console.error("❌ Error general:", error);
      toast.error("Error al cargar datos del producto");
    } finally {
      setLoadingReviews((prev) => ({ ...prev, [productId]: false }));
    }

};

useEffect(() => {
if (selectedProduct) {
const productId = selectedProduct._id || `static_${selectedProduct.id}`;

      const loadComments = async () => {
        try {
          setLoadingReviews((prev) => ({ ...prev, [productId]: true }));

          if (selectedProduct.esEstatico) {
            // Para productos estáticos, normalizar los IDs
            const normalizedComments = comments.map(normalizeCommentId);
            setProductComments((prev) => ({
              ...prev,
              [productId]: normalizedComments,
            }));
          } else {
            // Para productos dinámicos, obtener de la API
            const commentsRes = await axios.get(
              `http://localhost:3005/api/products/${productId}/comments`
            );

            // Normalizar los IDs de los comentarios
            const normalizedComments = commentsRes.data.map(normalizeCommentId);
            setProductComments((prev) => ({
              ...prev,
              [productId]: normalizedComments,
            }));
          }
        } catch (error) {
          console.error("Error cargando comentarios:", error);
        } finally {
          setLoadingReviews((prev) => ({ ...prev, [productId]: false }));
        }
      };

      loadComments();
    }

const handleAddComment = async () => {
if (!userComment.trim() || !selectedProduct) {
toast.warning("Escribe un comentario");
return;
}

    if (!requireLogin("comentar")) return;

    // 🔥 Asegurar que userId sea un ObjectId válido
    if (!isValidObjectId(userId)) {
      console.error("❌ userId no es un ObjectId válido:", userId);
      toast.error("Error: ID de usuario inválido");
      return;
    }

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // Para productos estáticos (jabones)
    if (selectedProduct.esEstatico) {
      const tempComment = {
        id: `temp_${Date.now()}`,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        date: new Date().toISOString().split("T")[0],
        text: userComment,
        likes: 0,
        likedBy: [],
        isLiked: false,
      };

      setProductComments((prev) => ({
        ...prev,
        [productId]: [tempComment, ...(prev[productId] || [])],
      }));

      setUserComment("");
      toast.success("Comentario agregado (modo demo)");
      return;
    }

    // Para productos dinámicos (de MongoDB) - IGUAL QUE RESEÑAS
    try {
      // 🔥 Crear comentario con estructura CONSISTENTE
      const commentData = {
        text: userComment,
        user: userId, // 🔥 Usar 'user' (ObjectId) igual que reseñas
      };

      console.log("📤 Enviando comentario:", { productId, commentData });

      // Enviar primero la petición HTTP
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/comments`,
        commentData
      );

      console.log("✅ Comentario creado en API:", response.data);

      // Crear comentario local para feedback inmediato
      const localComment = {
        id: response.data.comment?._id || `temp_${Date.now()}`,
        userId: userId,
        userName: userInfo?.username || "Usuario",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        date: new Date().toISOString().split("T")[0],
        text: userComment,
        likes: 0,
        likedBy: [],
        isLiked: false,
        replies: [],
      };

      // Actualizar estado local
      setProductComments((prev) => ({
        ...prev,
        [productId]: [localComment, ...(prev[productId] || [])],
      }));

      setUserComment("");
      toast.success("Comentario publicado");

      // Socket.io se encargará de actualizar con los datos completos desde el servidor
    } catch (error) {
      console.error("❌ Error al agregar comentario:", error);
      toast.error("Error al publicar el comentario");
    }

};

// socket.on("reply-comment", async ({ productId, commentId, text, userId }) => {
// try {
// console.log("💬 Respuesta a comentario:", { productId, commentId, text });

// const comment = await Comment.findById(commentId);
// if (!comment) {
// return socket.emit("comment-error", {
// commentId,
// message: "Comentario no encontrado",
// });
// }

// const existingReply = comment.replies?.find(
// (reply) =>
// reply.user.toString() === userId &&
// reply.text === text &&
// // Solo verificar en las últimas 24 horas
// new Date() - new Date(reply.date) < 24 _ 60 _ 60 \* 1000
// );

// if (existingReply) {
// console.warn("⚠️ Respuesta duplicada detectada, ignorando");
// return socket.emit("comment-error", {
// commentId,
// message: "Ya has enviado esta respuesta recientemente",
// });
// }

// // Verificar pertenencia
// if (comment.product.toString() !== productId) {
// return socket.emit("comment-error", {
// commentId,
// message: "Comentario no pertenece a este producto",
// });
// }

// // Crear nueva respuesta
// const newReply = {
// \_id: new mongoose.Types.ObjectId(),
// user: userId,
// text: text,
// date: new Date(),
// };

// // Agregar respuesta al comentario
// const updatedComment = await Comment.findByIdAndUpdate(
// commentId,
// {
// $push: { replies: newReply },
// },
// {
// new: true,
// timestamps: false,
// }
// ).populate({
// path: "replies.user",
// select: "username avatarImage",
// model: "User",
// });

// // Obtener la respuesta recién agregada
// const addedReply = updatedComment.replies.find(
// (r) => r.\_id.toString() === newReply.\_id.toString()
// );

// // Formatear respuesta para emitir
// const formattedReply = {
// id: addedReply.\_id.toString(),
// userId: addedReply.user?.\_id || userId,
// userName: addedReply.user?.username || "Usuario",
// userAvatar:
// addedReply.user?.avatarImage || generateAvatar(addedReply.user?.\_id),
// date: addedReply.date.toISOString().split("T")[0],
// text: addedReply.text,
// };

// // Emitir a todos en la sala
// io.to(`product-${productId}`).emit("comment-reply-added", {
// productId,
// commentId,
// reply: formattedReply,
// });

// console.log("✅ Respuesta agregada:", formattedReply.id);
// } catch (error) {
// console.error("❌ Error en reply-comment:", error);
// socket.emit("comment-error", {
// commentId,
// message: "Error al agregar respuesta",
// });
// }
// }); // Escuchar like en comentario desde el cliente
// socket.on("like-comment", async ({ productId, commentId, userId }) => {
// try {
// console.log("❤️ Like recibido:", { productId, commentId, userId });

// const comment = await Comment.findByIdAndUpdate(commentId);
// if (!comment) {
// return socket.emit("error", { message: "Comentario no encontrado" });
// }
// if (comment.product.toString() !== productId) {
// return socket.emit("error", {
// message: "Comentario no pertenece a este producto",
// });
// }

// const index = comment.likedBy.indexOf(userId);
// if (index === -1) {
// comment.likes = (comment.likes || 0) + 1;
// comment.likedBy.push(userId);
// } else {
// comment.likes = Math.max(0, (comment.likes || 0) - 1);
// comment.likedBy.splice(index, 1);
// }

// await comment.save();

// io.to(`product-${productId}`).emit("comment-liked", {
// productId,
// commentId,
// likes: comment.likes,
// likedBy: comment.likedBy,
// });

// console.log(`✅ Like emitido: ${comment.likes} likes en ${commentId}`);
// } catch (error) {
// console.error("Error en like-comment:", error);
// socket.emit("error", { message: "Error al procesar el like" });
// }
// }); // socket.on("new-comment", async ({ productId, commentData }) => {
// try {
// console.log("💬 Nuevo comentario recibido:", { productId, commentData });
// const newComment = await Comment.create({
// ...commentData,
// product: productId,
// date: new Date(),
// });

// // Populate user data
// const populatedComment = await Comment.findById(newComment.\_id).populate(
// "user",
// "username avatarImage"
// );

// const commentToEmit = {
// \_id: populatedComment.\_id,
// id: populatedComment.\_id.toString(),
// userId: populatedComment.user?.\_id || commentData.userId,
// userName: populatedComment.user?.username || "Usuario",
// userAvatar:
// populatedComment.user?.avatarImage ||
// generateAvatar(populatedComment.user?.\_id),
// date: populatedComment.date.toISOString().split("T")[0],
// text: populatedComment.text,
// likes: 0,
// likedBy: [],
// replies: [],
// };

// io.to(`product-${productId}`).emit("comment-added", {
// productId,
// comment: commentToEmit,
// });

// console.log(`💬 Nuevo comentario en producto ${productId}`);
// } catch (error) {
// console.error("Error en new-comment:", error);
// socket.emit("error", { message: "Error al crear comentario" });
// }
// });
// En server.js, MODIFICA el listener "new-comment"/\*

else {
socket.emit("msg-receive", {
\_id: nuevo.\_id,
texto: nuevo.texto,
remitente: nuevo.remitente, // ⚡ NO remitenteId si tu schema es `remitente`
destinatario: nuevo.destinatario, // ⚡ NO destinatarioId si tu schema es `destinatario`
createdAt: nuevo.createdAt,
estado: nuevo.estado,
});
// Notificar al emisor que fue entregado
socket.emit("msg-delivered", { id: nuevo.\_id, to });
}
console.log(nuevo);

      */

// --- Socket.IO logic ---
// Responder a comentario
// router.post("/:productId/comments/:commentId/reply", async (req, res) => {
// try {
// const { text, userId } = req.body;
// const { productId, commentId } = req.params;

// if (!text || !userId) {
// return res.status(400).json({ error: "Texto y userId son requeridos" });
// }

// const comment = await Comment.findById(commentId);

// if (!comment) {
// return res.status(404).json({ error: "Comentario no encontrado" });
// }

// const newReply = {
// user: userId,
// text: text,
// date: new Date(),
// \_id: new mongoose.Types.ObjectId(),
// };

// comment.replies.push(newReply);
// await comment.save();

// // Populate para obtener datos del usuario
// const populatedComment = await Comment.findById(commentId)
// .populate({
// path: "replies.user",
// select: "username avatarImage",
// model: "User",
// })
// .populate({
// path: "user",
// select: "username avatarImage",
// model: "User",
// });

// const updatedReply = populatedComment.replies.find(
// (r) => r.\_id.toString() === newReply.\_id.toString()
// );

// // Socket.IO
// if (io) {
// io.to(`product-${productId}`).emit("comment-reply-added", {
// productId,
// commentId,
// reply: {
// id: updatedReply.\_id,
// userId: updatedReply.user?.\_id || userId,
// userName: updatedReply.user?.username || "Usuario",
// userAvatar: updatedReply.user?.avatarImage || "",
// date: updatedReply.date.toISOString().split("T")[0],
// text: updatedReply.text,
// },
// });
// }

// res.json({ success: true, reply: newReply });
// } catch (error) {
// console.error("Error en POST /reply:", error);
// res.status(500).json({ error: "Error al agregar respuesta" });
// }
// });

// 🔥 MODIFICA LA RUTA DE REPLY PARA EVITAR DUPLICADOS // Verificar que pertenezca al producto
// if (review.product.toString() !== req.params.productId) {
// return res
// .status(400)
// .json({ error: "La reseña no pertenece a este producto" });
// }

    //   const index = review.likedBy.indexOf(userId);
    //   if (index === -1) {
    //     review.likes++;
    //     review.likedBy.push(userId);
    //   } else {
    //     review.likes--;
    //     review.likedBy.splice(index, 1);
    //   }

    //   await review.save();

    //   // Socket.IO
    //   if (req.io) {
    //     req.io.to(`product-${req.params.productId}`).emit("review-liked", {
    //       productId: req.params.productId,
    //       reviewId: review._id,
    //       likes: review.likes,
    //     });
    //   }

    //   res.json({ success: true, likes: review.likes });// Responder a comentario

// const handleReplyToComment = async (commentId, replyText) => {
// if (!selectedProduct || !replyText.trim()) return;

// if (!requireLogin("responder a comentarios")) return;

// const productId = selectedProduct._id || `static_${selectedProduct.id}`;

// try {
// const tempReply = {
// id: Date.now().toString(),
// userId: userId,
// userName: userInfo?.username || "Tú",
// userAvatar: userInfo?.avatarImage || generateAvatar(userId),
// date: new Date().toISOString().split("T")[0],
// text: replyText,
// };

// // 🔥 2. Actualizar estado local
// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId]?.map((comment) => {
// if (comment.id === commentId) {
// return {
// ...comment,
// replies: [...(comment.replies || []), tempReply],
// };
// }
// return comment;
// }),
// }));

// // 🔥 3. Emitir Socket.IO
// if (socketInstance) {
// socketInstance.emit("reply-comment", {
// productId,
// commentId,
// text: replyText,
// userId,
// });
// }

// const response = await axios.post(
// `http://localhost:3005/api/products/${productId}/comments/${commentId}/reply`,
// {
// text: replyText,
// userId: userId,
// }
// );
// if (response.data.success) {
// // Actualizar el estado local
// const newReply = {
// id: response.data.reply.\_id,
// userId: userId,
// userName: "Tú", // Podrías obtener el nombre real del usuario
// userAvatar: "https://i.pravatar.cc/150?img=7",
// date: new Date().toISOString().split("T")[0],
// text: replyText,
// };

// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId].map((comment) =>
// comment.id === commentId
// ? {
// ...comment,
// replies: [...(comment.replies || []), newReply],
// }
// : comment
// ),
// }));

// setReplyingToCommentId(null);
// setReplyText("");
// toast.success("Respuesta publicada");
// }
// } catch (error) {
// console.error("Error al responder:", error);
// toast.error("Error al publicar respuesta");
// }
// };
// const handleReplyToComment = async (commentId, replyText) => {
// if (!selectedProduct || !replyText.trim()) return;
// if (!requireLogin("responder a comentarios")) return;

// const productId = selectedProduct._id || `static_${selectedProduct.id}`;

// // 🔥 1. ID TEMPORAL ÚNICO
// const tempReplyId = `temp_${Date.now()}_${Math.random()
  //     .toString(36)
  //     .substr(2, 9)}`;

// // 🔥 2. CREAR RESPUESTA TEMPORAL LOCALMENTE (para feedback inmediato)
// const tempReply = {
// id: tempReplyId,
// userId: userId,
// userName: userInfo?.username || "Tú",
// userAvatar: userInfo?.avatarImage || generateAvatar(userId),
// date: new Date().toISOString().split("T")[0],
// text: replyText,
// isTemp: true, // 🔥 Marcar como temporal
// };

// // 🔥 3. ACTUALIZAR ESTADO LOCAL INMEDIATAMENTE
// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId]?.map((comment) => {
// if (comment.id === commentId) {
// return {
// ...comment,
// replies: [...(comment.replies || []), tempReply],
// };
// }
// return comment;
// }),
// }));

// // 🔥 4. LIMPIAR FORMULARIO INMEDIATAMENTE
// setReplyingToCommentId(null);
// setReplyText("");

// try {
// // 🔥 5. EMITIR SOCKET.IO (con ID temporal para evitar duplicados)
// if (socketInstance) {
// socketInstance.emit("reply-comment", {
// productId,
// commentId,
// text: replyText,
// userId,
// });
// }

// // 🔥 6. PETICIÓN HTTP EN SEGUNDO PLANO (sin bloquear UI)
// setTimeout(async () => {
// try {
// const response = await axios.post(
// `http://localhost:3005/api/products/${productId}/comments/${commentId}/reply`,
// {
// text: replyText,
// userId: userId,
// }
// );

// if (response.data.success) {
// // 🔥 7. REMOVER LA RESPUESTA TEMPORAL CUANDO LLEGA LA REAL
// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId]?.map((comment) => {
// if (comment.id === commentId) {
// return {
// ...comment,
// replies: comment.replies.filter(
// (r) => r.id !== tempReplyId
// ),
// };
// }
// return comment;
// }),
// }));

// // Socket.io emitirá la respuesta real automáticamente
// toast.success("Respuesta publicada");
// }
// } catch (apiError) {
// console.warn("⚠️ Error en API de respuesta:", apiError.message);

// // Si falla la API, mantener la respuesta temporal como definitiva
// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId]?.map((comment) => {
// if (comment.id === commentId) {
// return {
// ...comment,
// replies: comment.replies.map((r) =>
// r.id === tempReplyId ? { ...r, isTemp: false } : r
// ),
// };
// }
// return comment;
// }),
// }));

// toast.info("Respuesta publicada (modo offline)");
// }
// }, 0);
// } catch (error) {
// console.error("❌ Error en handleReplyToComment:", error);

// // 🔥 8. SI HAY ERROR, ELIMINAR LA RESPUESTA TEMPORAL
// setProductComments((prev) => ({
// ...prev,
// [productId]: prev[productId]?.map((comment) => {
// if (comment.id === commentId) {
// return {
// ...comment,
// replies: comment.replies.filter((r) => r.id !== tempReplyId),
// };
// }
// return comment;useEffect(() => {
const obtenerUserIdCorrecto = () => {
// 1. Obtener email activo de sessionStorage
const activeUser = sessionStorage.getItem("activeUser");

      if (activeUser) {
        // 2. Obtener userId almacenado con ese email
        const storedUserId = sessionStorage.getItem(`userId_${activeUser}`);

        if (storedUserId) {
          console.log("✅ userId obtenido de sessionStorage:", storedUserId);
          setUserId(storedUserId);
          return;
        }
      }

      // 3. Si no hay en sessionStorage, intentar localStorage (viejo método)
      const token = localStorage.getItem("token");
      if (token) {
        // Verificar si es un token JWT o un userId
        if (token.includes(".")) {
          // Es un token JWT, extraer el userId
          try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            if (payload.id) {
              console.log("✅ userId extraído de token JWT:", payload.id);
              setUserId(payload.id);
              return;
            }
          } catch (e) {
            console.error("Error parseando token:", e);
          }
        } else {
          // Asumir que es un userId directo
          console.log("⚠️ Usando token como userId (método antiguo):", token);
          setUserId(token);
        }
      }

      // 4. Si no hay nada, loguear error
      console.warn("❌ No se pudo obtener userId");
    };

    obtenerUserIdCorrecto();

}, []);
return {
\_id: review.\_id,
id: review.\_id.toString(),
userId: review.user.\_id,
userName: review.user.username || "Usuario",
userAvatar: review.user.avatarImage || "",
rating: review.rating,
date: review.date.toISOString().split("T")[0],
text: review.text || "",
likes: review.likes || 0, <div className="space-y-6">
{(() => {
const comments =
productComments[
selectedProduct._id ||
`static_${selectedProduct.id}`
] || [];

                          // 🔥 FILTRAR COMENTARIOS VÁLIDOS
                          const validComments = comments.filter(
                            (comment) =>
                              comment &&
                              typeof comment === "object" &&
                              comment.text != null
                          );

                          return validComments.map((comment) => (
                            <div
                              key={comment.id || comment._id}
                              className="bg-gray-50 rounded-xl p-5"
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={
                                      // 🔥 VALIDACIÓN SEGURA PARA userAvatar
                                      comment.userAvatar &&
                                      typeof comment.userAvatar === "string"
                                        ? comment.userAvatar
                                        : generateAvatar(
                                            comment.userId || "default"
                                          )
                                    }
                                    alt={comment.userName || "Usuario"}
                                    className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                                    onError={(e) => {
                                      e.target.src = generateAvatar("default");
                                    }}
                                  />
                                  <div>
                                    <div className="font-medium text-gray-800">
                                      {comment.userName || "Usuario"}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {comment.date
                                        ? new Date(
                                            comment.date
                                          ).toLocaleDateString("es-ES", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                          })
                                        : "Fecha no disponible"}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3">
                                  {/* Botón de like con mejor feedback visual */}
                                  <button
                                    onClick={() =>
                                      handleLikeComment(comment.id)
                                    }
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                      comment.isLiked ||
                                      comment.likedBy?.includes(userId)
                                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-sm"
                                    }`}
                                  >
                                    <motion.div
                                      animate={
                                        comment.isLiked ||
                                        comment.likedBy?.includes(userId)
                                          ? {
                                              scale: [1, 1.3, 1],
                                              rotate: [0, 10, -10, 0],
                                            }
                                          : {}
                                      }
                                      transition={{ duration: 0.3 }}
                                    >
                                      <ThumbsUp
                                        size={16}
                                        className={
                                          comment.isLiked ||
                                          comment.likedBy?.includes(userId)
                                            ? "fill-white"
                                            : ""
                                        }
                                      />
                                    </motion.div>
                                    <span className="font-medium text-sm">
                                      {comment.likes || 0}
                                    </span>
                                  </button>

                                  {/* Botones de edición/eliminación solo para el usuario dueño */}
                                  {comment.userId === userId && (
                                    <div className="flex gap-1">
                                      {editingCommentId === comment.id ? (
                                        <>
                                          <button
                                            onClick={handleSaveEdit}
                                            className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition"
                                          >
                                            Guardar
                                          </button>
                                          <button
                                            onClick={handleCancelEdit}
                                            className="px-3 py-1.5 bg-gray-500 text-white rounded-lg text-sm hover:bg-gray-600 transition"
                                          >
                                            Cancelar
                                          </button>
                                        </>
                                      ) : (
                                        <>
                                          <button
                                            onClick={() =>
                                              handleEditComment(comment.id)
                                            }
                                            className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                                          >
                                            <Edit2 size={16} />
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleDeleteComment(comment.id)
                                            }
                                            className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                                          >
                                            <Trash2 size={16} />
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Contenido del comentario */}
                              {editingCommentId === comment.id ? (
                                <textarea
                                  value={editCommentText}
                                  onChange={(e) =>
                                    setEditCommentText(e.target.value)
                                  }
                                  className="w-full p-3 border rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  rows={3}
                                  autoFocus
                                />
                              ) : (
                                <p className="text-gray-700 mb-3 whitespace-pre-wrap">
                                  {comment.text}
                                </p>
                              )}

                              {/* Respuestas */}
                              {/* Botón para responder */}
                              <button
                                onClick={() =>
                                  setReplyingToCommentId(
                                    replyingToCommentId === comment.id
                                      ? null
                                      : comment.id
                                  )
                                }
                                className="text-sm text-blue-600 hover:text-blue-800 mb-2"
                              >
                                {replyingToCommentId === comment.id
                                  ? "Cancelar"
                                  : "Responder"}
                              </button>

                              {/* Formulario para responder */}
                              {replyingToCommentId === comment.id && (
                                <div className="ml-8 mt-3">
                                  <textarea
                                    value={replyText}
                                    onChange={(e) =>
                                      setReplyText(e.target.value)
                                    }
                                    placeholder="Escribe tu respuesta..."
                                    className="w-full p-3 border rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    rows={2}
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button
                                      onClick={() => {
                                        setReplyingToCommentId(null);
                                        setReplyText("");
                                      }}
                                      className="px-3 py-1 text-gray-600 hover:text-gray-800"
                                    >
                                      Cancelar
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleReplyToComment(
                                          comment.id,
                                          replyText
                                        )
                                      }
                                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                    >
                                      Publicar respuesta
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* Respuestas existentes - CON VALIDACIÓN */}
                              {comment.replies &&
                                comment.replies.length > 0 && (
                                  <div className="ml-12 mt-4 space-y-4">
                                    {comment.replies
                                      .filter(
                                        (reply) => reply && reply.text != null
                                      )
                                      .map((reply) => (
                                        <div
                                          key={reply.id}
                                          className={`bg-white rounded-lg p-4 ${
                                            reply.isTemp
                                              ? "opacity-70 border-dashed border-2 border-gray-300"
                                              : ""
                                          }`}
                                        >
                                          {reply.isTemp && (
                                            <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                                              Publicando...
                                            </div>
                                          )}
                                          <div className="flex items-center gap-3 mb-2">
                                            <img
                                              src={
                                                // 🔥 VALIDACIÓN SEGURA PARA userAvatar EN RESPUESTAS
                                                reply.userAvatar &&
                                                typeof reply.userAvatar ===
                                                  "string"
                                                  ? reply.userAvatar
                                                  : generateAvatar(
                                                      reply.userId || "default"
                                                    )
                                              }
                                              alt={reply.userName || "Usuario"}
                                              className="w-8 h-8 rounded-full"
                                              onError={(e) => {
                                                e.target.src =
                                                  generateAvatar("default");
                                              }}
                                            />
                                            <div>
                                              <div className="font-medium">
                                                {reply.userName || "Usuario"}
                                              </div>
                                              <div className="text-sm text-gray-500">
                                                {reply.date ||
                                                  "Fecha no disponible"}
                                              </div>
                                            </div>
                                          </div>
                                          <p className="text-gray-700">
                                            {reply.text}
                                          </p>
                                        </div>
                                      ))}
                                  </div>
                                )}
                            </div>
                          ));
                        })()}
                      </div>

router.post("/:productId/comments", async (req, res) => {
try {
const { productId } = req.params;
const { userId } = req.query; // Para verificar likes

    console.log("🔍 Buscando comentarios para producto:", productId);

    if (!text || !user) {
      return res.status(400).json({
        error: "Texto y usuario (user) son requeridos",
      });
    }

    const producto = await Producto.findById(req.params.productId);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    const nuevoComment = new Comment({
      product: req.params.productId,
      user: user, // 🔥 Usar el ObjectId directamente
      text: text,
      date: new Date(),
      replies: [],
      likes: 0,
      likedBy: [],
    });

    await nuevoComment.save();

    // Populate para obtener datos del usuario (igual que reseñas)
    const commentConUser = await Comment.findById(nuevoComment._id).populate({
      path: "user",
      select: "username avatarImage",
      model: "User",
    });

    // Formatear respuesta igual que reseñas
    const formattedComment = {
      _id: commentConUser._id,
      id: commentConUser._id.toString(),
      userId: commentConUser.user?._id || user,
      userName: commentConUser.user?.username || "Usuario",
      userAvatar: commentConUser.user?.avatarImage || generateAvatar(user),
      date: commentConUser.date.toISOString().split("T")[0],
      text: commentConUser.text,
      likes: 0,
      likedBy: [],
      isLiked: false,
      replies: [],
    };

    // Socket.IO
    if (io) {
      io.to(`product-${req.params.productId}`).emit("new-comment", {
        productId: req.params.productId,
        comment: formattedComment,
      });
    }

    res.json({
      success: true,
      comment: formattedComment,
      message: "Comentario agregado exitosamente",
    });

} catch (error) {
console.error("Error en POST /comments:", error);
res.status(500).json({
error: "Error al agregar comentario",
details: error.message,
});
}
});router.get("/:productId/reviews", async (req, res) => {
try {
const { productId } = req.params;
const { userId } = req.query;
console.log("🔍 Buscando reseñas para producto:", productId);

    // Verificar que el producto exista

    const producto = await Producto.findById(productId);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    // Buscar reseñas asociadas a este producto
    const reviews = await Review.find({ product: productId })
      .populate({
        path: "user",
        select: "username email avatarImage",
        model: "User",
      })
      .sort({ date: -1 });

    console.log("✅ Reseñas encontradas:", reviews.length);

    // Formatear las reseñas con valores por defecto si user es null
    const formattedReviews = reviews.map((review) => {
      // Si el usuario no existe o populate falló
      if (!review.user) {
        console.warn(
          `⚠️ Reseña ${review._id} sin usuario, usando valores por defecto`
        );
        // Verificar si el usuario actual dio like
        const userLiked =
          userId &&
          review.likedBy?.some((id) => id.toString() === userId.toString());

        return {
          _id: review._id,
          id: review._id.toString(),
          userId: review.user?._id?.toString() || review.user?.toString(),
          userName: review.user?.username || "Usuario",
          userAvatar:
            review.user?.avatarImage ||
            generateAvatar(review.user?._id || "default"),
          rating: review.rating,
          date:
            review.date?.toISOString().split("T")[0] ||
            new Date().toISOString().split("T")[0],
          text: review.text || "",
          likes: review.likes || 0,
          likedBy: review.likedBy?.map((id) => id.toString()) || [],
          isLiked: !!userLiked,
        };
      }
    });

    res.json(formattedReviews);

} catch (error) {
console.error("🔥 ERROR en GET /reviews:", error);
res.status(500).json({
error: "Error interno del servidor",
message: error.message,
});
}
});router.post("/:productId/reviews", async (req, res) => {
try {
console.log(
"📝 Intentando agregar reseña para producto:",
req.params.productId
);
console.log("Datos recibidos:", req.body);

    const { productId } = req.params;
    const { rating, text, userId } = req.body;

    // Validaciones
    if (!rating || !userId) {
      return res.status(400).json({
        error: "Datos incompletos",
        required: ["rating", "userId"],
      });
    }

    // Verificar que el producto exista
    const producto = await Producto.findById(productId);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    const existingReview = await Review.findOne({
      product: productId,
      user: userId,
    });

    if (existingReview) {
      return res.status(400).json({
        error: "Ya has publicado una reseña para este producto",
      });
    }

    // Crear nueva reseña

    const nuevaReview = new Review({
      product: productId,
      user: userId,
      rating: parseInt(rating),
      text: text || "",
      date: new Date(),
      likes: 0,
      likedBy: [],
    });

    await nuevaReview.save();

    console.log("💾 Reseña guardada exitosamente:", nuevaReview._id);

    // Emitir evento Socket.IO

    const reviewConUser = await Review.findById(nuevaReview._id).populate({
      path: "user",
      select: "username avatarImage",
      model: "User",
    });

    const reviewToEmit = {
      _id: reviewConUser._id,
      id: reviewConUser._id.toString(),
      userId: reviewConUser.user?._id?.toString() || userId,
      userName: reviewConUser.user?.username || "Usuario",
      userAvatar: reviewConUser.user?.avatarImage || generateAvatar(userId),
      rating: reviewConUser.rating,
      date: reviewConUser.date.toISOString().split("T")[0],
      text: reviewConUser.text || "",
      likes: 0,
      likedBy: [],
      isLiked: false,
    };

    if (io) {
      io.to(`product-${productId}`).emit("new-review", {
        productId,
        review: reviewToEmit,
      });
      console.log("📡 Evento Socket.IO emitido para nueva reseña");
    }

    res.json({
      success: true,
      review: nuevaReview,
      message: "Reseña agregada exitosamente",
    });

} catch (error) {
console.error("🔥 ERROR en POST /reviews:", error);
res.status(500).json({
error: "Error al agregar reseña",
message: error.message,
});
}
});router.get("/:productId/comments", async (req, res) => {
try {
const producto = await Producto.findById(req.params.productId);
if (!producto) {
return res.status(404).json({ error: "Producto no encontrado" });
}

    const comments = await Comment.find({ product: req.params.productId })
      .populate({
        path: "user",
        select: "username avatarImage",
        model: "User",
      })
      .populate({
        path: "replies.user",
        select: "username avatarImage",
        model: "User",
      })
      .sort({ date: -1 });

    // Formatear comentarios con valores seguros
    const formattedComments = comments.map((comment) => {
      // Usuario principal
      const user = comment.user
        ? {
            _id: comment.user._id,
            username: comment.user.username || "Usuario",
            avatarImage:
              comment.user.avatarImage || generateAvatar(comment.user._id),
          }
        : {
            _id: "usuario_desconocido",
            username: "Usuario",
            avatarImage: generateAvatar("default"),
          };

      const formattedReplies = (comment.replies || []).map((reply) => {
        const replyUser = reply.user
          ? {
              _id: reply.user._id,
              username: reply.user.username || "Usuario",
              avatarImage:
                reply.user.avatarImage || generateAvatar(reply.user._id),
            }
          : {
              _id: "unknown",
              username: "Usuario",
              avatarImage: generateAvatar("default"),
            };
        return {
          id: reply._id,
          userId: replyUser._id,
          userName: replyUser.username,
          userAvatar: replyUser.avatarImage,
          date: reply.date
            ? reply.date.toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0],
          text: reply.text,
        };
      });

      return {
        _id: comment._id,
        id: comment._id.toString(),
        userId: user._id,
        userName: user.username,
        userAvatar: user.avatarImage,
        date: comment.date
          ? comment.date.toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        text: comment.text,
        likes: comment.likes || 0,
        likedBy: comment.likedBy || [],
        replies: formattedReplies,
      };
    });

    res.json(formattedComments);

} catch (error) {
console.error("Error en GET /comments:", error);
res.status(500).json({ error: "Error interno del servidor" });
}
});
router.post("/:productId/comments", async (req, res) => {
try {
const { text, user } = req.body; // 🔥 Recibir 'user' no 'userId'

    if (!text || !user) {
      return res.status(400).json({
        error: "Texto y usuario (user) son requeridos",
      });
    }

    const producto = await Producto.findById(req.params.productId);
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    const nuevoComment = new Comment({
      product: req.params.productId,
      user: user, // 🔥 Usar el ObjectId directamente
      text: text,
      date: new Date(),
      replies: [],
      likes: 0,
      likedBy: [],
    });

    await nuevoComment.save();

    // Populate para obtener datos del usuario (igual que reseñas)
    const commentConUser = await Comment.findById(nuevoComment._id).populate({
      path: "user",
      select: "username avatarImage",
      model: "User",
    });

    // Formatear respuesta igual que reseñas
    const formattedComment = {
      _id: commentConUser._id,
      id: commentConUser._id.toString(),
      userId: commentConUser.user?._id || user,
      userName: commentConUser.user?.username || "Usuario",
      userAvatar: commentConUser.user?.avatarImage || generateAvatar(user),
      date: commentConUser.date.toISOString().split("T")[0],
      text: commentConUser.text,
      likes: 0,
      likedBy: [],
      isLiked: false,
      replies: [],
    };

    // Socket.IO
    if (io) {
      io.to(`product-${req.params.productId}`).emit("new-comment", {
        productId: req.params.productId,
        comment: formattedComment,
      });
    }

    res.json({
      success: true,
      comment: formattedComment,
      message: "Comentario agregado exitosamente",
    });

} catch (error) {
console.error("Error en POST /comments:", error);
res.status(500).json({
error: "Error al agregar comentario",
details: error.message,
});
}
});
// Convertir likedBy a array de strings para comparación
likedBy: review.likedBy?.map((id) => id.toString()) || [],
isLiked: req.query.userId
? review.likedBy?.some((id) => id.toString() === req.query.userId)
: false,
};
// }),
// }));

// toast.error("Error al publicar la respuesta");
// }
// };

}, [selectedProduct]);
