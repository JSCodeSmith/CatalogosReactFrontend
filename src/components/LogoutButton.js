import { useNavigate } from "react-router-dom";

function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // sessionStorage.removeItem("token");

    localStorage.removeItem("token"); // 🔥 Borrar token
    navigate("/"); // 🔄 Redirigir al login
  };

  return <button onClick={handleLogout}>Cerrar sesión </button>;
}

export default LogoutButton;
