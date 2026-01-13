import { Outlet, NavLink } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:block">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold">Panel Admin</h1>
        </div>
        <nav className="p-4 space-y-1">
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded hover:bg-gray-100 ${
                isActive ? "bg-gray-100 font-semibold" : ""
              }`
            }
          >
            🏠 Dashboard
          </NavLink>

          <NavLink
            to="/admin/usuarios"
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded hover:bg-gray-100 ${
                isActive ? "bg-gray-100 font-semibold" : ""
              }`
            }
          >
            👥 Usuarios
          </NavLink>

          <NavLink
            to="/admin/productos"
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded hover:bg-gray-100 ${
                isActive ? "bg-gray-100 font-semibold" : ""
              }`
            }
          >
            📦 Productos
          </NavLink>

          <NavLink
            to="/admin/pedidos"
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded hover:bg-gray-100 ${
                isActive ? "bg-gray-100 font-semibold" : ""
              }`
            }
          >
            🧾 Pedidos
          </NavLink>

          <NavLink
            to="/admin/promociones"
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded hover:bg-gray-100 ${
                isActive ? "bg-gray-100 font-semibold" : ""
              }`
            }
          >
            💸 Promociones
          </NavLink>
          <NavLink
            to="/admin/categorias"
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded hover:bg-gray-100 ${
                isActive ? "bg-gray-100 font-semibold" : ""
              }`
            }
          >
            📁 Categorías
          </NavLink>

          <NavLink
            to="ChatAdmin"
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded hover:bg-gray-100 ${
                isActive ? "bg-gray-100 font-semibold" : ""
              }`
            }
          >
            💬 Chat
          </NavLink>
        </nav>
      </aside>

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between p-4 bg-white border-b">
          <h2 className="text-lg font-semibold">Panel de administración</h2>
        </header>

        <main className="p-6 flex-1 overflow-auto">
          <Outlet /> {/* Aquí se renderiza cada página */}
        </main>
      </div>
    </div>
  );
}
