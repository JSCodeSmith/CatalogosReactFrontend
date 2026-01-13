import React, { useEffect } from "react";
import { toast } from "react-toastify";

const ReviewCommentSync = ({
  socketInstance,
  selectedProduct,
  productReviews,
  setProductReviews,
  productComments,
  setProductComments,
  userId,
}) => {
  useEffect(() => {
    if (!socketInstance || !selectedProduct) return;

    const productId = selectedProduct._id || `static_${selectedProduct.id}`;

    // Función para evitar duplicados
    const isDuplicateItem = (array, newItem) => {
      return array.some(
        (item) =>
          item.id === newItem.id ||
          item._id === newItem._id ||
          (item.text === newItem.text &&
            item.userId === newItem.userId &&
            Date.now() - new Date(item.date).getTime() < 5000)
      );
    };

    // Handler para nuevas reseñas
    const handleNewReview = (data) => {
      const { productId: incomingProductId, review } = data;

      if (incomingProductId === productId) {
        setProductReviews((prev) => {
          const currentReviews = prev[productId] || [];

          if (!isDuplicateItem(currentReviews, review)) {
            toast.info("📝 Nueva reseña recibida", { position: "top-right" });
            return {
              ...prev,
              [productId]: [review, ...currentReviews],
            };
          }
          return prev;
        });
      }
    };

    // Handler para reseñas actualizadas
    const handleReviewUpdated = (data) => {
      const { productId: incomingProductId, reviewId, text } = data;

      if (incomingProductId === productId) {
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.map((review) =>
            review.id === reviewId || review._id === reviewId
              ? { ...review, text }
              : review
          ),
        }));
      }
    };

    // Handler para reseñas eliminadas
    const handleReviewDeleted = (data) => {
      const { productId: incomingProductId, reviewId } = data;

      if (incomingProductId === productId) {
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.filter(
            (review) => review.id !== reviewId && review._id !== reviewId
          ),
        }));
      }
    };

    // Handler para likes en reseñas
    const handleReviewLiked = (data) => {
      const { productId: incomingProductId, reviewId, likes, likedBy } = data;

      if (incomingProductId === productId) {
        setProductReviews((prev) => ({
          ...prev,
          [productId]: prev[productId]?.map((review) =>
            review.id === reviewId || review._id === reviewId
              ? {
                  ...review,
                  likes,
                  likedBy,
                  isLiked: likedBy?.includes(userId),
                }
              : review
          ),
        }));
      }
    };

    // Handlers para comentarios (similar a reseñas)
    const handleNewComment = (data) => {
      const { productId: incomingProductId, comment } = data;

      if (incomingProductId === productId) {
        setProductComments((prev) => {
          const currentComments = prev[productId] || [];

          if (!isDuplicateItem(currentComments, comment)) {
            toast.info("💬 Nuevo comentario recibido", {
              position: "top-right",
            });
            return {
              ...prev,
              [productId]: [comment, ...currentComments],
            };
          }
          return prev;
        });
      }
    };

    // Suscribirse a eventos
    socketInstance.on("new-review", handleNewReview);
    socketInstance.on("review-updated", handleReviewUpdated);
    socketInstance.on("review-deleted", handleReviewDeleted);
    socketInstance.on("review-liked", handleReviewLiked);
    socketInstance.on("new-comment", handleNewComment);
    socketInstance.on("comment-updated", handleReviewUpdated);
    socketInstance.on("comment-deleted", handleReviewDeleted);
    socketInstance.on("comment-liked", handleReviewLiked);
    socketInstance.on("comment-reply-added", (data) => {
      const { productId: incomingProductId, commentId, reply } = data;

      if (incomingProductId === productId) {
        setProductComments((prev) => ({
          ...prev,
          [productId]: prev[productId]?.map((comment) => {
            if (comment.id === commentId) {
              const isDuplicate = comment.replies?.some(
                (r) => r.id === reply.id
              );
              if (!isDuplicate) {
                return {
                  ...comment,
                  replies: [...(comment.replies || []), reply],
                };
              }
            }
            return comment;
          }),
        }));
      }
    });

    // Unirse a la sala del producto
    socketInstance.emit("join-product-room", productId);

    return () => {
      // Limpiar listeners
      socketInstance.off("new-review", handleNewReview);
      socketInstance.off("review-updated", handleReviewUpdated);
      socketInstance.off("review-deleted", handleReviewDeleted);
      socketInstance.off("review-liked", handleReviewLiked);
      socketInstance.off("new-comment", handleNewComment);
      socketInstance.off("comment-updated", handleReviewUpdated);
      socketInstance.off("comment-deleted", handleReviewDeleted);
      socketInstance.off("comment-liked", handleReviewLiked);
      socketInstance.off("comment-reply-added");

      // Salir de la sala
      if (socketInstance && productId) {
        socketInstance.emit("leave-product-room", productId);
      }
    };
  }, [socketInstance, selectedProduct, userId]);

  return null; // Este componente no renderiza nada
};

export default ReviewCommentSync;
