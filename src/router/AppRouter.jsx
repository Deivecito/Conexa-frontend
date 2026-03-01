import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";  

// Importación de Páginas
import LoginEmail from "../pages/LoginEmail";
import MagicLogin from "../pages/MagicLogin";
import CheckEmail from "../pages/CheckEmail"; 
import Dashboard from "../pages/Dashboard";
import InicioHome from "../pages/InicioHome";
import LoginEstablecimiento from "../pages/LoginEstablecimiento";
import RegistroSocio from "../pages/RegistroSocio";
import RegistroSocioDetalles from "../pages/RegistroSocioDetalles";
import EsperaAprobacion from "../pages/EsperaAprobacion";
import ConfiguracionEstablecimiento from "../pages/ConfiguracionEstablecimiento";
import Configuracion from "../pages/Configuracion";
import NuevaExperiencia from "../pages/NuevaExperiencia";
import EditarExperiencia from "../pages/EditarExperiencia";
import MetricasExperiencia from "../pages/MetricasExperiencia";

// --- COMPONENTE DE PROTECCIÓN (Definido aquí mismo para que no falle) ---
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // O un spinner si prefieres

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.rol !== allowedRole) {
    return <Navigate to="/home" replace />;
  }

  return children;
};

function AppRouter() {
  return (
    <Routes>
      {/* --- 1. ACCESOS PÚBLICOS --- */}
      <Route path="/" element={<Navigate to="/home" />} />
      <Route path="/home" element={<InicioHome />} /> 
      <Route path="/login" element={<LoginEmail />} />
      <Route path="/registro-establecimiento" element={<RegistroSocio />} />
      <Route path="/login-establecimiento" element={<LoginEstablecimiento />} />

      {/* --- 2. MANEJADORES DE TOKENS --- */}
      <Route path="/check-email" element={<CheckEmail />} />
      <Route path="/magic-login" element={<MagicLogin tipo="login" />} />
      <Route path="/verificar-cuenta" element={<MagicLogin tipo="verificacion" />} />

      {/* --- 3. RUTAS PROTEGIDAS --- */}

      <Route 
        path="/completar-perfil-socio" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <RegistroSocioDetalles />
          </ProtectedRoute>
        } 
      />


            <Route 
        path="/experiencia/stats/:id" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <MetricasExperiencia/>
          </ProtectedRoute>
        } 
      />

        <Route 
        path="/experiencia/editar/:id" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <EditarExperiencia />
          </ProtectedRoute>
        } 
      />

            <Route 
        path="/nueva-experiencia" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <NuevaExperiencia />
          </ProtectedRoute>
        } 
      />


      <Route 
        path="/configuracion-establecimiento" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <ConfiguracionEstablecimiento />
          </ProtectedRoute>
        } 
      />

       <Route 
        path="/configuracion" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Configuracion />
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/espera-aprobacion" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <EsperaAprobacion />
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Dashboard />
          </ProtectedRoute>
        } 
      />

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default AppRouter;