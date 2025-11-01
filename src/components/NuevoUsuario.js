import React, { useState } from "react";
import Swal from "sweetalert2";
import axios from "axios";

export default function NuevoUsuario() {
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    contraseña: "",
    rol: "Cliente",
    estado: "activo",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // --- LIMPIEZA FUNCIONAL ---
    const cleanedForm = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        value.trimStart().trimEnd(),
      ])
    );

    // --- VALIDACIONES ---
    const validations = [
      {
        condition: Object.values(cleanedForm).every((v) => v !== ""),
        message: "Todos los campos deben estar completos.",
      },
      {
        condition: cleanedForm.correo.includes("@"),
        message: "Correo inválido.",
      },
      {
        condition: cleanedForm.contraseña.length >= 8,
        message: "La contraseña debe tener al menos 8 caracteres.",
      },
      {
        condition: ![...cleanedForm.nombre].some((c) => !isNaN(c) && c !== " "),
        message: "El nombre no puede contener números.",
      },
    ];

    const failed = validations.find((v) => !v.condition);
    if (failed) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: failed.message,
      });
      return;
    }

    // --- ENVÍO FINAL ---
    console.log("Nuevo usuario registrado:", cleanedForm);

    try {
      const response = await axios.post(
        "http://localhost:3005/api/users/usuarios",
        cleanedForm
      );
      Swal.fire({
        icon: "success",
        title: "¡Usuario creado!",
        text: response.data.mensaje,
      });
      setForm({
        nombre: "",
        correo: "",
        contraseña: "",
        rol: "cliente",
        estado: "activo",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.mensaje || "Error del servidor",
      });
    }

    // Aquí luego conectarás tu lógica para guardar el usuario en la base de datos
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Nuevo Usuario</h1>
        <p className="text-gray-600">
          Crea una nueva cuenta de usuario o administrador.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre completo
          </label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej: José Martínez"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Correo electrónico
          </label>
          <input
            type="email"
            name="correo"
            value={form.correo}
            onChange={handleChange}
            placeholder="ejemplo@correo.com"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contraseña
          </label>
          <input
            type="password"
            name="contraseña"
            value={form.contraseña}
            onChange={handleChange}
            placeholder="Mínimo 8 caracteres"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            minLength={8}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rol
            </label>
            <select
              name="rol"
              value={form.rol}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Cliente">Cliente</option>
              <option value="Administrador">Administrador</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estado
            </label>
            <select
              name="estado"
              value={form.estado}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="activo">Activo</option>
              <option value="suspendido">Suspendido</option>
            </select>
          </div>
        </div>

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
            Guardar usuario
          </button>
        </div>
      </form>
    </div>
  );
}
/*




some
isNaN
find
Object.values
every
includes
length

preventDefault
Object.fromEntries
Object.entries
map
trimStart
trimEnd

alert()




*/
