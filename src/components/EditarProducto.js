import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

export default function EditarProducto() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [producto, setProducto] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    categoria: "",
    imagen: "",
  });
  const [categorias, setCategorias] = useState([]);
  const [preview, setPreview] = useState(null);
  const [archivo, setArchivo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Función para obtener token
  const getAuthToken = () => {
    const activeUser = sessionStorage.getItem("activeUser");
    if (activeUser) {
      const tokenKey = `token_${activeUser}`;
      const token = sessionStorage.getItem(tokenKey);
      if (token) return token;
    }
    return localStorage.getItem("token") || "";
  };

  // 🔹 Cargar producto existente Y categorías
  useEffect(() => {
    const fetchProducto = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = getAuthToken();

        if (!token) {
          Swal.fire("Error", "No hay token de autenticación", "error");
          navigate("/login");
          return;
        }

        console.log("📦 Token encontrado:", token.substring(0, 20) + "...");

        // 1. CARGAR CATEGORÍAS primero
        console.log("📦 Cargando categorías...");
        try {
          const categoriasRes = await axios.get(
            "http://localhost:3005/api/categorias",
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setCategorias(categoriasRes.data.categorias || []);
          console.log(
            `✅ ${
              categoriasRes.data.categorias?.length || 0
            } categorías cargadas`
          );
        } catch (catErr) {
          console.error("❌ Error cargando categorías:", catErr);
        }

        // 2. CARGAR PRODUCTO
        console.log(`📦 Cargando producto con ID: ${id}...`);
        const url = `http://localhost:3005/api/users/productos/${id}`;
        console.log("📡 URL de petición:", url);

        const res = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        console.log("✅ Respuesta del servidor:", res.data);

        const prod = res.data.producto || res.data;
        console.log("📊 Producto cargado:", prod);

        // Manejar categoría
        let categoriaId = "";
        if (prod.categoria) {
          if (typeof prod.categoria === "object" && prod.categoria._id) {
            categoriaId = prod.categoria._id;
          } else if (typeof prod.categoria === "string") {
            categoriaId = prod.categoria;
          }
        }

        setProducto({
          nombre: prod.nombre || "",
          descripcion: prod.descripcion || "",
          precio: prod.precio ?? "",
          stock: prod.stock ?? "",
          categoria: categoriaId,
          imagen: prod.imagen || "",
        });

        // Manejar imagen
        if (prod.imagen) {
          let imagenUrl = prod.imagen;
          // Si no es una URL completa
          if (!imagenUrl.startsWith("http")) {
            // Si es una ruta de Cloudinary
            if (imagenUrl.includes("cloudinary.com")) {
              // Ya es una URL completa de Cloudinary
              imagenUrl = imagenUrl;
            } else if (imagenUrl.startsWith("uploads/")) {
              // Ruta local
              imagenUrl = `http://localhost:3005/${imagenUrl}`;
            } else {
              // Ruta relativa
              imagenUrl = `http://localhost:3005/uploads/${imagenUrl}`;
            }
          }
          console.log("🖼️ URL de imagen:", imagenUrl);
          setPreview(imagenUrl);
        }
      } catch (err) {
        console.error("❌ Error cargando producto:", err);

        // Mostrar detalles del error
        console.error("📌 Estado:", err.response?.status);
        console.error("📌 Datos:", err.response?.data);
        console.error("📌 Headers:", err.response?.headers);

        setError({
          message: err.response?.data?.message || err.message,
          status: err.response?.status,
        });

        Swal.fire({
          title: "Error",
          text:
            err.response?.data?.message ||
            "No se pudo cargar la información del producto",
          icon: "error",
          confirmButtonText: "Aceptar",
        }).then(() => {
          navigate("/admin/productos");
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProducto();
  }, [id, navigate]);

  // 🔹 Manejar inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProducto((prev) => ({
      ...prev,
      [name]: ["precio", "stock"].includes(name)
        ? value === ""
          ? ""
          : Number(value)
        : value.trim(),
    }));
  };

  // 🔹 Manejar cambio de imagen
  const handleImagen = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const extensiones = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
    const nombre = file.name.toLowerCase();

    if (!extensiones.some((ext) => nombre.endsWith(ext))) {
      Swal.fire(
        "Error",
        "Formato de imagen no permitido. Use JPG, PNG, WEBP o GIF",
        "error"
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire("Error", "La imagen no debe superar los 5 MB", "error");
      return;
    }

    setArchivo(file);
    setPreview(URL.createObjectURL(file));
  };

  // 🔹 Validar campos
  const validar = () => {
    if (!producto.nombre.trim()) {
      Swal.fire("Error", "El nombre es obligatorio", "warning");
      return false;
    }

    if (!producto.descripcion.trim()) {
      Swal.fire("Error", "La descripción es obligatoria", "warning");
      return false;
    }

    if (!producto.precio || producto.precio <= 0) {
      Swal.fire("Error", "El precio debe ser mayor a 0", "error");
      return false;
    }

    if (producto.stock === "" || producto.stock < 0) {
      Swal.fire("Error", "El stock no puede ser negativo", "error");
      return false;
    }

    if (!producto.categoria) {
      Swal.fire("Error", "Selecciona una categoría", "error");
      return false;
    }

    return true;
  };

  // 🔹 Enviar actualización
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    try {
      const token = getAuthToken();

      const formData = new FormData();
      formData.append("nombre", producto.nombre.trim());
      formData.append("descripcion", producto.descripcion.trim());
      formData.append("precio", Number(producto.precio));
      formData.append("stock", Number(producto.stock));
      formData.append("categoria", producto.categoria);

      if (archivo) {
        formData.append("imagen", archivo);
      }

      console.log("🔄 Enviando actualización...");
      const url = `http://localhost:3005/api/users/productos/${id}`;
      console.log("📡 URL:", url);

      const res = await axios.put(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("✅ Producto actualizado:", res.data);

      Swal.fire({
        title: "¡Éxito!",
        text: "Producto actualizado correctamente",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });

      setTimeout(() => {
        navigate("/admin/productos");
      }, 1600);
    } catch (err) {
      console.error("❌ Error actualizando producto:", err);
      console.error("📌 Detalles:", err.response?.data);

      if (err.response?.status === 401) {
        Swal.fire(
          "Sesión expirada",
          "Por favor inicia sesión nuevamente",
          "error"
        );
        navigate("/login");
      } else {
        Swal.fire(
          "Error",
          err.response?.data?.message || "No se pudo actualizar el producto",
          "error"
        );
      }
    }
  };

  // 🔹 Verificar si existe endpoint para obtener producto por ID
  const verificarEndpoints = async () => {
    try {
      const token = getAuthToken();
      console.log("🔍 Verificando endpoints disponibles...");

      // Intentar diferentes endpoints
      const endpoints = [
        `http://localhost:3005/api/users/productos/${id}`,
        `http://localhost:3005/api/users/producto/${id}`,
        `http://localhost:3005/api/productos/${id}`,
        `http://localhost:3005/api/producto/${id}`,
      ];

      for (const endpoint of endpoints) {
        try {
          console.log(`🔍 Probando: ${endpoint}`);
          const test = await axios.get(endpoint, {
            headers: { Authorization: `Bearer ${token}` },
          });
          console.log(`✅ Endpoint funcionando: ${endpoint}`);
          console.log("📊 Respuesta:", test.data);
          return endpoint;
        } catch (err) {
          console.log(`❌ ${endpoint}: ${err.response?.status || err.message}`);
        }
      }
    } catch (err) {
      console.error("❌ Error verificando endpoints:", err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-sm border text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Cargando producto...</p>
        <button
          onClick={verificarEndpoints}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg"
        >
          Verificar endpoints
        </button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-sm border">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600">
            Error al cargar el producto
          </h2>
          <p className="mt-2 text-gray-700">ID: {id}</p>
          <p className="mt-2 text-gray-700">Estado: {error.status}</p>
          <p className="mt-2 text-gray-700">Mensaje: {error.message}</p>

          <div className="mt-6 space-y-3">
            <button
              onClick={() => navigate("/admin/productos")}
              className="w-full px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg"
            >
              Volver a Productos
            </button>
            <button
              onClick={verificarEndpoints}
              className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
            >
              Verificar endpoints disponibles
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Editar Producto</h1>
        <p className="text-gray-600">
          Modifica la información del producto seleccionado.
        </p>
        <p className="text-sm text-gray-500 mt-1">
          ID: <code className="bg-gray-100 px-2 py-1 rounded">{id}</code>
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del producto *
          </label>
          <input
            type="text"
            name="nombre"
            value={producto.nombre}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            required
            placeholder="Ej: Camiseta de algodón"
          />
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descripción *
          </label>
          <textarea
            name="descripcion"
            rows={3}
            value={producto.descripcion}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            required
            placeholder="Describe el producto..."
          ></textarea>
        </div>

        {/* Precio y stock */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Precio (S/) *
            </label>
            <input
              type="number"
              name="precio"
              min="0.01"
              step="0.01"
              value={producto.precio}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              required
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stock disponible *
            </label>
            <input
              type="number"
              name="stock"
              min="0"
              value={producto.stock}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              required
              placeholder="0"
            />
          </div>
        </div>

        {/* Categoría */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoría *
          </label>
          <select
            name="categoria"
            value={producto.categoria}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            required
          >
            <option value="">Selecciona una categoría</option>
            {categorias.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.icono || "📦"} {cat.nombre}
              </option>
            ))}
          </select>

          {/* Mostrar la categoría actual */}
          {producto.categoria && (
            <div className="mt-2 text-sm text-gray-600">
              <span className="font-medium">Categoría seleccionada: </span>
              {(() => {
                const cat = categorias.find(
                  (c) => c._id === producto.categoria
                );
                return cat ? `${cat.icono} ${cat.nombre}` : "No encontrada";
              })()}
            </div>
          )}
        </div>

        {/* Imagen */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Imagen del producto
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImagen}
            className="w-full text-sm text-gray-700 border border-gray-300 rounded-lg cursor-pointer focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-yellow-500 file:text-white hover:file:bg-yellow-600"
          />
          <p className="text-xs text-gray-500 mt-1">
            Formatos: JPG, PNG, WEBP, GIF. Máx 5MB
          </p>

          {/* Vista previa */}
          {preview && (
            <div className="mt-3">
              <p className="text-sm text-gray-600">Vista previa:</p>
              <div className="flex items-start gap-4 mt-2">
                <img
                  src={preview}
                  alt="Vista previa"
                  className="w-40 h-40 object-cover rounded-lg border"
                  onError={(e) => {
                    console.error("❌ Error cargando imagen:", e);
                    e.target.src =
                      "https://via.placeholder.com/160x160?text=Imagen+no+disponible";
                  }}
                />
                <div className="text-sm text-gray-500">
                  <p>
                    {archivo ? "Imagen nueva seleccionada" : "Imagen actual"}
                  </p>
                  {archivo && (
                    <>
                      <p className="mt-1">Nombre: {archivo.name}</p>
                      <p>
                        Tamaño: {(archivo.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Botones */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate("/admin/productos")}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium"
          >
            Actualizar producto
          </button>
        </div>
      </form>
    </div>
  );
}
