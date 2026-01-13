import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function NuevoProducto() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    categoria: "",
    imagen: null,
  });

  const [errors, setErrors] = useState({}); // Errores por campo
  const [categorias, setCategorias] = useState([]);
  const [loadingCategorias, setLoadingCategorias] = useState(true);

  const prohibitedWords = ["malo", "prohibido", "negativo"];

  const getAuthToken = () => {
    const activeUser = sessionStorage.getItem("activeUser");
    if (activeUser) {
      const tokenKey = `token_${activeUser}`;
      const token = sessionStorage.getItem(tokenKey);
      if (token) return token;
    }
    return localStorage.getItem("token") || "";
  };

  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        setLoadingCategorias(true);
        const token = getAuthToken();

        const res = await axios.get("http://localhost:3005/api/categorias", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        console.log("Categorías cargadas:", res.data.categorias);

        setCategorias(res.data.categorias || []);
      } catch (error) {
        console.error("Error cargando categorías:", error);
      }
    };
    cargarCategorias();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    if (typeof newValue === "string") {
      newValue = newValue.trimStart().trimEnd();
      if (name === "nombre") newValue = newValue.toUpperCase();
      if (name === "descripcion") newValue = newValue.toLowerCase();
    }

    setForm((prev) => ({ ...prev, [name]: newValue }));
    setErrors((prev) => ({ ...prev, [name]: null })); // Limpiar error al escribir
  };

  const handleSelectImage = async () => {
    const { value: file } = await Swal.fire({
      title: "Selecciona una imagen",
      input: "file",
      inputAttributes: { accept: "image/*", "aria-label": "Sube la imagen" },
    });

    if (!file) Swal.fire("Error", "No se seleccionó ningún archivo", "error");

    if (!file.type.startsWith("image/")) {
      return Swal.fire("Error", "El archivo debe ser una imagen", "error");
    }

    if (file.size > 5 * 1024 * 1024) {
      return Swal.fire(
        "Error",
        "La imagen es demasiado grande (máx 5MB)",
        "error"
      );
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      Swal.fire({
        title: "Imagen subida",
        imageUrl: e.target.result,
        imageAlt: "Imagen del producto",
      });
    };
    reader.readAsDataURL(file);
    setForm((prev) => ({ ...prev, imagen: file }));
    setErrors((prev) => ({ ...prev, imagen: null }));
  };

  // const validateForm = () => {
  //   const newErrors = {};
  //   const values = Object.values(form);

  //   // Campos vacíos
  //   // Object.entries(form).forEach(([key, val]) => {
  //   //   if (val === "" || val === null) newErrors[key] = "Campo obligatorio";
  //   // });

  //   const emptyFields = Object.entries(form)
  //     .filter(([_, val]) => val === "" || val === null)
  //     .map(([key]) => key);

  //   if (emptyFields.length > 0) {
  //     return Swal.fire(
  //       "Error",
  //       `Completa todos los campos antes de guardar: ${emptyFields.join(", ")}`,
  //       "error"
  //     ).then(() => false);
  //   }

  //   // Precio y stock
  //   // if (form.precio !== "" && Number(form.precio) <= 0)
  //   //   newErrors.precio = "Precio debe ser mayor que 0";
  //   // if (form.stock !== "" && Number(form.stock) < 0)
  //   //   newErrors.stock = "Stock no puede ser negativo";

  //   if (Number(form.precio) <= 0) {
  //     return Swal.fire("Error", "El precio debe ser mayor que 0", "error").then(
  //       () => false
  //     );
  //   }

  //   if (Number(form.stock) < 0) {
  //     return Swal.fire("Error", "El stock no puede ser negativo", "error").then(
  //       () => false
  //     );
  //   }

  //   // Categoría
  //   // const allowedCategories = ["ropa", "calzado", "accesorios", "otros"];
  //   // if (form.categoria && !allowedCategories.includes(form.categoria))
  //   //   newErrors.categoria = "Categoría inválida";

  //   const allowedCategories = ["ropa", "calzado", "accesorios", "otros"];
  //   if (!allowedCategories.includes(form.categoria)) {
  //     return Swal.fire("Error", "Categoría inválida", "error").then(
  //       () => false
  //     );
  //   }

  //   // Palabras prohibidas
  //   const hasProhibited = values
  //     .filter((v) => typeof v === "string")
  //     .some((text) =>
  //       prohibitedWords.some((word) => text.toLowerCase().includes(word))
  //     );
  //   if (hasProhibited) {
  //     return Swal.fire(
  //       "Error",
  //       "El formulario contiene palabras prohibidas",
  //       "error"
  //     ).then(() => false);
  //   }

  //   setErrors(newErrors);

  //   return Object.keys(newErrors).length === 0 && !hasProhibited;
  // };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   if (!validateForm()) return;

  //   try {
  //     const formData = new FormData();
  //     formData.append("nombre", form.nombre);
  //     formData.append("descripcion", form.descripcion);
  //     formData.append("precio", form.precio);
  //     formData.append("stock", form.stock);
  //     formData.append("categoria", form.categoria);

  //     const imagen = form.imagen;

  //     if (!(imagen instanceof File)) {
  //       return Swal.fire("Error", "Selecciona una imagen válida", "error");
  //     }

  //     formData.append("imagen", imagen);

  //     const response = await axios.post(
  //       "http://localhost:3005/api/users/productos",
  //       formData,
  //       { headers: { "Content-Type": "multipart/form-data" } }
  //     );

  //     console.log("Respuesta del servidor:", response.data);

  //     Swal.fire("Éxito", "Producto guardado correctamente", "success");
  //     setForm({
  //       nombre: "",
  //       descripcion: "",
  //       precio: "",
  //       stock: "",
  //       categoria: "",
  //       imagen: null,
  //     });
  //   } catch (error) {
  //     console.error("Error al guardar producto (axios error):", error);
  //     console.log("📦 Respuesta completa del servidor:", error.response?.data);
  //     Swal.fire(
  //       "Error",
  //       error.response?.data?.message || "No se pudo guardar el producto",
  //       "error"
  //     );
  //   }
  // };
  const validateForm = () => {
    const values = Object.values(form);

    // Revisar campos vacíos
    const emptyFields = Object.entries(form)
      .filter(([_, val]) => val === "" || val === null)
      .map(([key]) => key);

    if (emptyFields.length > 0) {
      Swal.fire(
        "Error",
        `Completa todos los campos antes de guardar: ${emptyFields.join(", ")}`,
        "error"
      );
      return false;
    }

    // Precio y stock
    if (Number(form.precio) <= 0) {
      Swal.fire("Error", "El precio debe ser mayor que 0", "error");
      return false;
    }

    if (Number(form.stock) < 0) {
      Swal.fire("Error", "El stock no puede ser negativo", "error");
      return false;
    }

    // Categoría

    if (!form.categoria) {
      Swal.fire("Error", "Selecciona una categoría válida", "error");
      return false;
    }

    const categoriaExiste = categorias.some(
      (cat) => cat._id === form.categoria
    );
    if (!categoriaExiste) {
      Swal.fire("Error", "La categoría seleccionada no es válida", "error");
      return false;
    }
    const prohibitedWords = ["malo", "prohibido", "negativo"];

    const hasProhibited = values
      .filter((v) => typeof v === "string")
      .some((text) =>
        prohibitedWords.some((word) => text.toLowerCase().includes(word))
      );

    if (hasProhibited) {
      Swal.fire("Error", "El formulario contiene palabras prohibidas", "error");
      return false;
    }

    // Imagen

    if (!(form.imagen instanceof File)) {
      Swal.fire("Error", "Selecciona una imagen válida", "error");
      return false;
    }

    if (!form.imagen.type.startsWith("image/")) {
      Swal.fire("Error", "El archivo debe ser una imagen", "error");
      return false;
    }

    if (form.imagen.size > 5 * 1024 * 1024) {
      Swal.fire("Error", "La imagen es demasiado grande (máx 5MB)", "error");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valid = validateForm();
    if (!valid) return;

    try {
      const token = getAuthToken();

      if (!token) {
        Swal.fire("Error", "No estás autenticado. Inicia sesión.", "error");
        navigate("/");
        return;
      }

      const formData = new FormData();
      formData.append("nombre", form.nombre);
      formData.append("descripcion", form.descripcion);
      formData.append("precio", form.precio);
      formData.append("stock", form.stock);
      formData.append("categoria", form.categoria); // ← Enviamos el ID
      formData.append("imagen", form.imagen);

      const response = await axios.post(
        "http://localhost:3005/api/users/productos",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(response);

      Swal.fire("Éxito", "Producto guardado correctamente", "success");
      setForm({
        nombre: "",
        descripcion: "",
        precio: "",
        stock: "",
        categoria: "",
        imagen: null,
      });
      setTimeout(() => {
        navigate("/admin/productos");
      }, 1500);
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "No se pudo guardar el producto",
        "error"
      );
    }
  };

  // Animación de error para inputs
  const shakeAnimation = {
    animate: { x: [0, -5, 5, -5, 5, 0] },
    transition: { duration: 0.4 },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm border"
    >
      <h1 className="text-2xl font-semibold mb-2">Nuevo Producto</h1>
      <p className="text-gray-600 mb-6">
        Agrega un nuevo producto al catálogo.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Nombre */}
        <motion.div {...(errors.nombre ? shakeAnimation : {})}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre
          </label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej: CAMISETA PREMIUM"
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.nombre ? "border-red-500" : ""
            }`}
          />
          {/* // mongo insertMany */}
          {errors.nombre && (
            <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>
          )}
        </motion.div>

        {/* Descripción */}
        <motion.div {...(errors.descripcion ? shakeAnimation : {})}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descripción
          </label>
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Describe el producto..."
            rows={3}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.descripcion ? "border-red-500" : ""
            }`}
          ></textarea>
          {errors.descripcion && (
            <p className="text-red-500 text-sm mt-1">{errors.descripcion}</p>
          )}
        </motion.div>

        {/* Precio y stock */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <motion.div {...(errors.precio ? shakeAnimation : {})}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Precio (S/)
            </label>
            <input
              type="number"
              name="precio"
              value={form.precio}
              onChange={handleChange}
              placeholder="0.00"
              min="0"
              step="0.01"
              className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.precio ? "border-red-500" : ""
              }`}
            />
            {errors.precio && (
              <p className="text-red-500 text-sm mt-1">{errors.precio}</p>
            )}
          </motion.div>

          <motion.div {...(errors.stock ? shakeAnimation : {})}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stock
            </label>
            <input
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              placeholder="Ej: 50"
              min="0"
              className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.stock ? "border-red-500" : ""
              }`}
            />
            {errors.stock && (
              <p className="text-red-500 text-sm mt-1">{errors.stock}</p>
            )}
          </motion.div>
        </div>

        {/* Categoría */}
        <motion.div {...(errors.categoria ? shakeAnimation : {})}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoría
          </label>
          <div>
            <label>Categoría *</label>
            <select
              name="categoria"
              value={form.categoria}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
              required
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.icono} {cat.nombre}
                </option>
              ))}
            </select>
          </div>
          {errors.categoria && (
            <p className="text-red-500 text-sm mt-1">{errors.categoria}</p>
          )}
        </motion.div>

        {/* Imagen */}
        <motion.div {...(errors.imagen ? shakeAnimation : {})}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Imagen
          </label>
          <button
            type="button"
            onClick={handleSelectImage}
            className={`px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg ${
              errors.imagen ? "ring-2 ring-red-500" : ""
            }`}
          >
            Seleccionar Imagen
          </button>
          {form.imagen && (
            <p className="text-sm text-gray-500 mt-1">
              Archivo seleccionado: {form.imagen.name}
            </p>
          )}
          {errors.imagen && (
            <p className="text-red-500 text-sm mt-1">{errors.imagen}</p>
          )}
        </motion.div>

        {/* Botones */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
          >
            Guardar producto
          </button>
        </div>
      </form>
    </motion.div>
  );
}
