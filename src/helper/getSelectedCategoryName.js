// // Función helper para obtener el nombre de la categoría seleccionada
// const getSelectedCategoryName = () => {
//   if (selectedCategory === "todo") return "Todo";

//   const category = categories.find((cat) => cat._id === selectedCategory);
//   return category ? category.nombre : "Todo";
// };

// // Usar en el mensaje de búsqueda
// <p className="text-sm text-gray-600">
//   {search && `Buscando: "${search}"`}
//   {selectedCategory !== "todo" && ` • Categoría: ${getSelectedCategoryName()}`}
// </p>;
