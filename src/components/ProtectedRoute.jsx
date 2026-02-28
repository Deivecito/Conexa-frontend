import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  // Si está cargando la sesión, no mostramos nada o un spinner
  if (loading) return <div>Cargando...</div>;

  // Si no hay usuario, al login
  if (!user) return <Navigate to="/login" />;

  // Si hay rol requerido y no coincide, al home
  if (allowedRole && user.rol !== allowedRole) {
    return <Navigate to="/home" />;
  }

  return children;
};

export default ProtectedRoute;