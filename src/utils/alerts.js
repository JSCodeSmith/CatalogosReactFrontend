// ✅ Configuración central de SweetAlert2 (tema corporativo oscuro)
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const baseSwal = Swal.mixin({
  background: "#1e293b", // gris azulado oscuro
  color: "#f8fafc", // texto claro
  confirmButtonColor: "#3b82f6", // azul corporativo
  cancelButtonColor: "#ef4444", // rojo para cancelar
  buttonsStyling: true,
  customClass: {
    popup: "rounded-2xl shadow-lg",
    confirmButton: "px-4 py-2 font-semibold rounded-lg",
    cancelButton: "px-4 py-2 font-semibold rounded-lg",
  },
});

export default baseSwal;
