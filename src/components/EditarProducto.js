import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

export default function EditarProducto() {
  const { id } = useParams();
  console.log(id);

  const navigate = useNavigate();

  const [producto, setProducto] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    categoria: "",
    imagen: "",
  });

  const [preview, setPreview] = useState(null); // Para mostrar imagen previa
  const [archivo, setArchivo] = useState(null); // Imagen seleccionada

  // 🔹 Cargar producto existente
  // useEffect(() => {
  //   const fetchProducto = async () => {
  //     try {
  //       const res = await axios.get(
  //         `http://localhost:3005/api/users/productos/${id}`
  //       );
  //       setProducto(res.data);
  //       setPreview(
  //         res.data.imagen ? `http://localhost:3005/${res.data.imagen}` : null
  //       );
  //     } catch (error) {
  //       // console.warn()
  //       Swal.fire({
  //         title: "Advertencia",
  //         text: "No se pudo cargar la información del producto",
  //         icon: "warning",
  //         confirmButtonText: "Aceptar",
  //       });
  //     }
  //   };
  //   fetchProducto();
  // }, [id]);

  useEffect(() => {
    const fetchProducto = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3005/api/users/productos/${id}`
        );
        // adapta según lo que devuelva tu backend:
        const prod = res.data.producto || res.data;
        // normalizar tipos
        setProducto({
          nombre: prod.nombre || "",
          descripcion: prod.descripcion || "",
          precio: prod.precio ?? "",
          stock: prod.stock ?? "",
          categoria: prod.categoria || "",
          imagen: prod.imagen || "",
          _id: prod._id || id,
        });
        // si la imagen es una URL pública
        if (prod.imagen) {
          setPreview(
            prod.imagen.startsWith("http")
              ? prod.imagen
              : `http://localhost:3005/${prod.imagen}`
          );
        } else {
          setPreview(null);
        }
      } catch (err) {
        console.error("Error cargando producto:", err);
        Swal.fire({
          title: "Advertencia",
          text: "No se pudo cargar la información del producto",
          icon: "warning",
          confirmButtonText: "Aceptar",
        });
      }
    };
    if (id) fetchProducto();
  }, [id]);

  // 🔹 Manejar inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProducto((prev) => ({
      ...prev,
      [name]: ["precio", "stock"].includes(name)
        ? Number(value)
        : value.trimStart().trimEnd(),
    }));
  };

  // 🔹 Manejar cambio de imagen
  const handleImagen = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!(file instanceof File)) {
      return Swal.fire("Error", "Selecciona una imagen válida", "error");
    }

    // Validar formato
    const nombre = file.name.toLowerCase();
    if (
      ![".jpg", ".jpeg", ".png", ".webp"].some((ext) => nombre.endsWith(ext))
    ) {
      Swal.fire("Error", "Formato de imagen no permitido", "error");
      return;
    }

    // Validar tamaño (máx. 2MB)
    if (file.size > 2 * 1024 * 1024) {
      Swal.fire("Error", "La imagen no debe superar los 2 MB", "error");
      return;
    }

    // Mostrar vista previa
    setArchivo(file);
    setPreview(URL.createObjectURL(file));
  };

  // 🔹 Validar campos antes de actualizar
  const validar = () => {
    const campos = Object.values({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      stock: producto.stock,
      categoria: producto.categoria,
    });

    // if (Number.isNaN() || precioNum < 0) {
    //   Swal.fire("Error", "Precio inválido", "error");
    //   return false;
    // }

    if (campos.some((c) => !c)) {
      Swal.fire(
        "Campos vacíos",
        "Todos los campos son obligatorios",
        "warning"
      );
      return false;
    }

    // Validar caracteres
    if (producto.nombre.search(/[<>]/) !== -1) {
      Swal.fire("Error", "El nombre contiene caracteres no válidos", "error");
      return false;
    }
    // if (!Number.isInteger(stockNum) || stockNum < 0) {
    //   Swal.fire("Error", "Stock inválido", "error");
    //   return false;
    // }

    // if (!producto.nombre.isWellFormed()) {
    //   Swal.fire("Error", "El nombre no está bien formado", "error");
    //   return false;
    // }
    if (!/^[\w\sáéíóúñ.,-]+$/.test(producto.nombre)) {
      Swal.fire("Error", "El nombre contiene caracteres inválidos", "error");
      return false;
    }

    if (producto.descripcion.toLowerCase().includes("script")) {
      Swal.fire(
        "Error",
        "La descripción contiene código no permitido",
        "error"
      );
      return false;
    }

    // Validar numéricos
    if (producto.precio <= 0 || producto.stock < 0) {
      Swal.fire("Error", "Precio o stock inválidos", "error");
      return false;
    }

    // Validar categoría
    if (
      !["Todo", "Ropa", "Tecnologia", "Accesorios", "Hogar"].includes(
        producto.categoria
      )
    ) {
      Swal.fire("Error", "Selecciona una categoría válida", "error");
      return false;
    }

    return true;
  };

  // 🔹 Enviar actualización
  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   if (!validar()) return;

  //   const formData = new FormData();
  //   Object.entries(producto).forEach(([key, val]) => formData.append(key, val));
  //   formData.append("imagen", archivo);

  //   try {
  //     await axios.put(
  //       `http://localhost:3005/api/users/productos/${id}`,
  //       formData,
  //       { headers: { "Content-Type": "multipart/form-data" } }
  //     );
  //     Swal.fire("Éxito", "Producto actualizado correctamente", "success");
  //     navigate(-1);
  //   } catch (error) {
  //     Swal.fire(
  //       "Error",
  //       error.response?.data?.message || "No se pudo actualizar el producto",
  //       "error"
  //     );
  //   }
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    try {
      const formData = new FormData();
      // enviar solo lo necesario y convertir números
      formData.append("nombre", producto.nombre.trim());
      formData.append("descripcion", producto.descripcion.trim());
      formData.append("precio", Number(producto.precio));
      formData.append("stock", Number(producto.stock));
      formData.append("categoria", producto.categoria);

      if (archivo) formData.append("imagen", archivo);

      const res = await axios.put(
        `http://localhost:3005/api/users/productos/${id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      Swal.fire("Éxito", "Producto actualizado correctamente", "success");
      navigate(-1);
    } catch (err) {
      console.error("Error actualizando producto:", err);
      Swal.fire(
        "Error",
        err.response?.data?.message || "No se pudo actualizar",
        "error"
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Editar Producto</h1>
        <p className="text-gray-600">
          Modifica la información del producto seleccionado.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del producto
          </label>
          <input
            type="text"
            name="nombre"
            value={producto.nombre}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Empieza con: <b>{producto.nombre.charAt(0).toUpperCase()}</b> |
            Longitud: {producto.nombre.padEnd(20, "•").length}
          </p>
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descripción
          </label>
          <textarea
            name="descripcion"
            rows={3}
            value={producto.descripcion}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
          ></textarea>
        </div>

        {/* Precio y stock */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Precio (S/)
            </label>
            <input
              type="number"
              name="precio"
              min="0"
              step="0.01"
              value={producto.precio}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stock disponible
            </label>
            <input
              type="number"
              name="stock"
              min="0"
              value={producto.stock}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>
        </div>

        {/* Categoría */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoría
          </label>
          <select
            name="categoria"
            value={producto.categoria}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <option value="">Selecciona una categoría</option>
            <option value="Todo">Todo</option>
            <option value="ropa">Ropa</option>
            <option value="calzado">Tecnologia</option>
            <option value="accesorios">Hogar</option>
            <option value="otros">Accesorios</option>
          </select>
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

          {/* Vista previa */}
          {preview && (
            <div className="mt-3">
              <p className="text-sm text-gray-600">Vista previa:</p>
              <img
                src={preview}
                alt="Vista previa"
                className="mt-2 w-40 h-40 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>

        {/* Botones */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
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
