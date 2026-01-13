import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import {
  ShoppingCart,
  X,
  Users,
  ChevronRight,
  Search,
  ChevronLeft,
  Heart,
  Star,
  Share2,
  ShoppingBag,
  Tag,
  Package,
  Shield,
  CheckCircle,
  ThumbsUp,
  Edit2,
  Trash2,
} from "lucide-react";
import ReviewCommentSync from "../helper/ReviewCommentSync.js";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { todasLasImagenes, carouselImages } from "../data/imagesData.js";
import LogoutButton from "./LogoutButton";
import EliminarCuenta from "./EliminarCuenta";
import { io } from "socket.io-client";
import multiavatar from "@multiavatar/multiavatar";

import ChatUsuario from "./ChatUsuario";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import useSocket from "../hooks/useSocket.js";

import { getAuthToken } from "../helper/token.js";

// CONSTANTES de localStorage
const STORAGE_CART_KEY = "miTienda_cart_v1";
const STORAGE_DESC_KEY = "miTienda_desc_v1";

export default function Catalogo() {
  // Estados principales
  const [showCart, setShowCart] = useState(false);
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]); // Cambiar nombre a plural
  const [selectedCategory, setSelectedCategory] = useState("todo"); // Usar ID, no nombre
  const [productos, setProductos] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isHoveringUsers, setIsHoveringUsers] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [productShareUrl, setProductShareUrl] = useState("");

  // Estados para descuentos
  const [codigoDescuento, setCodigoDescuento] = useState("");
  const [mensajeDescuento, setMensajeDescuento] = useState("");
  const [descuento, setDescuento] = useState(0);
  const [aplicando, setAplicando] = useState(false);
  const [totalConDescuento, setTotalConDescuento] = useState(0); // ← AÑADE ESTA LÍNEA

  // Estados combinados
  const [userId, setUserId] = useState(null);
  const [productosCombinados, setProductosCombinados] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Estados para el modal de producto
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [isFavorite, setIsFavorite] = useState(false);

  const [favorites, setFavorites] = useState({});

  const [userRating, setUserRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [userComment, setUserComment] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editCommentText, setEditCommentText] = useState("");

  const [productReviews, setProductReviews] = useState({}); // {productId: [reviews]}
  const [productComments, setProductComments] = useState({}); // {productId: [comments]}
  const [loadingReviews, setLoadingReviews] = useState({}); // {productId: true/false}
  // Datos de ejemplo para reseñas y comentarios

  // Agrega estos estados después de los otros estados
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editReviewText, setEditReviewText] = useState("");
  const [replyingToCommentId, setReplyingToCommentId] = useState(null);
  const [replyText, setReplyText] = useState("");

  const [reviews, setReviews] = useState([]);
  const [categoriasCache, setCategoriasCache] = useState({});

  const [comments, setComments] = useState([]);
  const [userInfo, setUserInfo] = useState(null);

  const { socket, isConnected, error } = useSocket("http://localhost:3005", {
    withCredentials: true,
    auth: {
      token: getAuthToken(),
    },
  });

  useEffect(() => {
    if (selectedProduct) {
      const baseUrl = window.location.origin;
      const productId = selectedProduct._id || `static_${selectedProduct.id}`;
      const url = `${baseUrl}/product/${productId}`;
      setProductShareUrl(url);
    }
  }, [selectedProduct]);

  useEffect(() => {
    const fetchCategorias = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3005/api/categorias"
        );
        const categoriasConTodo = [
          {
            _id: "todo",
            nombre: "Todo",
            icono: "🛍️",
            color: "#4F46E5",
            isAll: true,
          },
          ...(response.data.categorias || []),
        ];

        setCategories(categoriasConTodo);
      } catch (error) {
        console.error("Error cargando categorías:", error);
        // Categorías por defecto
        setCategories([
          {
            _id: "todo",
            nombre: "Todo",
            icono: "🛍️",
            color: "#4F46E5",
            isAll: true,
          },
          { _id: "jabones", nombre: "Jabones", icono: "🧼", color: "#10B981" },
          { _id: "ropa", nombre: "Ropa", icono: "👕", color: "#EF4444" },
          {
            _id: "tecnologia",
            nombre: "Tecnología",
            icono: "💻",
            color: "#3B82F6",
          },
        ]);
      }
    };

    fetchCategorias();
  }, [socket]); // Agrega socket como dependencia

  // Función para obtener el token de autenticación

  useEffect(() => {
    if (!socket || !selectedProduct) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    const currentUserId = userId;

    console.log(`🔗 Configurando listeners para product-${productId}`);

    // ---------- HANDLERS SIMPLIFICADOS ----------

    // Nueva reseña
    const handleReviewCreated = ({ productId: incomingProductId, review }) => {
      if (incomingProductId !== productId) return;

      console.log("📡 Nueva reseña recibida:", review.id);

      // Usar la función de deduplicación
      handleNewReviewWithDeduplication(productId, review);
    };

    // Reseña actualizada
    const handleReviewUpdated = ({
      productId: incomingProductId,
      reviewId,
      text,
    }) => {
      if (incomingProductId !== productId) return;

      console.log("📡 Reseña actualizada:", reviewId);

      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) =>
          review.id === reviewId || review._id === reviewId
            ? { ...review, text }
            : review
        ),
      }));
    };

    // Reseña eliminada
    const handleReviewDeleted = ({
      productId: incomingProductId,
      reviewId,
    }) => {
      if (incomingProductId !== productId) return;

      console.log("📡 Reseña eliminada:", reviewId);

      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (review) => review.id !== reviewId && review._id !== reviewId
        ),
      }));
    };

    // Like en reseña
    const handleReviewLiked = ({
      productId: incomingProductId,
      reviewId,
      likes,
      likedBy,
    }) => {
      if (incomingProductId !== productId) return;

      console.log("📡 Like en reseña:", reviewId);

      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) =>
          review.id === reviewId || review._id === reviewId
            ? {
                ...review,
                likes,
                likedBy,
                isLiked: likedBy?.includes(currentUserId),
              }
            : review
        ),
      }));
    };

    // Nuevo comentario
    const handleCommentCreated = ({
      productId: incomingProductId,
      comment,
    }) => {
      if (incomingProductId !== productId) return;

      console.log("📡 Nuevo comentario recibido:", comment.id);

      // Usar tu función existente de deduplicación
      handleNewCommentWithDeduplication(productId, comment);
    };

    // Comentario actualizado
    const handleCommentUpdated = ({
      productId: incomingProductId,
      commentId,
      text,
    }) => {
      if (incomingProductId !== productId) return;

      console.log("📡 Comentario actualizado:", commentId);

      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) =>
          comment.id === commentId ? { ...comment, text } : comment
        ),
      }));
    };

    // Comentario eliminado
    const handleCommentDeleted = ({
      productId: incomingProductId,
      commentId,
    }) => {
      if (incomingProductId !== productId) return;

      console.log("📡 Comentario eliminado:", commentId);

      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (comment) => comment.id !== commentId
        ),
      }));
    };

    // Like en comentario
    const handleCommentLiked = ({
      productId: incomingProductId,
      commentId,
      likes,
      likedBy,
    }) => {
      if (incomingProductId !== productId) return;

      console.log("📡 Like en comentario:", commentId);

      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) =>
          comment.id === commentId
            ? {
                ...comment,
                likes,
                likedBy,
                isLiked: likedBy?.includes(currentUserId),
              }
            : comment
        ),
      }));
    };

    // Respuesta a comentario recibida
    const handleCommentReplyAdded = ({
      productId: incomingProductId,
      commentId,
      reply,
      sourceSocketId,
    }) => {
      if (incomingProductId !== productId) return;

      // Ignorar si viene del mismo usuario (para evitar duplicados)
      if (socket.id === sourceSocketId) {
        console.log("🔄 Ignorando respuesta del mismo usuario:", reply.id);
        return;
      }

      console.log("📡 Respuesta recibida de otro usuario:", reply.id);

      setProductComments((prev) => {
        const currentComments = prev[productId] || [];

        return {
          ...prev,
          [productId]: currentComments.map((comment) => {
            if (comment.id === commentId) {
              // Verificar si ya existe esta respuesta
              const existingReplies = comment.replies || [];
              const isDuplicate = existingReplies.some((existingReply) => {
                // Verificar por ID
                if (existingReply.id === reply.id) return true;

                // Verificar por contenido similar reciente
                const isRecent =
                  Date.now() - new Date(existingReply.date).getTime() < 5000;
                const sameText = existingReply.text === reply.text;
                const sameUser = existingReply.userId === reply.userId;

                return isRecent && sameText && sameUser;
              });

              if (!isDuplicate) {
                return {
                  ...comment,
                  replies: [...existingReplies, reply],
                };
              }
            }
            return comment;
          }),
        };
      });
    };

    // ---------- REGISTRAR EVENTOS ----------

    // Unirse a sala del producto
    socket.emit("join-product-room", productId);

    // Reseñas
    socket.on("new-review", handleReviewCreated);
    socket.on("review-updated", handleReviewUpdated);
    socket.on("review-deleted", handleReviewDeleted);
    socket.on("review-liked", handleReviewLiked);

    // Comentarios
    socket.on("new-comment", handleCommentCreated);
    socket.on("comment-updated", handleCommentUpdated);
    socket.on("comment-deleted", handleCommentDeleted);
    socket.on("comment-liked", handleCommentLiked);

    socket.on("comment-reply-added", handleCommentReplyAdded);

    // ---------- LIMPIAR ----------
    return () => {
      console.log(`🧹 Limpiando listeners de product-${productId}`);

      // Salir de sala
      socket.emit("leave-product-room", productId);

      // Remover listeners
      socket.off("new-review", handleReviewCreated);
      socket.off("review-updated", handleReviewUpdated);
      socket.off("review-deleted", handleReviewDeleted);
      socket.off("review-liked", handleReviewLiked);

      socket.off("new-comment", handleCommentCreated);
      socket.off("comment-updated", handleCommentUpdated);
      socket.off("comment-deleted", handleCommentDeleted);
      socket.off("comment-liked", handleCommentLiked);

      socket.off("comment-reply-added", handleCommentReplyAdded);
    };
  }, [socket, selectedProduct, userId]);

  const isValidObjectId = (id) => {
    return id && typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);
  };
  const requireLogin = (action) => {
    if (!userId) {
      toast.warning("Debes iniciar sesión para " + action);
      return false;
    }
    return true;
  };

  // Función para normalizar y validar datos de comentarios
  const normalizeCommentData = (comment) => {
    if (!comment || typeof comment !== "object") {
      return {
        id: `temp_null_${Date.now()}`,
        text: "Comentario no disponible",
        userId: "unknown",
        userName: "Usuario",
        userAvatar: generateAvatar("default"),
        date: new Date().toISOString().split("T")[0],
        likes: 0,
        likedBy: [],
        isLiked: false,
        replies: [],
      };
    }

    return {
      id: comment.id || comment._id?.toString() || `temp_${Date.now()}`,
      text: comment.text || "",
      userId: comment.userId || comment.user?.toString() || "unknown",
      userName: comment.userName || comment.user?.username || "Usuario",
      userAvatar:
        comment.userAvatar && typeof comment.userAvatar === "string"
          ? comment.userAvatar
          : generateAvatar(comment.userId || "default"),
      date: comment.date || new Date().toISOString().split("T")[0],
      likes: Number(comment.likes) || 0,
      likedBy: Array.isArray(comment.likedBy) ? comment.likedBy : [],
      isLiked: Boolean(comment.isLiked || comment.likedBy?.includes(userId)),
      replies: Array.isArray(comment.replies) ? comment.replies : [],
    };
  };

  // Función para limpiar datos antes de guardar
  const sanitizeProductComments = () => {
    const sanitized = {};
    Object.keys(productComments).forEach((productId) => {
      const comments = productComments[productId];
      if (Array.isArray(comments)) {
        sanitized[productId] = comments
          .filter((comment) => comment && comment.text)
          .map(normalizeCommentData);
      } else {
        sanitized[productId] = [];
      }
    });
    return sanitized;
  };

  // Agrega esto en tu useEffect que carga los productos
  useEffect(() => {
    const loadData = async () => {
      try {
        // ... tu código existente para cargar datos ...

        // Después de cargar, sanitiza los comentarios
        setProductComments((prev) => sanitizeProductComments());
      } catch (error) {
        console.error("Error loading data:", error);
      }
    };

    loadData();
  }, []);

  const isValidMongoId = (id) => {
    if (!id || typeof id !== "string") return false;

    // Verificar si es un ObjectId de MongoDB válido
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    return objectIdRegex.test(id);
  };

  // Modifica isTempOrStaticId para usar isValidMongoId
  const isTempOrStaticId = (id) => {
    return (
      !id ||
      id.startsWith("temp_") ||
      id.startsWith("static_") ||
      !isValidMongoId(id)
    );
  };

  useEffect(() => {
    const savedFavorites = localStorage.getItem("favorites");
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (error) {
        console.error("Error parsing favorites:", error);
      }
    }
  }, []);

  useEffect(() => {
    const fetchUserInfo = async () => {
      if (userId) {
        try {
          const response = await axios.get(
            `http://localhost:3005/api/users/${userId}/info`
          );
          setUserInfo(response.data);
        } catch (error) {
          console.error("Error obteniendo información del usuario:", error);
        }
      }
    };

    fetchUserInfo();
  }, [userId]);

  const generateAvatar = (userId) => {
    try {
      if (!userId || userId === "undefined" || userId === "null") {
        userId = "default";
      }

      // Si ya es una URL, devolverla
      if (typeof userId === "string" && userId.startsWith("http")) {
        return userId;
      }

      // Si es un ObjectId, convertirlo a string
      if (typeof userId === "object") {
        userId = userId.toString();
      }

      const avatarSVG = multiavatar(userId || "default");
      return `data:image/svg+xml;base64,${btoa(avatarSVG)}`;
    } catch (error) {
      console.error("Error generando avatar:", error);
      return "https://i.pravatar.cc/150?img=1";
    }
  };

  const normalizeCommentId = (comment) => {
    if (!comment) return comment;

    // Si el comentario tiene _id (de MongoDB), usar eso como id
    if (comment._id && typeof comment._id === "object") {
      return {
        ...comment,
        id: comment._id.toString(), // Convertir ObjectId a string
      };
    }

    // Si ya tiene id como string, mantenerlo
    if (comment.id && typeof comment.id === "string") {
      // Verificar si es un ObjectId válido
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(comment.id);
      return {
        ...comment,
        id: isObjectId ? comment.id : `temp_${comment.id}`,
      };
    }

    // Si no tiene id, generar uno temporal
    return {
      ...comment,
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  };

  // Guardar favoritos en localStorage
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (productId) => {
    setFavorites((prev) => {
      const newFavorites = {
        ...prev,
        [productId]: !prev[productId],
      };
      return newFavorites;
    });
  };

  // useEffect para manejar todos los eventos de sincronización

  // Función para abrir modal de producto
  // Función para abrir modal de producto
  const openProductModal = async (producto) => {
    const productId = producto._id || `static_${producto.id}`;

    // Solo abrir si no está ya abierto
    if (showProductModal && selectedProduct && socket) {
      const productId = selectedProduct._id || `static_${selectedProduct.id}`;
      socket.emit("join-product-room", productId);

      return () => {
        socket.emit("leave-product-room", productId);
      };
    }

    setSelectedProduct(producto);
    setSelectedImageIndex(0);
    setQuantity(1);
    setUserRating(0);
    setReviewText("");
    setUserComment("");
    setShowProductModal(true);
    document.body.style.overflow = "hidden";
    // Unirse a la sala del producto si hay socket

    // Cargar reseñas y comentarios SOLO UNA VEZ

    try {
      setLoadingReviews((prev) => ({ ...prev, [productId]: true }));

      console.log("🔄 Cargando datos para:", productId);

      // Usar Promise.all para cargar ambos simultáneamente
      const [reviewsRes, commentsRes] = await Promise.all([
        axios.get(`http://localhost:3005/api/products/${productId}/reviews`, {
          params: { userId },
        }),
        axios.get(`http://localhost:3005/api/products/${productId}/comments`),
      ]);

      console.log("✅ Datos cargados:", {
        reviews: reviewsRes.data.length,
        comments: commentsRes.data.length,
      });

      setProductReviews((prev) => ({
        ...prev,
        [productId]: reviewsRes.data,
      }));

      setProductComments((prev) => ({
        ...prev,
        [productId]: commentsRes.data,
      }));
    } catch (error) {
      console.error("❌ Error al cargar datos:", error);
      toast.error("Error al cargar reseñas y comentarios");
    } finally {
      setLoadingReviews((prev) => ({ ...prev, [productId]: false }));
    }
  };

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
    let tempReviewId = null;

    // Para productos estáticos
    if (selectedProduct.esEstatico) {
      tempReviewId = `temp_review_${Date.now()}`;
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

      // 🔥 USAR SOLO LA FUNCIÓN DE DEDUPLICACIÓN
      handleNewReviewWithDeduplication(productId, tempReview);

      setUserRating(0);
      setReviewText("");
      toast.success("¡Reseña agregada exitosamente! (Modo demo)");
      return;
    }

    // Para productos dinámicos
    try {
      // 🔥 1. Crear reseña temporal para feedback inmediato
      tempReviewId = `temp_review_${Date.now()}`;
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

      // 🔥 2. Usar deduplicación para agregar temporal
      handleNewReviewWithDeduplication(productId, tempReview);

      setUserRating(0);
      setReviewText("");

      // 🔥 3. Enviar a la API en segundo plano
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/reviews`,
        {
          rating: userRating,
          text: reviewText,
          userId: currentUserId,
        }
      );

      console.log("✅ Nueva reseña agregada en API:", response.data);

      // 🔥 4. Reemplazar reseña temporal con la real
      setProductReviews((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((review) =>
          review.id === tempReviewId ? response.data.review : review
        ),
      }));

      toast.success("¡Reseña agregada exitosamente!");
    } catch (error) {
      console.error("❌ Error al agregar reseña:", error);

      // 🔥 5. Si hay error, remover la reseña temporal
      setProductReviews((prev) => ({
        ...prev,
        [productId]: (prev[productId] || []).filter(
          (review) => review.id !== tempReviewId
        ),
      }));

      if (
        error.response?.status === 400 &&
        error.response?.data?.error?.includes("Ya has publicado")
      ) {
        toast.error(
          "Ya tienes una reseña para este producto. " +
            "Si quieres agregar otra, el administrador debe permitir múltiples reseñas.",
          { autoClose: 5000 }
        );
      } else {
        toast.error("Error al agregar la reseña");
      }
    }
  };

  useEffect(() => {
    if (!socket) return;

    const handleRemoveTempReply = ({ productId, commentId, tempReplyId }) => {
      console.log("Removiendo respuesta temporal:", tempReplyId);

      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: comment.replies.filter((r) => r.id !== tempReplyId),
            };
          }
          return comment;
        }),
      }));
    };

    socket.on("remove-temp-reply", handleRemoveTempReply);

    return () => {
      socket.off("remove-temp-reply", handleRemoveTempReply);
    };
  }, [socket]);

  // Función para cerrar modal
  const closeProductModal = () => {
    setShowProductModal(false);
    setSelectedProduct(null);
    document.body.style.overflow = "auto";
  };

  // En Catalogo.js, reemplaza el useEffect de sincronización (alrededor de línea 1000) con:

  const getCurrentUserId = () => {
    const activeUser = sessionStorage.getItem("activeUser");
    if (activeUser) {
      const storedUserId = sessionStorage.getItem(`userId_${activeUser}`);
      if (storedUserId && isValidObjectId(storedUserId)) {
        return storedUserId;
      }
    }
    return userId; // Fallback al estado
  };
  // Función para agregar reseña

  const handleUpdateExistingReview = async () => {
    const productId = selectedProduct._id;
    const currentUserId = getCurrentUserId();

    if (!currentUserId) return;

    try {
      // Buscar la reseña existente del usuario
      const existingReviews = productReviews[productId] || [];
      const userReview = existingReviews.find(
        (r) => r.userId === currentUserId
      );

      if (!userReview) {
        toast.error("No se encontró tu reseña anterior");
        return;
      }

      // Usar PUT para actualizar
      const response = await axios.put(
        `http://localhost:3005/api/products/${productId}/reviews/${userReview.id}`,
        {
          text: reviewText,
          userId: currentUserId,
        }
      );

      if (response.data.success) {
        // Actualizar en estado local
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId].map((review) =>
            review.id === userReview.id
              ? { ...review, text: reviewText }
              : review
          ),
        }));

        setUserRating(0);
        setReviewText("");
        toast.success("¡Reseña actualizada!");
      }
    } catch (error) {
      console.error("Error al actualizar reseña:", error);
      toast.error("Error al actualizar la reseña");
    }
  };

  // Función para agregar comentario

  const handleNewCommentWithDeduplication = (productId, newComment) => {
    setProductComments((prev) => {
      const currentComments = prev[productId] || [];

      // Verificar duplicados por ID, texto y usuario
      const isDuplicate = currentComments.some((comment) => {
        // Verificar por ID
        if (comment.id === newComment.id || comment._id === newComment._id) {
          return true;
        }

        // Verificar por contenido similar reciente (mismo texto y usuario en últimos 10 segundos)
        const isRecent = Date.now() - new Date(comment.date).getTime() < 10000;
        const sameContent = comment.text === newComment.text;
        const sameUser = comment.userId === newComment.userId;

        return isRecent && sameContent && sameUser;
      });

      if (isDuplicate) {
        console.log("🚫 Comentario duplicado ignorado:", newComment.id);
        return prev;
      }

      // Filtrar comentarios temporales del mismo usuario
      const filteredComments = currentComments.filter(
        (comment) => !(comment.isTemp && comment.userId === newComment.userId)
      );

      console.log("✅ Nuevo comentario agregado:", newComment.id);
      return {
        ...prev,
        [productId]: [newComment, ...filteredComments],
      };
    });
  };

  // Agregar este useEffect para sincronización

  useEffect(() => {
    if (!socket) return;

    const handleNewReviewSync = (data) => {
      const { productId, review, isTemp, sourceUserId } = data;

      // 🔥 NO PROCESAR SI VIENE DEL MISMO USUARIO EN ESTA SESIÓN
      if (sourceUserId === userId) {
        console.log("🔄 Ignorando reseña del mismo usuario:", review.id);
        return;
      }

      // 🔥 NO PROCESAR SI NO ES EL PRODUCTO ACTUAL
      const currentProductId =
        selectedProduct?._id || `static_${selectedProduct?.id}`;
      if (productId !== currentProductId) {
        console.log("🔄 Ignorando reseña de producto diferente:", productId);
        return;
      }

      console.log("📡 Reseña recibida de otro usuario:", review.id);

      // 🔥 USAR DEDUPLICACIÓN
      handleNewReviewWithDeduplication(productId, review);
    };

    socket.on("new-review-sync", handleNewReviewSync);

    return () => {
      socket.off("new-review-sync", handleNewReviewSync);
    };
  }, [socket, selectedProduct, userId]);

  // Agrega esto en tu código para ver qué está pasando
  useEffect(() => {
    if (selectedProduct) {
      const productId = selectedProduct._id || `static_${selectedProduct.id}`;
      const reviews = productReviews[productId] || [];
      console.log("📊 Estado actual de reseñas para", productId, ":", {
        total: reviews.length,
        reviews: reviews.map((r) => ({
          id: r.id,
          userId: r.userId,
          text: r.text?.substring(0, 30) + "...",
          isTemp: r.isTemp,
          rating: r.rating,
        })),
      });
    }
  }, [productReviews, selectedProduct]);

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

  // Función para editar comentario
  const handleEditComment = async (commentId) => {
    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    const comment = productComments[productId]?.find((c) => c.id === commentId);

    if (comment && comment.userId === userId) {
      // Si es comentario temporal/estático
      if (isTempOrStaticId(commentId)) {
        setEditingCommentId(commentId);
        setEditCommentText(comment.text);
        return;
      }

      // Para comentarios reales (ObjectId válido)
      setEditingCommentId(commentId);
      setEditCommentText(comment.text);

      // Si es producto dinámico y tenemos socket, emitir para consistencia
      if (!selectedProduct.esEstatico && socket) {
        socket.emit("edit-comment", {
          productId,
          commentId,
          text: comment.text,
          userId,
        });
      }
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!selectedProduct) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // Mostrar confirmación (igual que reseñas)
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción eliminará tu comentario permanentemente.",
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

    // Si es un ID temporal/estático
    if (isTempOrStaticId(commentId)) {
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (comment) => comment.id !== commentId
        ),
      }));

      toast.success("Comentario eliminado (local)");
      return;
    }

    // Para comentarios reales (igual que reseñas)
    try {
      // 1. Actualizar estado local inmediatamente
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.filter(
          (comment) => comment.id !== commentId
        ),
      }));

      // 2. Emitir socket (si está disponible)
      if (socket) {
        socket.emit("delete-comment", {
          productId,
          commentId,
          userId,
        });
      }

      // 3. Petición HTTP en segundo plano
      await axios.delete(
        `http://localhost:3005/api/products/${productId}/comments/${commentId}`,
        {
          data: { user: userId },
        }
      );

      toast.success("Comentario eliminado");
    } catch (error) {
      console.error("Error al eliminar comentario:", error);

      // Si el error es 404 (ya eliminado), no mostrar error
      if (error.response?.status !== 404) {
        toast.error("Error al eliminar el comentario");
      }
    }
  };

  // Función para guardar comentario editado
  const handleSaveEdit = async () => {
    if (!selectedProduct || !editingCommentId) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    const previousText = productComments[productId]?.find(
      (c) => c.id === editingCommentId
    )?.text;

    if (isTempOrStaticId(editingCommentId)) {
      // Actualizar solo localmente para comentarios temporales
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) =>
          comment.id === editingCommentId
            ? { ...comment, text: editCommentText }
            : comment
        ),
      }));

      // Emitir para sincronización
      if (socket) {
        socket.emit("update-comment", {
          productId,
          commentId: editingCommentId,
          text: editCommentText,
          userId,
          previousText,
        });
      }

      setEditingCommentId(null);
      setEditCommentText("");
      toast.success("Comentario actualizado");
      return;
    }

    // Para comentarios reales (igual que reseñas)
    try {
      await axios.put(
        `http://localhost:3005/api/products/${productId}/comments/${editingCommentId}`,
        {
          text: editCommentText,
          user: userId, // 🔥 Enviar 'user' igual que reseñas
        }
      );

      // Actualizar estado local
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) =>
          comment.id === editingCommentId
            ? { ...comment, text: editCommentText }
            : comment
        ),
      }));
      // Socket.io emitirá la actualización automáticamente
      setEditingCommentId(null);
      setEditCommentText("");
      toast.success("Comentario actualizado");
    } catch (error) {
      console.error("Error al editar comentario:", error);
      toast.error("Error al actualizar el comentario");
    }
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditCommentText("");
  };

  // Agrega estas funciones en Catalogo.js después de los otros handlers:

  // Función para dar like a reseña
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
      if (socket) {
        socket.emit("like-review", {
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
      if (socket) {
        socket.emit("review-like-error", {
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
  // Resto de tu código original (sin cambios)
  const todasLasImagenesInfinitas = useMemo(() => {
    const imagenesJabones = todasLasImagenes.map((img) => ({
      url: img.url,
      title: img.title,
      desc: img.desc,
    }));

    const imagenesCarrusel = carouselImages.map((img) => ({
      url: img.url,
      title: img.title,
      subtitle: img.subtitle,
    }));

    return [...imagenesJabones, ...imagenesCarrusel];
  }, []);

  const goToPrevSlide = () => {
    setCurrentSlide((prev) =>
      prev === 0 ? todasLasImagenesInfinitas.length - 1 : prev - 1
    );
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) =>
      prev === todasLasImagenesInfinitas.length - 1 ? 0 : prev + 1
    );
  };

  const jabonesFormateados = useMemo(
    () =>
      todasLasImagenes.map((jabon) => ({
        _id: `static_${jabon.id}`,
        nombre: jabon.title,
        descripcion: jabon.desc,
        precio: jabon.id * 50 + 99,
        imagen: jabon.url,
        categoria: "Jabones",
        esEstatico: true,
        detalles:
          "Jabón artesanal hecho con ingredientes 100% naturales. Ideal para todo tipo de piel.",
        caracteristicas: [
          "Natural",
          "Hipoalergénico",
          "Vegano",
          "Sin químicos",
        ],
        stock: Math.floor(Math.random() * 100) + 10,
        vendidos: Math.floor(Math.random() * 500) + 50,
      })),
    []
  );

  // Combinar productos dinámicos y estáticos
  useEffect(() => {
    if (!loading) {
      const combinados = [...productos, ...jabonesFormateados];
      setProductosCombinados(combinados);
    }
  }, [productos, loading, jabonesFormateados]);

  // ---------- Funciones del carrito mejoradas ----------
  const agregarAlCarrito = (producto) => {
    setCart((prev) => {
      const index = prev.findIndex((p) => p._id === producto._id);
      let next;
      if (index >= 0) {
        next = prev.map((p, i) =>
          i === index ? { ...p, cantidad: Number(p.cantidad || 0) + 1 } : p
        );
      } else {
        next = [
          ...prev,
          {
            ...producto,
            cantidad: 1,
            precio: Number(producto.precio || 0),
          },
        ];
      }
      saveCartToStorage(next);
      console.debug("[cart] agregar", producto._id, "->", next);
      return next;
    });
    toast.success(`${producto.nombre || producto.title} agregado al carrito!`, {
      autoClose: 1200,
    });
  };

  const eliminarDelCarrito = (producto) => {
    setCart((prev) => {
      const next = prev.filter((p) => p._id !== producto._id);
      saveCartToStorage(next);
      console.debug("[cart] eliminar", producto._id, "->", next);

      setTimeout(() => {
        if (next.length === 0) {
          toast.info("Carrito vaciado", { autoClose: 1500 });
        }
      }, 100);

      return next;
    });
    toast.error(`${producto.nombre || producto.title} eliminado`, {
      autoClose: 1200,
      position: "top-right",
    });
  };

  // ---------- Función de búsqueda mejorada ----------
  const productosFiltrados = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();

    return productosCombinados.filter((producto) => {
      // 1. Filtrar por categoría
      if (selectedCategory !== "todo") {
        if (producto.esEstatico) {
          // Productos estáticos (jabones)
          if (selectedCategory !== "jabones") return false;
        } else {
          // Productos dinámicos
          if (producto.categoria) {
            if (typeof producto.categoria === "string") {
              if (
                producto.categoria.toLowerCase() !==
                selectedCategory.toLowerCase()
              ) {
                return false;
              }
            } else if (producto.categoria._id) {
              if (
                producto.categoria._id.toString() !==
                selectedCategory.toString()
              ) {
                return false;
              }
            } else if (producto.categoria.nombre) {
              if (
                producto.categoria.nombre.toLowerCase() !==
                selectedCategory.toLowerCase()
              ) {
                return false;
              }
            } else {
              return false;
            }
          } else {
            return false;
          }
        }
      }

      // 2. Filtrar por búsqueda
      if (!searchTerm) return true;

      const nombre = (producto.nombre || producto.title || "").toLowerCase();
      const descripcion = (
        producto.descripcion ||
        producto.desc ||
        ""
      ).toLowerCase();
      const categoriaNombre =
        producto.categoria?.nombre?.toLowerCase() ||
        (typeof producto.categoria === "string"
          ? producto.categoria.toLowerCase()
          : "");

      return (
        nombre.includes(searchTerm) ||
        descripcion.includes(searchTerm) ||
        categoriaNombre.includes(searchTerm)
      );
    });
  }, [productosCombinados, search, selectedCategory]);

  // ---------- Efectos para manejar mensajes de búsqueda ----------
  useEffect(() => {
    if (search.trim()) {
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  }, [search]);

  // ---------- Resto de tus efectos y funciones ----------
  // REEMPLAZA el useEffect actual (línea 580) con:
  // Catalogo.js - en el useEffect que obtiene el userId
  useEffect(() => {
    const obtenerUserIdCorrecto = () => {
      // 1. Obtener email activo de sessionStorage
      const activeUser = sessionStorage.getItem("activeUser");

      if (activeUser) {
        // 2. Obtener userId almacenado con ese email
        const storedUserId = sessionStorage.getItem(`userId_${activeUser}`);
        const storedToken = sessionStorage.getItem(`token_${activeUser}`);

        if (storedUserId && isValidObjectId(storedUserId)) {
          console.log("✅ userId obtenido de sessionStorage:", storedUserId);
          setUserId(storedUserId);

          // También configurar token para Axios si es necesario
          if (storedToken) {
            axios.defaults.headers.common[
              "Authorization"
            ] = `Bearer ${storedToken}`;
          }
          return;
        } else {
          console.warn(
            "⚠️ userId en sessionStorage no es válido:",
            storedUserId
          );
        }
      }

      // 3. Verificar localStorage como fallback
      const token = localStorage.getItem("token");
      if (token) {
        try {
          // Verificar si es token JWT
          if (token.includes(".")) {
            const payload = JSON.parse(atob(token.split(".")[1]));
            if (payload.id && isValidObjectId(payload.id)) {
              console.log("✅ userId extraído de token JWT:", payload.id);
              setUserId(payload.id);
              return;
            }
          } else if (isValidObjectId(token)) {
            // Asumir que es userId directo
            setUserId(token);
            return;
          }
        } catch (e) {
          console.error("Error parseando token:", e);
        }
      }

      console.warn(
        "⚠️ No se pudo obtener userId válido, usuario no autenticado"
      );
      setUserId(null);
    };

    obtenerUserIdCorrecto();
  }, []);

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

  useEffect(() => {
    if (!socket) return;

    // Solicitar categorías cuando se conecta
    socket.emit("solicitar-categorias");

    // Configurar listeners para sincronización
    const handleCategoriaCreada = (nuevaCategoria) => {
      console.log("🆕 Nueva categoría recibida:", nuevaCategoria);
      setCategories((prev) => {
        // Evitar duplicados
        const exists = prev.some((cat) => cat._id === nuevaCategoria._id);
        if (exists) return prev;
        return [
          ...prev.filter((cat) => !cat.isAll),
          nuevaCategoria,
          prev.find((cat) => cat.isAll),
        ];
      });
    };

    const handleCategoriaActualizada = (categoriaActualizada) => {
      console.log("♻️ Categoría actualizada recibida:", categoriaActualizada);
      setCategories((prev) =>
        prev.map((cat) =>
          cat._id === categoriaActualizada._id ? categoriaActualizada : cat
        )
      );
    };

    const handleCategoriaEliminada = ({ _id: categoriaId }) => {
      console.log("🗑️ Categoría eliminada:", categoriaId);
      setCategories((prev) => prev.filter((cat) => cat._id !== categoriaId));
    };

    const handleListaCategorias = (categoriasRecibidas) => {
      console.log(
        "📦 Lista de categorías recibida:",
        categoriasRecibidas.length
      );
      const categoriasConTodo = [
        {
          _id: "todo",
          nombre: "Todo",
          icono: "🛍️",
          color: "#4F46E5",
          isAll: true,
        },
        ...categoriasRecibidas,
      ];
      setCategories(categoriasConTodo);
    };

    // Registrar listeners
    socket.on("categoriaCreada", handleCategoriaCreada);
    socket.on("categoriaActualizada", handleCategoriaActualizada);
    socket.on("categoriaEliminada", handleCategoriaEliminada);
    socket.on("lista-categorias", handleListaCategorias);

    // Limpiar listeners
    return () => {
      socket.off("categoriaCreada", handleCategoriaCreada);
      socket.off("categoriaActualizada", handleCategoriaActualizada);
      socket.off("categoriaEliminada", handleCategoriaEliminada);
      socket.off("lista-categorias", handleListaCategorias);
    };
  }, [socket]);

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

  const getSelectedCategoryName = () => {
    if (selectedCategory === "todo") return "Todo";

    const category = categories.find(
      (cat) =>
        cat._id === selectedCategory ||
        (cat._id && cat._id.toString() === selectedCategory.toString())
    );

    return category ? category.nombre : "Categoría no encontrada";
  };

  // ---------- Fetch productos ----------
  const fetchProductos = useCallback(async () => {
    try {
      const res = await axios.get(
        "http://localhost:3005/api/users/productos/catalogo"
      );
      setProductos(res.data.productos || []);
    } catch (err) {
      console.error("Error cargando productos:", err);
      setProductos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProductos();
  }, [fetchProductos]);

  // ---------- Inicializar desde localStorage ----------
  useEffect(() => {
    try {
      const cartRaw = localStorage.getItem(STORAGE_CART_KEY);
      const descRaw = localStorage.getItem(STORAGE_DESC_KEY);

      let loadedCart = [];
      if (cartRaw) {
        const parsed = safeParse(cartRaw);
        if (Array.isArray(parsed)) {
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

  // ---------- Funciones del carrito ----------
  const aumentarCantidad = (producto) => {
    setCart((prev) => {
      const next = prev.map((p) =>
        p._id === producto._id
          ? { ...p, cantidad: Number(p.cantidad || 0) + 1 }
          : p
      );
      saveCartToStorage(next);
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
      return next;
    });
  };

  // ---------- Cálculos del carrito ----------
  const totalCarrito = cart.reduce(
    (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0),
    0
  );

  useEffect(() => {
    if (descuento > 0) {
      setTotalConDescuento(
        Number((totalCarrito * (1 - descuento / 100)).toFixed(2))
      );
    } else {
      setTotalConDescuento(Number(totalCarrito.toFixed(2)));
    }
  }, [cart, descuento, totalCarrito]);

  // Agrega esta función en tu componente
  const getShareCapabilities = () => {
    const capabilities = {
      hasWebShareAPI: !!navigator.share,
      canShareFiles: false,
      canShareText: false,
    };

    if (navigator.share) {
      // Verificar qué tipos de datos puede compartir
      try {
        capabilities.canShareText = navigator.canShare
          ? navigator.canShare({ title: "Test", text: "Test" })
          : true;

        capabilities.canShareFiles = navigator.canShare
          ? navigator.canShare({ files: [new File([], "test.jpg")] })
          : false;
      } catch (e) {
        // Si canShare no está disponible, asumir capacidades básicas
        capabilities.canShareText = true;
        capabilities.canShareFiles = false;
      }
    }

    return capabilities;
  };

  // Opcional: mostrar indicador de compatibilidad
  useEffect(() => {
    const capabilities = getShareCapabilities();
    console.log("Capacidades de Web Share API:", capabilities);
  }, []);
  // ---------- Aplicar descuento ----------
  const handleAplicarDescuento = async (e) => {
    e.preventDefault();
    const code = codigoDescuento.trim();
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
    toast.info("Carrito vaciado", {
      position: "top-center",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "colored",
    });
  };

  // Editar reseña
  const handleEditReview = async (reviewId, newText) => {
    if (!selectedProduct || !requireLogin("editar reseñas")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    console.log("✏️ Editando reseña:", {
      reviewId,
      productId,
      userId,
      newText,
    });

    // Declarar previousText aquí
    let previousText = "";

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

      previousText = reviewToEdit.text;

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
      if (socket) {
        socket.emit("update-review", {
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
      if (socket) {
        socket.emit("review-update-error", {
          productId,
          reviewId,
          previousText,
        });
      }

      toast.error("Error al actualizar la reseña");
    }
  };

  // Eliminar reseña
  // Reemplaza tu función handleDeleteReview con esta versión mejorada:
  const handleDeleteReview = async (reviewId) => {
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

    // Declarar reviewToDelete aquí
    let reviewToDelete = null;

    try {
      // Guardar reseña para poder revertir si hay error
      reviewToDelete = productReviews[productId]?.find(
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
      if (socket) {
        socket.emit("delete-review", {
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
      if (socket) {
        socket.emit("review-delete-error", {
          productId,
          reviewId,
          reviewData: reviewToDelete,
        });
      }

      toast.error("Error al eliminar la reseña");
    }
  };

  const handleLikeComment = async (commentId) => {
    if (!requireLogin("dar like a comentarios")) return;
    if (!selectedProduct) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // Para comentarios temporales/estáticos
    if (isTempOrStaticId(commentId)) {
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) => {
          if (comment.id === commentId) {
            const isCurrentlyLiked =
              comment.isLiked || comment.likedBy?.includes(userId);
            return {
              ...comment,
              likes: isCurrentlyLiked
                ? (comment.likes || 0) - 1
                : (comment.likes || 0) + 1,
              isLiked: !isCurrentlyLiked,
              likedBy: isCurrentlyLiked
                ? (comment.likedBy || []).filter((id) => id !== userId)
                : [...(comment.likedBy || []), userId],
            };
          }
          return comment;
        }),
      }));
      toast.info("Like procesado (modo local)");
      return;
    }

    // Para comentarios reales (igual que reseñas)
    try {
      const response = await axios.post(
        `http://localhost:3005/api/products/${productId}/comments/${commentId}/like`,
        { user: userId } // 🔥 Enviar 'user' igual que reseñas
      );

      // Actualizar estado local con la respuesta
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              likes: response.data.likes,
              isLiked: response.data.isLiked,
              likedBy: response.data.likedBy || [],
            };
          }
          return comment;
        }),
      }));
    } catch (error) {
      console.error("Error al dar like al comentario:", error);
      toast.error("Error al dar like");
    }
  };

  const handleReplyToComment = async (commentId, replyText) => {
    if (!selectedProduct || !replyText.trim()) return;
    if (!requireLogin("responder a comentarios")) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // 🔥 VERIFICAR SI commentId ES UN ObjectId VÁLIDO O UN ID TEMPORAL
    const isTempCommentId = isTempOrStaticId(commentId);

    if (isTempCommentId) {
      // Si es un ID temporal o estático, manejar localmente
      console.log("📝 Respuesta a comentario temporal/estático:", commentId);

      const tempReply = {
        id: `temp_reply_${Date.now()}`,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        date: new Date().toISOString().split("T")[0],
        text: replyText,
      };

      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: [...(comment.replies || []), tempReply],
            };
          }
          return comment;
        }),
      }));

      setReplyingToCommentId(null);
      setReplyText("");
      toast.success("Respuesta agregada (modo local)");
      return;
    }

    // Si es un ObjectId válido, proceder con la API
    try {
      // 🔥 CREAR ID TEMPORAL PARA FEEDBACK INMEDIATO
      const tempReplyId = `temp_reply_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      const tempReply = {
        id: tempReplyId,
        userId: userId,
        userName: userInfo?.username || "Tú",
        userAvatar: userInfo?.avatarImage || generateAvatar(userId),
        date: new Date().toISOString().split("T")[0],
        text: replyText,
        isTemp: true,
      };

      // 🔥 ACTUALIZAR ESTADO LOCAL
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: [...(comment.replies || []), tempReply],
            };
          }
          return comment;
        }),
      }));

      setReplyingToCommentId(null);
      setReplyText("");

      // 🔥 SOLO PROCEDER CON SOCKET.IO SI EL PRODUCTO NO ES ESTÁTICO
      if (!selectedProduct.esEstatico) {
        if (socket) {
          socket.emit("reply-comment", {
            productId,
            commentId,
            text: replyText,
            userId,
            tempReplyId,
          });
        }

        // 🔥 PETICIÓN HTTP EN SEGUNDO PLANO
        setTimeout(async () => {
          try {
            const response = await axios.post(
              `http://localhost:3005/api/products/${productId}/comments/${commentId}/reply`,
              {
                text: replyText,
                userId: userId,
              }
            );

            if (response.data.success) {
              // 🔥 REMOVER TEMPORAL Y AGREGAR RESPUESTA REAL
              const realReply = response.data.reply;

              setProductComments((prev) => ({
                ...prev,
                [productId]: prev[productId]?.map((comment) => {
                  if (comment.id === commentId) {
                    return {
                      ...comment,
                      replies: [
                        ...comment.replies.filter((r) => r.id !== tempReplyId),
                        realReply,
                      ],
                    };
                  }
                  return comment;
                }),
              }));
            }
          } catch (apiError) {
            console.warn("⚠️ Error en API de respuesta:", apiError.message);
            // Mantener respuesta temporal
            toast.info("Respuesta publicada (modo local)");
          }
        }, 0);
      } else {
        toast.success("Respuesta agregada (producto estático)");
      }
    } catch (error) {
      console.error("❌ Error en handleReplyToComment:", error);

      // 🔥 REMOVER RESPUESTA TEMPORAL EN CASO DE ERROR
      setProductComments((prev) => ({
        ...prev,
        [productId]: prev[productId]?.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: comment.replies.filter((r) => !r.isTemp),
            };
          }
          return comment;
        }),
      }));

      toast.error("Error al publicar la respuesta");
    }
  };

  const handleNewReviewWithDeduplication = (productId, newReview) => {
    console.log("🔄 Procesando reseña con deduplicación:", {
      productId,
      reviewId: newReview.id,
      userId: newReview.userId,
    });

    setProductReviews((prev) => {
      const currentReviews = prev[productId] || [];

      // 🔥 VERIFICACIÓN MÁS EXHAUSTIVA DE DUPLICADOS
      const isDuplicate = currentReviews.some((review) => {
        // Verificar por ID (incluyendo _id)
        if (review.id === newReview.id || review._id === newReview._id) {
          console.log("🚫 Duplicado por ID:", review.id);
          return true;
        }

        // Verificar por ID temporal
        if (
          review.isTemp &&
          newReview.isTemp &&
          review.userId === newReview.userId
        ) {
          console.log("🚫 Duplicado temporal mismo usuario:", review.userId);
          return true;
        }

        // Verificar por contenido similar reciente
        const isRecent = Date.now() - new Date(review.date).getTime() < 5000; // 5 segundos
        const sameContent = review.text === newReview.text;
        const sameUser = review.userId === newReview.userId;
        const sameRating = review.rating === newReview.rating;

        if (isRecent && sameContent && sameUser && sameRating) {
          console.log("🚫 Duplicado por contenido reciente:", review.text);
          return true;
        }

        return false;
      });

      if (isDuplicate) {
        console.log("🚫 Reseña duplicada ignorada:", newReview.id);
        return prev;
      }

      // 🔥 FILTRAR RESEÑAS TEMPORALES DEL MISMO USUARIO
      const filteredReviews = currentReviews.filter(
        (review) => !(review.isTemp && review.userId === newReview.userId)
      );

      console.log("✅ Nueva reseña agregada:", newReview.id);
      return {
        ...prev,
        [productId]: [newReview, ...filteredReviews],
      };
    });
  };

  <ReviewCommentSync
    socket={socket}
    selectedProduct={selectedProduct}
    productReviews={productReviews}
    setProductReviews={setProductReviews}
    productComments={productComments}
    setProductComments={setProductComments}
    userId={userId}
  />;

  const handleShareProduct = async () => {
    if (!selectedProduct) return;

    // 1. Obtener datos REALES del producto
    const productTitle = selectedProduct.nombre || selectedProduct.title;
    const productDescription =
      selectedProduct.descripcion ||
      selectedProduct.desc ||
      "Producto de calidad";
    const productPrice = selectedProduct.precio || 0;
    const productImageUrl = selectedProduct.imagen || selectedProduct.url;

    // 2. URL ESPECÍFICA del producto (no la página actual)
    const baseUrl = window.location.origin;
    const productId = selectedProduct._id || `static_${selectedProduct.id}`;
    const productUrl = `${baseUrl}/product/${productId}`; // URL específica

    // 3. Texto REAL para compartir
    const shareText = `🛍️ ${productTitle}\n💰 Precio: $${productPrice}\n${productDescription.substring(
      0,
      150
    )}...\n\n👉 Ver producto: ${productUrl}`;

    // 4. URL de WhatsApp con datos REALES
    const whatsappText = `¡Mira este producto!\n\n${productTitle}\nPrecio: $${productPrice}\n${productDescription.substring(
      0,
      120
    )}...\n\n${productUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
      whatsappText
    )}`;

    try {
      // 5. Intentar Web Share API con IMAGEN REAL como archivo
      if (
        navigator.share &&
        (window.isSecureContext || window.location.hostname === "localhost")
      ) {
        try {
          const shareData = {
            title: `🛍️ ${productTitle} - $${productPrice}`,
            text: `${productDescription.substring(0, 100)}...\n\n${productUrl}`,
            url: productUrl,
          };

          // 6. INTENTAR INCLUIR LA IMAGEN REAL COMO ARCHIVO
          if (navigator.canShare) {
            try {
              // Convertir URL de imagen a Blob
              const response = await fetch(productImageUrl);
              if (!response.ok) throw new Error("No se pudo cargar la imagen");

              const imageBlob = await response.blob();

              // Crear archivo con nombre relevante
              const imageFile = new File(
                [imageBlob],
                `producto-${productTitle
                  .toLowerCase()
                  .replace(/\s+/g, "-")}.jpg`,
                {
                  type: imageBlob.type || "image/jpeg",
                  lastModified: Date.now(),
                }
              );

              // Verificar si el navegador puede compartir este archivo
              if (navigator.canShare({ files: [imageFile] })) {
                shareData.files = [imageFile];
                console.log("✅ Imagen incluida para compartir");
              }
            } catch (imgError) {
              console.warn("⚠️ No se pudo incluir la imagen:", imgError);
              // Continuar sin imagen
            }
          }

          // 7. Compartir usando el diálogo nativo
          await navigator.share(shareData);

          // Éxito - registro y feedback
          console.log("✅ Producto compartido exitosamente:", {
            title: productTitle,
            url: productUrl,
            withImage: !!shareData.files,
          });

          toast.success("¡Producto compartido!");
          return;
        } catch (shareError) {
          // Manejar errores específicos de Web Share API
          if (shareError.name === "AbortError") {
            console.log("Usuario canceló el compartir");
            return; // Usuario canceló, no hacer nada
          }

          if (shareError.name === "NotAllowedError") {
            console.warn("Permiso denegado para compartir");
          }

          console.warn("Web Share API falló:", shareError);
          throw new Error("Web Share falló");
        }
      }

      // 8. FALLBACK: Modal SweetAlert con datos REALES
      Swal.fire({
        title: "Compartir producto",
        html: `
      <div class="text-center p-2">
        <!-- IMAGEN REAL del producto -->
        <img src="${productImageUrl}" 
             alt="${productTitle}" 
             class="w-40 h-40 object-cover rounded-xl mx-auto mb-4 border-2 border-gray-200"
             onerror="this.src='/placeholder-product.png'">
        
        <!-- DATOS REALES del producto -->
        <div class="bg-white rounded-lg p-4 mb-4 shadow-sm">
          <h3 class="text-lg font-bold text-gray-800 mb-1">${productTitle}</h3>
          <p class="text-xl font-bold text-indigo-600 mb-2">$${productPrice}</p>
          <p class="text-sm text-gray-600 mb-3 line-clamp-2">
            ${productDescription.substring(0, 80)}${
          productDescription.length > 80 ? "..." : ""
        }
          </p>
          
          <div class="text-xs text-gray-400 mb-4 p-2 bg-gray-50 rounded">
            <strong>Enlace del producto:</strong>
            <div class="truncate text-gray-600 mt-1">${productUrl}</div>
          </div>
        </div>
        
        <!-- OPCIONES DE COMPARTIR REALES -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <!-- WhatsApp con datos REALES -->
          <a href="${whatsappUrl}" 
             target="_blank" 
             rel="noopener noreferrer"
             class="flex flex-col items-center justify-center p-3 bg-green-50 rounded-xl hover:bg-green-100 transition-all duration-200 hover:scale-105 active:scale-95 text-center no-underline">
            <span class="text-2xl mb-2">💬</span>
            <span class="text-sm font-semibold text-gray-800">WhatsApp</span>
            <span class="text-xs text-gray-500 mt-1">Enviar mensaje</span>
          </a>
          
          <!-- Copiar enlace REAL -->
          <button id="copyBtn" 
                  class="flex flex-col items-center justify-center p-3 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-all duration-200 hover:scale-105 active:scale-95">
            <span class="text-2xl mb-2">📋</span>
            <span class="text-sm font-semibold text-gray-800">Copiar</span>
            <span class="text-xs text-gray-500 mt-1">Enlace y datos</span>
          </button>
          
          <!-- Twitter con datos REALES -->
          <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(
            `🛍️ ${productTitle} - $${productPrice}\n${productDescription.substring(
              0,
              100
            )}...`
          )}&url=${encodeURIComponent(productUrl)}" 
             target="_blank" 
             rel="noopener noreferrer"
             class="flex flex-col items-center justify-center p-3 bg-blue-50 rounded-xl hover:bg-blue-100 transition-all duration-200 hover:scale-105 active:scale-95 text-center no-underline">
            <span class="text-2xl mb-2">🐦</span>
            <span class="text-sm font-semibold text-gray-800">Twitter</span>
            <span class="text-xs text-gray-500 mt-1">Compartir tweet</span>
          </a>
          
          <!-- Facebook con datos REALES -->
          <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            productUrl
          )}&quote=${encodeURIComponent(`${productTitle} - $${productPrice}`)}" 
             target="_blank" 
             rel="noopener noreferrer"
             class="flex flex-col items-center justify-center p-3 bg-blue-100 rounded-xl hover:bg-blue-200 transition-all duration-200 hover:scale-105 active:scale-95 text-center no-underline">
            <span class="text-2xl mb-2">📘</span>
            <span class="text-sm font-semibold text-gray-800">Facebook</span>
            <span class="text-xs text-gray-500 mt-1">Publicar</span>
          </a>
          
          <!-- Email con datos REALES -->
          <a href="mailto:?subject=${encodeURIComponent(
            `🛍️ ${productTitle} - $${productPrice}`
          )}&body=${encodeURIComponent(
          `${productDescription}\n\n${productUrl}`
        )}" 
             class="flex flex-col items-center justify-center p-3 bg-purple-50 rounded-xl hover:bg-purple-100 transition-all duration-200 hover:scale-105 active:scale-95 text-center no-underline">
            <span class="text-2xl mb-2">📧</span>
            <span class="text-sm font-semibold text-gray-800">Email</span>
            <span class="text-xs text-gray-500 mt-1">Enviar correo</span>
          </a>
          
          <!-- Telegram con datos REALES -->
          <a href="https://t.me/share/url?url=${encodeURIComponent(
            productUrl
          )}&text=${encodeURIComponent(`${productTitle} - $${productPrice}`)}" 
             target="_blank" 
             rel="noopener noreferrer"
             class="flex flex-col items-center justify-center p-3 bg-sky-50 rounded-xl hover:bg-sky-100 transition-all duration-200 hover:scale-105 active:scale-95 text-center no-underline">
            <span class="text-2xl mb-2">📱</span>
            <span class="text-sm font-semibold text-gray-800">Telegram</span>
            <span class="text-xs text-gray-500 mt-1">Enviar mensaje</span>
          </a>
        </div>
        
        <div class="text-xs text-gray-400 mt-4 pt-3 border-t">
          <p>ℹ️ El enlace copiará todos los datos del producto</p>
        </div>
      </div>
      `,
        showConfirmButton: false,
        showCloseButton: true,
        width: 500,
        backdrop: true,
        didOpen: () => {
          // 9. Manejar copia de datos REALES
          const copyBtn = document.getElementById("copyBtn");
          if (copyBtn) {
            copyBtn.addEventListener("click", async () => {
              try {
                // Texto completo con todos los datos REALES
                const textToCopy = `
🛍️ ${productTitle}
💰 Precio: $${productPrice}
📝 ${productDescription}
🔗 ${productUrl}
              `.trim();

                await navigator.clipboard.writeText(textToCopy);

                // Feedback visual mejorado
                copyBtn.innerHTML = `
                <span class="text-2xl mb-2">✅</span>
                <span class="text-sm font-semibold text-green-600">¡Copiado!</span>
                <span class="text-xs text-green-500 mt-1">Todo el contenido</span>
              `;
                copyBtn.classList.remove("bg-indigo-50", "hover:bg-indigo-100");
                copyBtn.classList.add(
                  "bg-green-50",
                  "border-2",
                  "border-green-200"
                );

                // Volver al estado original después de 2 segundos
                setTimeout(() => {
                  copyBtn.innerHTML = `
                  <span class="text-2xl mb-2">📋</span>
                  <span class="text-sm font-semibold text-gray-800">Copiar</span>
                  <span class="text-xs text-gray-500 mt-1">Enlace y datos</span>
                `;
                  copyBtn.classList.remove(
                    "bg-green-50",
                    "border-2",
                    "border-green-200"
                  );
                  copyBtn.classList.add("bg-indigo-50", "hover:bg-indigo-100");
                }, 2000);

                // Notificación adicional
                toast.success("¡Datos del producto copiados al portapapeles!", {
                  position: "bottom-center",
                  autoClose: 2000,
                });
              } catch (error) {
                console.error("Error al copiar:", error);
                copyBtn.innerHTML = `
                <span class="text-2xl mb-2">❌</span>
                <span class="text-sm font-semibold text-red-600">Error</span>
                <span class="text-xs text-red-500 mt-1">Intenta de nuevo</span>
              `;
                copyBtn.classList.remove("bg-indigo-50", "hover:bg-indigo-100");
                copyBtn.classList.add(
                  "bg-red-50",
                  "border-2",
                  "border-red-200"
                );

                toast.error("Error al copiar, intenta de nuevo");
              }
            });
          }
        },
      });
    } catch (error) {
      console.error("❌ Error general al compartir:", error);

      // Fallback simple para errores graves
      if (error.name !== "AbortError") {
        Swal.fire({
          title: "Compartir producto",
          html: `
          <div class="text-center p-4">
            <div class="text-4xl mb-4">📤</div>
            <h3 class="text-lg font-bold mb-2">${productTitle}</h3>
            <p class="text-gray-600 mb-4">$${productPrice}</p>
            <div class="bg-gray-100 p-3 rounded-lg mb-4 text-left">
              <p class="text-sm font-mono break-all">${productUrl}</p>
            </div>
            <p class="text-sm text-gray-500">Copia manualmente el enlace para compartir</p>
          </div>
        `,
          confirmButtonText: "Entendido",
          width: 400,
        });
      }
    }
  };

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-indigo-100 text-gray-800 relative overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center p-6 backdrop-blur-md bg-white/40 shadow-sm sticky top-0 z-50">
        <h1 className="text-2xl font-bold text-indigo-700">MiTienda 🛍️</h1>
        <EliminarCuenta />
        <div className="flex items-center gap-2 bg-white/60 rounded-full px-4 py-2 shadow-inner w-1/3">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Buscar productos..."
            className="bg-transparent w-full focus:outline-none text-gray-700 placeholder-gray-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <Link to="/usuariosList">
            <button
              onMouseEnter={() => setIsHoveringUsers(true)}
              onMouseLeave={() => setIsHoveringUsers(false)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-full 
                bg-gradient-to-r from-teal-500 to-emerald-600
                hover:from-teal-600 hover:to-emerald-700
                text-white font-medium text-sm
                shadow-lg hover:shadow-xl
                transform transition-all duration-300
                ${isHoveringUsers ? "scale-105 translate-x-1" : "scale-100"}
                active:scale-95
              `}
            >
              <Users size={18} />
              <span>Contactos</span>
              <ChevronRight
                size={16}
                className={`transition-transform duration-300 ${
                  isHoveringUsers ? "translate-x-1" : ""
                }`}
              />
            </button>
          </Link>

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
        {categories.map((cat) => {
          // Para categorías dinámicas, obtener el color e icono
          const color = cat.color || "#4F46E5";
          const icono = cat.icono || "📦";

          return (
            <button
              key={cat._id}
              onClick={() => setSelectedCategory(cat._id)}
              className={`px-5 py-2 rounded-full font-medium shadow-sm transition-all duration-300 flex items-center gap-2 ${
                selectedCategory === cat._id
                  ? "text-white scale-105"
                  : "bg-white/60 text-gray-700 hover:bg-gray-100"
              }`}
              style={{
                backgroundColor: selectedCategory === cat._id ? color : "",
              }}
              title={cat.nombre}
            >
              <span>{icono}</span>
              <span>{cat.nombre}</span>
            </button>
          );
        })}
      </section>
      {/* Botones adicionales */}
      <div className="flex justify-center gap-4 mb-6">
        <Link to="/ai-chat">
          <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg transition-all duration-300 flex items-center gap-2">
            <span className="text-lg">🤖</span>
            Chat con IA
          </button>
        </Link>
      </div>

      {/* Galería Combinada */}
      <main className="px-8 py-6">
        {!showSearchResults && (
          <>
            <div className="px-8 mb-10">
              <div className="relative h-64 md:h-80 lg:h-96 rounded-2xl overflow-hidden shadow-xl">
                {/* Imagen actual */}
                <img
                  src={todasLasImagenesInfinitas[currentSlide].url}
                  alt={
                    todasLasImagenesInfinitas[currentSlide].title ||
                    "Imagen del carrusel"
                  }
                  className="w-full h-full object-cover"
                />

                {/* Overlay de texto */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center pl-8 md:pl-16">
                  <div className="text-white max-w-2xl">
                    <h3 className="text-2xl md:text-3xl font-bold mb-2">
                      {todasLasImagenesInfinitas[currentSlide].title ||
                        "Imagen " + (currentSlide + 1)}
                    </h3>
                    <p className="text-lg md:text-xl opacity-90">
                      {todasLasImagenesInfinitas[currentSlide].subtitle ||
                        todasLasImagenesInfinitas[currentSlide].desc ||
                        "Descripción de la imagen"}
                    </p>
                  </div>
                </div>

                {/* BOTÓN < (ANTERIOR) */}
                <button
                  onClick={goToPrevSlide}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 text-white p-4 rounded-full hover:bg-black/80 transition-all hover:scale-110"
                >
                  <ChevronLeft size={28} />
                </button>

                {/* BOTÓN > (SIGUIENTE) */}
                <button
                  onClick={goToNextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 text-white p-4 rounded-full hover:bg-black/80 transition-all hover:scale-110"
                >
                  <ChevronRight size={28} />
                </button>
              </div>
            </div>
          </>
        )}

        {/* Mensaje de búsqueda */}
        {showSearchResults && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Search className="text-indigo-600" />
                <div>
                  <h3 className="font-semibold text-indigo-800">
                    Resultados de búsqueda
                  </h3>
                  <p className="text-sm text-gray-600">
                    {search && `Buscando: "${search}"`}
                    {selectedCategory !== "todo" &&
                      ` • Categoría: ${getSelectedCategoryName()}`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSearch("");
                  setCategories("Todo");
                }}
                className="text-sm text-gray-500 hover:text-indigo-600"
              >
                Limpiar filtros
              </button>
            </div>
          </motion.div>
        )}

        {/* Galería de productos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="inline-block rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"
              />
              <p className="text-gray-500 mt-4 animate-pulse">
                Cargando productos...
              </p>
            </div>
          ) : productosFiltrados.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="col-span-full text-center py-16"
            >
              <div className="inline-block p-6 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl shadow-lg">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">
                  No se encontraron productos
                </h3>
                <p className="text-gray-500 mb-4">
                  {search
                    ? `No hay resultados para "${search}"${
                        selectedCategory !== "todo"
                          ? ` en ${getSelectedCategoryName()}`
                          : ""
                      }`
                    : `No hay productos disponibles${
                        selectedCategory !== "todo"
                          ? ` en ${getSelectedCategoryName()}`
                          : ""
                      }`}
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setCategories("Todo");
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  Ver todos los productos
                </button>
              </div>
            </motion.div>
          ) : (
            productosFiltrados.map((producto) => (
              <motion.div
                key={producto._id || `static-${producto.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white/70 backdrop-blur-md rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
                onClick={() => openProductModal(producto)}
              >
                <div className="relative overflow-hidden h-48">
                  <img
                    src={producto.imagen || producto.url || "/placeholder.png"}
                    alt={producto.nombre || producto.title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  />
                  {producto.esEstatico && (
                    <div className="absolute top-2 right-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
                      🧼 Nuevo
                    </div>
                  )}
                  <button
                    className="absolute top-2 left-2 p-2 bg-white/80 rounded-full hover:bg-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(producto._id || `static-${producto.id}`);
                      toast.info(
                        favorites[producto._id || `static-${producto.id}`]
                          ? "Eliminado de favoritos"
                          : "Agregado a favoritos"
                      );
                    }}
                  >
                    <Heart
                      size={18}
                      className={
                        favorites[producto._id || `static-${producto.id}`]
                          ? "fill-red-500 text-red-500"
                          : "text-gray-600"
                      }
                    />
                  </button>
                </div>
                <div className="p-4 flex flex-col gap-2">
                  <h3 className="font-semibold text-lg text-gray-800 truncate">
                    {producto.nombre || producto.title}
                  </h3>
                  <p className="text-gray-500 text-sm line-clamp-2">
                    {producto.descripcion || producto.desc}
                  </p>
                  <div className="flex justify-between items-center mt-2">
                    <div>
                      <span className="text-indigo-700 font-bold text-lg">
                        ${producto.precio || (producto.id * 50 + 99).toFixed(2)}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        {producto.categoria}
                      </span>
                    </div>
                    <button
                      className="px-3 py-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-sm hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-md hover:shadow-lg"
                      onClick={(e) => {
                        e.stopPropagation();
                        agregarAlCarrito(producto);
                      }}
                    >
                      Agregar
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </main>

      {/* MODAL DE PRODUCTO DETALLADO */}
      <AnimatePresence>
        {showProductModal && selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={closeProductModal}
          >
            <motion.div
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header del modal */}
              <div className="flex justify-between items-center p-6 border-b">
                <h2 className="text-2xl font-bold text-gray-800">
                  {selectedProduct.nombre || selectedProduct.title}
                </h2>
                <button
                  onClick={closeProductModal}
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Contenido scrollable */}
              <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                  {/* Columna izquierda - Imágenes */}
                  <div>
                    {/* Imagen principal */}
                    <div className="relative h-80 md:h-96 rounded-2xl overflow-hidden mb-4">
                      <img
                        src={
                          selectedProduct.imagen ||
                          selectedProduct.url ||
                          "/placeholder.png"
                        }
                        alt={selectedProduct.nombre || selectedProduct.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() =>
                          toggleFavorite(
                            selectedProduct._id ||
                              `static-${selectedProduct.id}`
                          )
                        }
                        className="absolute top-4 right-4 p-3 bg-white/80 rounded-full hover:bg-white"
                      >
                        <Heart
                          size={24}
                          className={
                            favorites[
                              selectedProduct._id ||
                                `static-${selectedProduct.id}`
                            ]
                              ? "fill-red-500 text-red-500"
                              : "text-gray-600"
                          }
                        />
                      </button>
                      <div className="absolute bottom-4 left-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
                        {selectedImageIndex + 1}/1
                      </div>
                    </div>

                    {/* Acciones rápidas */}
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => {
                          agregarAlCarrito(selectedProduct);
                          toast.success("Agregado al carrito");
                        }}
                        className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition flex items-center justify-center gap-2"
                      >
                        <ShoppingBag size={20} />
                        Agregar al carrito
                      </button>
                      {/* En las acciones rápidas del modal de producto, reemplaza el botón de compartir por este: */}
                      <button
                        onClick={handleShareProduct}
                        className="p-3 border-2 border-gray-300 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all duration-200 group"
                        title="Compartir producto"
                        aria-label="Compartir producto"
                      >
                        <div className="flex items-center gap-2">
                          <Share2
                            size={20}
                            className="text-gray-600 group-hover:text-indigo-600 transition-colors"
                          />
                          <span className="text-sm font-medium group-hover:text-indigo-600">
                            Compartir
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Columna derecha - Información */}
                  <div>
                    {/* Precio y rating */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-3xl font-bold text-indigo-700">
                          ${selectedProduct.precio || 99}.00
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={20}
                              className="fill-yellow-400 text-yellow-400"
                            />
                          ))}
                          <span className="ml-2 text-gray-600">(4.8/5)</span>
                        </div>
                      </div>
                      <p className="text-gray-500">
                        {selectedProduct.descripcion || selectedProduct.desc}
                      </p>
                    </div>

                    {/* Características */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">
                        Características
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                          <Package size={18} className="text-indigo-600" />
                          <span className="text-sm">100% Natural</span>
                        </div>
                        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                          <Shield size={18} className="text-green-600" />
                          <span className="text-sm">Hipoalergénico</span>
                        </div>
                        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                          <Tag size={18} className="text-purple-600" />
                          <span className="text-sm">Vegano</span>
                        </div>
                        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                          <CheckCircle size={18} className="text-blue-600" />
                          <span className="text-sm">Certificado</span>
                        </div>
                      </div>
                    </div>

                    {/* Detalles */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">
                        Detalles del producto
                      </h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Categoría:</span>
                          <span className="font-medium">
                            {selectedProduct.categoria}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">
                            Stock disponible:
                          </span>
                          <span className="font-medium">
                            {selectedProduct.stock || 50} unidades
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Vendidos:</span>
                          <span className="font-medium">
                            {selectedProduct.vendidos || 125}+
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Cantidad */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">Cantidad</h3>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center border rounded-lg">
                          <button
                            onClick={() =>
                              setQuantity(Math.max(1, quantity - 1))
                            }
                            className="px-4 py-2 hover:bg-gray-100"
                          >
                            -
                          </button>
                          <span className="px-4 py-2 w-16 text-center">
                            {quantity}
                          </span>
                          <button
                            onClick={() => setQuantity(quantity + 1)}
                            className="px-4 py-2 hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-sm text-gray-500">
                          Disponible: {selectedProduct.stock || 50} unidades
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pestañas de información */}
                <div className="border-t px-8">
                  <div className="flex border-b">
                    {["Descripción", "Reseñas", "Comentarios", "Envío"].map(
                      (tab) => (
                        <button
                          key={tab}
                          className="px-6 py-4 font-medium border-b-2 border-transparent hover:text-indigo-600"
                        >
                          {tab}
                        </button>
                      )
                    )}
                  </div>

                  {/* Contenido de pestañas */}
                  <div className="p-8">
                    {/* SECCIÓN DE RESEÑAS */}
                    <div className="mb-8">
                      <h3 className="text-xl font-bold mb-6">
                        Reseñas de clientes
                      </h3>

                      {/* Estadísticas de reseñas */}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        <div>
                          <div className="text-5xl font-bold text-gray-800 mb-2">
                            {(() => {
                              const reviews =
                                productReviews[selectedProduct._id] || [];
                              if (reviews.length === 0) return "0.0";

                              const totalRating = reviews.reduce(
                                (acc, r) => acc + (r.rating || 0),
                                0
                              );
                              const avgRating = totalRating / reviews.length;
                              return avgRating.toFixed(1);
                            })()}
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
                          </div>

                          <p className="text-gray-600 mb-4">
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
                                <div className="p-2 bg-blue-50 rounded-lg mb-4">
                                  <p className="text-sm text-blue-700">
                                    <strong>Tus reseñas:</strong>{" "}
                                    {userReviews.length} reseña(s)
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>

                        <div>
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
                                className="flex items-center gap-2 mb-2"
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
                      </div>

                      {/* Agregar reseña */}
                      <div className="bg-gray-50 p-6 rounded-2xl mb-8">
                        <h4 className="font-semibold mb-4">
                          ¿Cómo calificarías este producto? Puedes agregar mas
                          reseñas si ya has comentado antes.
                        </h4>
                        {(() => {
                          const existingUserReview = productReviews[
                            selectedProduct._id
                          ]?.find((r) => r.userId === getCurrentUserId());

                          if (existingUserReview) {
                            return (
                              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <p className="text-sm text-blue-700">
                                  <strong>Tu reseña actual:</strong>{" "}
                                  {existingUserReview.rating} ⭐ - "
                                  {existingUserReview.text}"
                                </p>
                              </div>
                            );
                          }
                          return null;
                        })()}

                        <div className="flex items-center gap-2 mb-4">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => setUserRating(star)}
                              className="p-1"
                            >
                              <Star
                                size={28}
                                className={
                                  star <= userRating
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-gray-300"
                                }
                              />
                            </button>
                          ))}
                        </div>
                        <textarea
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="Comparte tu experiencia con este producto..."
                          className="w-full p-3 border rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          rows={3}
                        />
                        <button
                          onClick={handleAddReview}
                          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                        >
                          Publicar reseña
                        </button>
                      </div>
                    </div>

                    {/* Lista de reseñas - Actualizada con botones de edición/eliminación */}
                    <div className="space-y-6">
                      {loadingReviews[
                        selectedProduct._id || `static_${selectedProduct.id}`
                      ] ? (
                        <div className="text-center py-4">
                          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent"></div>
                          <p className="mt-2 text-gray-500">
                            Cargando reseñas...
                          </p>
                        </div>
                      ) : (
                        (
                          productReviews[
                            selectedProduct._id ||
                              `static_${selectedProduct.id}`
                          ] || []
                        )
                          .filter(
                            (review) => review && typeof review === "object"
                          )
                          .map((review) => (
                            <div
                              key={review._id || review.id}
                              className="border-b pb-6"
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={
                                      review.userAvatar ||
                                      (review.user && review.user.avatar) ||
                                      generateAvatar(
                                        review.userId || "anonymous"
                                      )
                                    }
                                    alt={
                                      review.userName ||
                                      (review.user && review.user.username) ||
                                      "Usuario"
                                    }
                                    className="w-10 h-10 rounded-full"
                                  />
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <div className="font-medium">
                                          {review.userName ||
                                            review.user?.username}
                                        </div>
                                        <div className="flex items-center gap-1">
                                          {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                              key={star}
                                              size={14}
                                              className={
                                                star <= review.rating
                                                  ? "fill-yellow-400 text-yellow-400"
                                                  : "text-gray-300"
                                              }
                                            />
                                          ))}
                                          <span className="text-sm text-gray-500 ml-2">
                                            {review.date}
                                          </span>
                                        </div>
                                      </div>

                                      {/* Botones de edición/eliminación (solo para el usuario actual) */}
                                      {review.userId === userId && (
                                        <div className="flex gap-2 ml-4">
                                          {editingReviewId === review.id ? (
                                            <>
                                              <button
                                                onClick={() =>
                                                  handleEditReview(
                                                    review.id,
                                                    editReviewText
                                                  )
                                                }
                                                className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600"
                                              >
                                                Guardar
                                              </button>
                                              <button
                                                onClick={() => {
                                                  setEditingReviewId(null);
                                                  setEditReviewText("");
                                                }}
                                                className="px-3 py-1 bg-gray-500 text-white rounded-lg text-sm hover:bg-gray-600"
                                              >
                                                Cancelar
                                              </button>
                                            </>
                                          ) : (
                                            <>
                                              <button
                                                onClick={() => {
                                                  setEditingReviewId(review.id);
                                                  setEditReviewText(
                                                    review.text
                                                  );
                                                }}
                                                className="p-1 text-blue-600 hover:text-blue-700"
                                              >
                                                <Edit2 size={16} />
                                              </button>
                                              <button
                                                onClick={() =>
                                                  handleDeleteReview(review.id)
                                                }
                                                className="p-1 text-red-600 hover:text-red-700"
                                              >
                                                <Trash2 size={16} />
                                              </button>
                                            </>
                                          )}
                                        </div>
                                      )}
                                    </div>

                                    {editingReviewId === review.id ? (
                                      <textarea
                                        value={editReviewText}
                                        onChange={(e) =>
                                          setEditReviewText(e.target.value)
                                        }
                                        className="w-full mt-3 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        rows={2}
                                      />
                                    ) : (
                                      <p className="text-gray-700 mt-2">
                                        {review.text}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {/* Botón de like */}
                                {/* Reemplaza el botón de like actual por este: */}
                                <button
                                  onClick={() =>
                                    handleLikeReview(review._id || review.id)
                                  }
                                  className={`flex items-center gap-1 px-3 py-1 rounded-full transition-all transform hover:scale-105 active:scale-95 ${
                                    review.isLiked ||
                                    review.likedBy?.includes(userId)
                                      ? "bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg"
                                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-sm"
                                  }`}
                                >
                                  <motion.div
                                    animate={
                                      review.isLiked ||
                                      review.likedBy?.includes(userId)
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
                                        review.isLiked ||
                                        review.likedBy?.includes(userId)
                                          ? "fill-white"
                                          : ""
                                      }
                                    />
                                  </motion.div>
                                  <span className="font-medium">
                                    {review.likes || 0}
                                  </span>
                                </button>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                    {/* SECCIÓN DE COMENTARIOS */}
                    <div className="mb-8">
                      <h3 className="text-xl font-bold mb-6">
                        Preguntas y comentarios 💬
                      </h3>

                      {/* Agregar comentario */}
                      <div className="mb-6">
                        <div className="flex items-center gap-3 mb-4">
                          <img
                            src={
                              userId
                                ? generateAvatar(userId)
                                : "https://i.pravatar.cc/150?img=7"
                            }
                            alt="Tu avatar"
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <div className="font-medium">Tú</div>
                            <div className="text-sm text-gray-500">
                              {userId
                                ? "Usuario registrado"
                                : "Inicia sesión para comentar"}
                            </div>
                          </div>
                        </div>
                        <textarea
                          value={userComment}
                          onChange={(e) => setUserComment(e.target.value)}
                          placeholder="¿Tienes alguna pregunta sobre este producto?"
                          className="w-full p-4 border rounded-xl mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          rows={3}
                        />
                        <div className="flex justify-end">
                          <button
                            onClick={handleAddComment}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                          >
                            Publicar comentario
                          </button>
                        </div>
                      </div>

                      {/* Lista de comentarios */}
                      {/* Lista de comentarios */}
                      <div className="space-y-6">
                        {(() => {
                          try {
                            const productId =
                              selectedProduct._id ||
                              `static_${selectedProduct.id}`;
                            const comments = productComments[productId] || [];

                            // 🔥 VALIDACIÓN EXHAUSTIVA - Verificar que comments es un array
                            if (!Array.isArray(comments)) {
                              console.error(
                                "❌ productComments no es un array para:",
                                productId
                              );
                              return (
                                <div className="text-center p-4 text-gray-500">
                                  Error al cargar comentarios
                                </div>
                              );
                            }

                            // 🔥 FILTRAR COMENTARIOS VÁLIDOS - Más estricto
                            const validComments = comments.filter((comment) => {
                              // Verificar que comment existe y es un objeto
                              if (!comment || typeof comment !== "object") {
                                return false;
                              }

                              // Verificar que tiene id
                              if (!comment.id && !comment._id) {
                                return false;
                              }

                              // Verificar que tiene texto
                              if (
                                !comment.text ||
                                typeof comment.text !== "string"
                              ) {
                                return false;
                              }

                              return true;
                            });

                            if (validComments.length === 0) {
                              return (
                                <div className="text-center py-8">
                                  <div className="text-4xl mb-3">💬</div>
                                  <p className="text-gray-500">
                                    No hay comentarios todavía
                                  </p>
                                  <p className="text-sm text-gray-400 mt-1">
                                    Sé el primero en comentar
                                  </p>
                                </div>
                              );
                            }

                            return validComments.map((comment) => {
                              // 🔥 OBTENER DATOS SEGUROS PARA CADA COMENTARIO
                              const safeComment = {
                                id:
                                  comment.id ||
                                  comment._id?.toString() ||
                                  `temp_${Date.now()}`,
                                text: comment.text || "",
                                userId:
                                  comment.userId ||
                                  comment.user?.toString() ||
                                  "unknown",
                                userName:
                                  comment.userName ||
                                  comment.user?.username ||
                                  "Usuario",
                                userAvatar:
                                  comment.userAvatar &&
                                  typeof comment.userAvatar === "string"
                                    ? comment.userAvatar
                                    : generateAvatar(
                                        comment.userId || "default"
                                      ),
                                date:
                                  comment.date ||
                                  new Date().toISOString().split("T")[0],
                                likes: Number(comment.likes) || 0,
                                likedBy: Array.isArray(comment.likedBy)
                                  ? comment.likedBy
                                  : [],
                                isLiked: Boolean(
                                  comment.isLiked ||
                                    comment.likedBy?.includes(userId)
                                ),
                                replies: Array.isArray(comment.replies)
                                  ? comment.replies
                                  : [],
                              };

                              return (
                                <div
                                  key={safeComment.id}
                                  className="bg-gray-50 rounded-xl p-5"
                                >
                                  <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                      <img
                                        src={safeComment.userAvatar}
                                        alt={safeComment.userName}
                                        className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                                        onError={(e) => {
                                          e.target.src =
                                            generateAvatar("default");
                                        }}
                                      />
                                      <div>
                                        <div className="font-medium text-gray-800">
                                          {safeComment.userName}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          {new Date(
                                            safeComment.date
                                          ).toLocaleDateString("es-ES", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                          })}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                      {/* Botón de like */}
                                      <button
                                        onClick={() =>
                                          handleLikeComment(safeComment.id)
                                        }
                                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                          safeComment.isLiked
                                            ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                                            : "bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-sm"
                                        }`}
                                      >
                                        <motion.div
                                          animate={
                                            safeComment.isLiked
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
                                              safeComment.isLiked
                                                ? "fill-white"
                                                : ""
                                            }
                                          />
                                        </motion.div>
                                        <span className="font-medium text-sm">
                                          {safeComment.likes}
                                        </span>
                                      </button>

                                      {/* Botones de edición/eliminación solo para el usuario dueño */}
                                      {safeComment.userId === userId && (
                                        <div className="flex gap-1">
                                          {editingCommentId ===
                                          safeComment.id ? (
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
                                                  handleEditComment(
                                                    safeComment.id
                                                  )
                                                }
                                                className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                                              >
                                                <Edit2 size={16} />
                                              </button>
                                              <button
                                                onClick={() =>
                                                  handleDeleteComment(
                                                    safeComment.id
                                                  )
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
                                  {editingCommentId === safeComment.id ? (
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
                                      {safeComment.text}
                                    </p>
                                  )}

                                  {/* Respuestas */}
                                  <button
                                    onClick={() =>
                                      setReplyingToCommentId(
                                        replyingToCommentId === safeComment.id
                                          ? null
                                          : safeComment.id
                                      )
                                    }
                                    className="text-sm text-blue-600 hover:text-blue-800 mb-2"
                                  >
                                    {replyingToCommentId === safeComment.id
                                      ? "Cancelar"
                                      : "Responder"}
                                  </button>

                                  {/* Formulario para responder */}
                                  {replyingToCommentId === safeComment.id && (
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
                                              safeComment.id,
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

                                  {/* Respuestas existentes */}
                                  {safeComment.replies.length > 0 && (
                                    <div className="ml-12 mt-4 space-y-4">
                                      {safeComment.replies
                                        .filter((reply) => reply && reply.text)
                                        .map((reply) => {
                                          const safeReply = {
                                            id:
                                              reply.id ||
                                              reply._id?.toString() ||
                                              `temp_reply_${Date.now()}`,
                                            text: reply.text || "",
                                            userId:
                                              reply.userId ||
                                              reply.user?.toString() ||
                                              "unknown",
                                            userName:
                                              reply.userName ||
                                              reply.user?.username ||
                                              "Usuario",
                                            userAvatar:
                                              reply.userAvatar &&
                                              typeof reply.userAvatar ===
                                                "string"
                                                ? reply.userAvatar
                                                : generateAvatar(
                                                    reply.userId || "default"
                                                  ),
                                            date:
                                              reply.date ||
                                              new Date()
                                                .toISOString()
                                                .split("T")[0],
                                            isTemp: Boolean(reply.isTemp),
                                          };

                                          return (
                                            <div
                                              key={safeReply.id}
                                              className={`bg-white rounded-lg p-4 ${
                                                safeReply.isTemp
                                                  ? "opacity-70 border-dashed border-2 border-gray-300"
                                                  : ""
                                              }`}
                                            >
                                              {safeReply.isTemp && (
                                                <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                                                  Publicando...
                                                </div>
                                              )}
                                              <div className="flex items-center gap-3 mb-2">
                                                <img
                                                  src={safeReply.userAvatar}
                                                  alt={safeReply.userName}
                                                  className="w-8 h-8 rounded-full"
                                                  onError={(e) => {
                                                    e.target.src =
                                                      generateAvatar("default");
                                                  }}
                                                />
                                                <div>
                                                  <div className="font-medium">
                                                    {safeReply.userName}
                                                  </div>
                                                  <div className="text-sm text-gray-500">
                                                    {safeReply.date}
                                                  </div>
                                                </div>
                                              </div>
                                              <p className="text-gray-700">
                                                {safeReply.text}
                                              </p>
                                            </div>
                                          );
                                        })}
                                    </div>
                                  )}
                                </div>
                              );
                            });
                          } catch (error) {
                            console.error(
                              "❌ Error crítico al renderizar comentarios:",
                              error
                            );
                            return (
                              <div className="text-center p-6 bg-red-50 text-red-700 rounded-lg">
                                <p className="font-medium">
                                  Error al cargar los comentarios
                                </p>
                                <p className="text-sm mt-1">
                                  Por favor, intenta recargar la página
                                </p>
                              </div>
                            );
                          }
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ChatUsuario />

      {/* Carrito */}
      <AnimatePresence>
        {showCart && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed top-0 right-0 h-full w-80 md:w-96 bg-white shadow-2xl z-50 p-6 flex flex-col"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Carrito de Compras
              </h2>
              <button
                onClick={() => setShowCart(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {cart.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <div className="text-6xl mb-4">🛒</div>
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">
                    Carrito vacío
                  </h3>
                  <p className="text-gray-500">
                    Agrega productos para comenzar
                  </p>
                </motion.div>
              ) : (
                <AnimatePresence>
                  {cart.map((item) => (
                    <motion.div
                      key={item._id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center mb-4 p-3 bg-gray-50 rounded-xl shadow-sm"
                    >
                      <img
                        src={item.imagen || "/placeholder.png"}
                        alt={item.nombre}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1 ml-3">
                        <p className="font-semibold text-sm text-gray-800 truncate">
                          {item.nombre}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <button
                            onClick={() => disminuirCantidad(item)}
                            className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300 transition"
                          >
                            -
                          </button>
                          <span className="font-medium">{item.cantidad}</span>
                          <button
                            onClick={() => aumentarCantidad(item)}
                            className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300 transition"
                          >
                            +
                          </button>
                          <span className="ml-2 font-bold text-indigo-700">
                            ${(item.precio * item.cantidad).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => eliminarDelCarrito(item)}
                        className="ml-2 p-1 text-red-500 hover:bg-red-50 rounded transition"
                      >
                        <X size={16} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {cart.length > 0 && (
              <div className="mt-4 border-t pt-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">
                      ${totalCarrito.toFixed(2)}
                    </span>
                  </div>

                  {descuento > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Descuento ({descuento}%)</span>
                      <span>
                        -${(totalCarrito * (descuento / 100)).toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-lg font-bold pt-2 border-t">
                    <span>Total</span>
                    <span className="text-indigo-700">
                      ${totalConDescuento.toFixed(2)}
                    </span>
                  </div>

                  <form
                    onSubmit={handleAplicarDescuento}
                    className="flex gap-2 mt-3"
                  >
                    <input
                      value={codigoDescuento}
                      onChange={(e) => setCodigoDescuento(e.target.value)}
                      type="text"
                      placeholder="Código de descuento"
                      className="flex-1 border border-indigo-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={aplicando}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                        aplicando
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700"
                      }`}
                    >
                      {aplicando ? "..." : "Aplicar"}
                    </button>
                  </form>

                  {mensajeDescuento && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`text-center text-sm py-2 rounded-lg ${
                        mensajeDescuento.startsWith("✅")
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {mensajeDescuento}
                    </motion.p>
                  )}

                  <div className="space-y-2">
                    <button
                      onClick={handlePagar}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition shadow-md hover:shadow-lg"
                    >
                      Proceder al pago
                    </button>

                    <button
                      onClick={vaciarCarrito}
                      className="w-full bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 py-2 rounded-lg hover:from-gray-200 hover:to-gray-300 transition"
                    >
                      Vaciar carrito
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t">
                  <LogoutButton />
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
