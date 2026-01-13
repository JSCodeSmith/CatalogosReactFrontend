import React from "react";
import { createBrowserRouter } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute.js";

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

import ErrorPage from "./components/ErrorPage.js";
import CancelPage from "./components/CancelPage.js";
import NotFoundPage from "./components/NotFoundPage.js";
import SuccessPage from "./components/SuccessPage.js";

import ChatUsuario from "./components/ChatUsuario.js";
import ChatAdmin from "./components/ChatAdmin.js";
import Chat from "./components/Chat.js";
import UsuarioList from "./components/UsuarioList.js";
import ChatWrapper from "./components/ChatWrapper.js";
import ChatAI from "./components/ChatAI.js";
import Categorias from "./components/Categorias.js";
import NuevaCategoria from "./components/NuevaCategoria.js";
import EditarCategoria from "./components/EditarCategoria.js";

// 🔑 Verifica si el usuario está autenticado
// const isAuthenticated = !!localStorage.getItem("token");

const router = createBrowserRouter([
  // Rutas públicas
  { index: true, element: <Login /> },
  { path: "/register", element: <Register /> },

  // Rutas protegidas para cualquier usuario logueado
  {
    path: "/catalogo",
    element: (
      <ProtectedRoute>
        <Catalogo />
      </ProtectedRoute>
    ),
  },

  // Rutas de pagos

  {
    path: "/Chat/:destinatarioId",
    element: (
      <ProtectedRoute>
        <Chat />
      </ProtectedRoute>
    ),
  },

  {
    path: "/usuariosList",
    element: (
      <ProtectedRoute>
        <UsuarioList />
      </ProtectedRoute>
    ),
  },

  // Rutas de pagos
  {
    path: "/CancelPage",
    element: (
      <ProtectedRoute>
        <CancelPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/SuccessPage",
    element: (
      <ProtectedRoute>
        <SuccessPage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/ai-chat",
    element: (
      <ProtectedRoute>
        <ChatAI />
      </ProtectedRoute>
    ),
  },

  // Panel de administración protegido
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "usuarios", element: <Users /> },
      { path: "usuarios/nuevo", element: <NuevoUsuario /> },
      { path: "usuarios/editar/:id", element: <EditarUsuario /> },
      { path: "productos", element: <Products /> },
      { path: "productos/nuevo", element: <NuevoProducto /> },
      { path: "productos/editar/:id", element: <EditarProducto /> },
      { path: "pedidos", element: <Orders /> },
      { path: "pedidos/nuevo", element: <PedidoNuevo /> },
      { path: "pedidos/detalle/:id", element: <PedidoDetalle /> },
      { path: "promociones", element: <Promotions /> },
      { path: "promociones/nueva", element: <NuevaPromocion /> },
      { path: "promociones/editar/:id", element: <EditarPromocion /> },
      // { path: "ChatUsuario", element: <ChatUsuario /> },
      { path: "ChatAdmin", element: <ChatAdmin /> },
      { path: "categorias", element: <Categorias /> },
      { path: "categorias/nueva", element: <NuevaCategoria /> },
      { path: "categorias/editar/:id", element: <EditarCategoria /> },
    ],
  },

  // Ruta catch-all
  { path: "*", element: <NotFoundPage /> },
]);

export default router;
