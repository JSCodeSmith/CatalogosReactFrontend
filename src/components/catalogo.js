// Catalogo.jsx — versión con persistencia robusta + debug
import React, { useState, useEffect } from "react";
import axios from "axios";
import { ShoppingCart, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import LogoutButton from "./LogoutButton";
import EliminarCuenta from "./EliminarCuenta";
import { io } from "socket.io-client";
// import { socket } from "./socket.js";
import ChatUsuario from "./ChatUsuario";

// CONSTANTES de localStorage (usa claves únicas para evitar conflictos)
const STORAGE_CART_KEY = "miTienda_cart_v1";
const STORAGE_DESC_KEY = "miTienda_desc_v1";

export default function Catalogo() {
  const [showCart, setShowCart] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todo");
  const [productos, setProductos] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const [codigoDescuento, setCodigoDescuento] = useState("");
  const [mensajeDescuento, setMensajeDescuento] = useState("");
  const [descuento, setDescuento] = useState(0);
  const [totalConDescuento, setTotalConDescuento] = useState(0);
  const [aplicando, setAplicando] = useState(false);

  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const storedId = localStorage.getItem("token");
    console.log(storedId);

    if (storedId) {
      setUserId(storedId);
      return;
    }
    // Si no hay ID, cargar desde API
    const fetchUsuarios = async () => {
      try {
        const res = await axios.get("http://localhost:3005/api/users/todos");

        const usuario = res.data.usuarios[0];
        if (usuario) {
          setUserId(usuario._id);
          localStorage.setItem("token", usuario._id);
        }
      } catch (err) {
        console.error("Error al obtener usuarios:", err);
      }
    };
    fetchUsuarios();
  }, []);

  useEffect(() => {
    const socket = io("http://localhost:3005");

    socket.on("connect", () => {
      console.log("🟢 Conectado a Socket.io:", socket.id);
    });

    socket.on("nuevoProducto", (nuevo) => {
      console.log("🆕 Nuevo producto recibido:", nuevo);
      setProductos((prev) => [nuevo, ...prev]); // Agrega el nuevo producto al inicio
    });

    socket.on("EliminadoProducto", (producto) => {
      console.log("🗑 Producto eliminado:", producto);
      setProductos((prev) => prev.filter((p) => p._id !== producto._id));
    });

    socket.on("ActualizadoProducto", (actualizado) => {
      console.log("♻ Producto actualizado:", actualizado);
      setProductos((prev) =>
        prev.map((p) => (p._id === actualizado._id ? actualizado : p))
      );
    });

    socket.on("disconnect", () => {
      console.log("🔴 Desconectado de Socket.io");
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // ---------- Helpers de storage ----------
  const safeParse = (str) => {
    try {
      return JSON.parse(str);
    } catch (e) {
      console.warn("safeParse: parse error", e);
      return null;
    }
  };

  const saveCartToStorage = (nextCart) => {
    try {
      const clean = Array.isArray(nextCart)
        ? nextCart.map((i) => ({
            _id: i._id,
            nombre: i.nombre,
            precio: i.precio,
            imagen: i.imagen,
            cantidad: Number(i.cantidad || 0),
          }))
        : [];
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(clean));
      console.debug("[storage] saved cart", clean);
    } catch (err) {
      console.error("[storage] error saving cart", err);
    }
  };

  const saveDescToStorage = (codigo, desc) => {
    try {
      const obj = { codigo: codigo || "", descuento: Number(desc || 0) };
      localStorage.setItem(STORAGE_DESC_KEY, JSON.stringify(obj));
      console.debug("[storage] saved desc", obj);
    } catch (err) {
      console.error("[storage] error saving desc", err);
    }
  };

  // ---------- Fetch productos ----------
  useEffect(() => {
    let mounted = true;
    const fetchProductos = async () => {
      try {
        const res = await axios.get(
          "http://localhost:3005/api/users/productos/catalogo"
        );
        if (!mounted) return;
        setProductos(res.data.productos || []);
        console.debug("productos cargados:", res.data.productos || []);
      } catch (err) {
        console.error("Error cargando productos:", err);
        setProductos([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchProductos();
    return () => (mounted = false);
  }, []);

  // ---------- Inicializar desde localStorage (seguro) ----------
  useEffect(() => {
    try {
      const cartRaw = localStorage.getItem(STORAGE_CART_KEY);
      const descRaw = localStorage.getItem(STORAGE_DESC_KEY);
      let loadedCart = [];
      if (cartRaw) {
        const parsed = safeParse(cartRaw);
        if (Array.isArray(parsed)) {
          // FILTRAR solo items válidos con _id y cantidad > 0
          loadedCart = parsed
            .filter((it) => it && it._id)
            .map((it) => ({
              ...it,
              cantidad: Number(it.cantidad || 0),
            }));
        }
      }

      let loadedDesc = { codigo: "", descuento: 0 };
      if (descRaw) {
        const parsed = safeParse(descRaw);
        if (parsed && typeof parsed === "object") {
          loadedDesc = {
            codigo: parsed.codigo || "",
            descuento: Number(parsed.descuento || 0),
          };
        }
      }

      console.debug(
        "[init] loadedCart:",
        loadedCart,
        "loadedDesc:",
        loadedDesc
      );

      setCart(loadedCart);
      setCodigoDescuento(loadedDesc.codigo);
      setDescuento(loadedDesc.descuento);
    } catch (err) {
      console.warn("[init] error reading storage, clearing", err);
      localStorage.removeItem(STORAGE_CART_KEY);
      localStorage.removeItem(STORAGE_DESC_KEY);
      setCart([]);
      setCodigoDescuento("");
      setDescuento(0);
    }
  }, []);

  // ---------- Guardar cart inmediatamente después de cada operación ----------
  // NOTA: usamos saveCartToStorage dentro de los setters para tener persistencia inmediata
  const agregarAlCarrito = (producto) => {
    setCart((prev) => {
      const index = prev.findIndex((p) => p._id === producto._id);
      let next;
      if (index >= 0) {
        next = prev.map((p, i) =>
          i === index ? { ...p, cantidad: Number(p.cantidad || 0) + 1 } : p
        );
      } else {
        next = [...prev, { ...producto, cantidad: 1 }];
      }
      saveCartToStorage(next);
      console.debug("[cart] agregar", producto._id, "->", next);
      return next;
    });
    toast.success(`${producto.nombre} agregado al carrito!`, {
      autoClose: 1200,
    });
  };

  const eliminarDelCarrito = (producto) => {
    setCart((prev) => {
      const next = prev.filter((p) => p._id !== producto._id);
      saveCartToStorage(next);
      console.debug("[cart] eliminar", producto._id, "->", next);
      return next;
    });
    toast.error(`${producto.nombre} eliminado`, { autoClose: 1200 });
  };

  const aumentarCantidad = (producto) => {
    setCart((prev) => {
      const next = prev.map((p) =>
        p._id === producto._id
          ? { ...p, cantidad: Number(p.cantidad || 0) + 1 }
          : p
      );
      saveCartToStorage(next);
      console.debug("[cart] aumentar", producto._id, "->", next);
      return next;
    });
  };

  const disminuirCantidad = (producto) => {
    setCart((prev) => {
      const next = prev
        .map((p) =>
          p._id === producto._id
            ? { ...p, cantidad: Math.max(1, Number(p.cantidad || 1) - 1) }
            : p
        )
        .filter((p) => p.cantidad > 0);
      saveCartToStorage(next);
      console.debug("[cart] disminuir", producto._id, "->", next);
      return next;
    });
  };

  // ---------- total y descuento ----------
  const totalCarrito = cart.reduce(
    (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0),
    0
  );

  useEffect(() => {
    // recalcula total con descuento cada vez que cambia cart o descuento
    if (descuento > 0) {
      setTotalConDescuento(
        Number((totalCarrito * (1 - descuento / 100)).toFixed(2))
      );
    } else {
      setTotalConDescuento(Number(totalCarrito.toFixed(2)));
    }
  }, [cart, descuento, totalCarrito]);

  // ---------- Aplicar descuento (backend) ----------
  const handleAplicarDescuento = async (e) => {
    e.preventDefault();
    const code = (codigoDescuento || "").trim();
    if (!code) {
      setMensajeDescuento("Introduce un código válido");
      return;
    }
    setAplicando(true);
    setMensajeDescuento("");
    try {
      const res = await axios.post(
        "http://localhost:3005/api/users/verificar",
        { codigo: code }
      );
      if (res.data && res.data.ok) {
        const d = Number(res.data.descuento || 0);
        setDescuento(d);
        saveDescToStorage(code, d);
        setMensajeDescuento(`✅ Código válido: ${d}% aplicado`);
      } else {
        setDescuento(0);
        localStorage.removeItem(STORAGE_DESC_KEY);
        setMensajeDescuento(res.data?.msg || "Código inválido o expirado");
      }
    } catch (err) {
      console.error("Error al verificar promo:", err);
      setDescuento(0);
      localStorage.removeItem(STORAGE_DESC_KEY);
      setMensajeDescuento("❌ Error al verificar promoción");
    } finally {
      setAplicando(false);
    }
  };

  // ---------- Checkout ----------
  const handlePagar = async () => {
    if (!cart.length) {
      toast.warning("El carrito está vacío!");
      return;
    }
    try {
      const respuesta = await fetch(
        "http://localhost:3005/api/users/create-checkout-session",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cart, descuentoApplied: descuento }),
        }
      );
      const session = await respuesta.json();
      if (!session?.url) {
        toast.error("No se pudo iniciar el pago");
        return;
      }
      window.location.href = session.url;
    } catch (err) {
      console.error(err);
      toast.error("Error al procesar el pago");
    }
  };

  // ---------- Vaciar carrito ----------
  const vaciarCarrito = () => {
    setCart([]);
    setDescuento(0);
    setCodigoDescuento("");
    setTotalConDescuento(0);
    localStorage.removeItem(STORAGE_CART_KEY);
    localStorage.removeItem(STORAGE_DESC_KEY);
    toast.info("Carrito vaciado");
    console.debug("[storage] removed all cart & desc");
  };

  // ---------- Rendering (UI similar a la tuya) ----------
  const productosFiltrados = productos
    .filter((p) =>
      category === "Todo"
        ? true
        : (p.categoria || "").toUpperCase() === category.toUpperCase()
    )
    .filter((p) => {
      const b = (search || "").trim().toUpperCase();
      return (
        (p.nombre || "").toUpperCase().includes(b) ||
        (p.descripcion || "").toLowerCase().includes(b.toLowerCase())
      );
    });

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-indigo-100 text-gray-800 relative overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center p-6 backdrop-blur-md bg-white/40 shadow-sm sticky top-0 z-50">
        <h1 className="text-2xl font-bold text-indigo-700">MiTienda 🛍️</h1>
        <EliminarCuenta />
        <div className="flex items-center gap-2 bg-white/60 rounded-full px-4 py-2 shadow-inner w-1/3">
          <input
            type="text"
            placeholder="Buscar productos..."
            className="bg-transparent w-full focus:outline-none text-gray-700 placeholder-gray-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="text-indigo-600 hover:text-indigo-800 font-medium">
            Buscar
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCart(true)}
            className="relative p-3 bg-indigo-600 text-white rounded-full shadow-md hover:bg-indigo-700 transition"
          >
            <ShoppingCart size={22} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full px-2">
                {cart.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Categorías */}
      <section className="flex gap-3 justify-center flex-wrap p-6">
        {["Todo", "Ropa", "Tecnología", "Hogar", "Accesorios"].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-5 py-2 rounded-full font-medium shadow-sm transition ${
              category === cat
                ? "bg-indigo-600 text-white"
                : "bg-white/60 text-indigo-700 hover:bg-indigo-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </section>

      {/* Productos */}
      <main className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-8">
        {loading && (
          <p className="text-center col-span-full text-gray-500">
            Cargando productos...
          </p>
        )}
        {!loading && productosFiltrados.length === 0 && (
          <p className="text-center col-span-full text-gray-500">
            No se encontraron productos.
          </p>
        )}
        {!loading &&
          productosFiltrados.map((p) => (
            <motion.div
              key={p._id}
              className="bg-white/70 backdrop-blur-md rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition transform hover:-translate-y-1"
              whileHover={{ scale: 1.02 }}
            >
              <img
                src={p.imagen || "/placeholder.png"}
                alt={p.nombre}
                className="h-40 w-full object-cover"
              />
              <div className="p-4 flex flex-col gap-2">
                <h3 className="font-semibold text-lg">{p.nombre}</h3>
                <p className="text-gray-500 text-sm">{p.descripcion}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-indigo-700 font-bold">
                    $ {p.precio}.00
                  </span>
                  <button
                    className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition"
                    onClick={() => agregarAlCarrito(p)}
                  >
                    Agregar
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
      </main>

      {userId && <ChatUsuario userId={userId} />}

      {/* Carrito */}
      <AnimatePresence>
        {showCart && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 p-6 flex flex-col"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Carrito</h2>
              <button onClick={() => setShowCart(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {cart.length === 0 && (
                <p className="text-gray-500">Carrito vacío</p>
              )}
              {cart.map((item) => (
                <motion.div
                  key={item._id}
                  className="flex justify-between items-center mb-4 p-2 bg-gray-100 rounded-lg"
                  layout
                >
                  <img
                    src={item.imagen || "/placeholder.png"}
                    alt={item.nombre}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1 ml-2">
                    <p className="font-semibold">{item.nombre}</p>
                    <div className="flex items-center gap-2">
                      <button
                        className="px-2 bg-indigo-200 rounded"
                        onClick={() => disminuirCantidad(item)}
                      >
                        -
                      </button>
                      <span>{item.cantidad}</span>
                      <button
                        className="px-2 bg-indigo-200 rounded"
                        onClick={() => aumentarCantidad(item)}
                      >
                        +
                      </button>
                    </div>
                    <p>${(item.precio * item.cantidad).toFixed(2)}</p>
                  </div>
                  <button
                    className="text-red-500 font-bold"
                    onClick={() => eliminarDelCarrito(item)}
                  >
                    X
                  </button>
                </motion.div>
              ))}
            </div>

            <div className="mt-4">
              <p className="font-bold text-lg">
                Total: ${totalCarrito.toFixed(2)}
              </p>
              {descuento > 0 && (
                <>
                  <p className="text-gray-400 line-through text-sm">
                    Original: ${totalCarrito.toFixed(2)}
                  </p>
                  <p className="font-bold text-lg text-green-600">
                    Con descuento: ${totalConDescuento.toFixed(2)}
                  </p>
                </>
              )}
              <form
                onSubmit={handleAplicarDescuento}
                className="flex gap-2 mt-2"
              >
                <input
                  value={codigoDescuento}
                  onChange={(e) => setCodigoDescuento(e.target.value)}
                  type="text"
                  placeholder="Código de descuento"
                  className="border border-indigo-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={aplicando}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                    aplicando
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-transparent border border-indigo-500 text-indigo-600 hover:bg-indigo-600 hover:text-white"
                  }`}
                >
                  {aplicando ? "..." : "Aplicar"}
                </button>
              </form>
              {mensajeDescuento && (
                <p
                  className={`text-center text-sm mt-1 ${
                    mensajeDescuento.startsWith("✅")
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {mensajeDescuento}
                </p>
              )}
              <button
                onClick={handlePagar}
                className="w-full mt-2 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                Pagar
              </button>
              <button
                onClick={vaciarCarrito}
                className="w-full mt-2 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
              >
                Vaciar carrito
              </button>
              <div className="mt-4">
                <LogoutButton />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
