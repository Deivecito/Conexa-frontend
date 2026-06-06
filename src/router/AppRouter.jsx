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
import ExperienciaCalendario from "../pages/ExperienciaCalendario";
import Layout from "../components/Layout";
import MisEntradas from "../pages/MisEntradas";
import Perfil from "../pages/Perfil";
import ExperienciaDetallePublica from "../pages/ExperienciaDetallePublica";
import PagoConfirmado from '../pages/pago/PagoConfirmado';
import PagoFallido from '../pages/pago/PagoFallido';
import PagoPendiente from '../pages/pago/PagoPendiente';
import EscanerQR from '../pages/EscanerQR';

const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) return null; 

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
      <Route path="/pago-confirmado" element={<PagoConfirmado />} />
      <Route path="/pago-fallido" element={<PagoFallido />} />
      <Route path="/pago-pendiente" element={<PagoPendiente />} />
      
      {/* El Home ahora lleva Layout */}
      <Route path="/home" element={<Layout><InicioHome /></Layout>} /> 
      <Route path="/experiencia/:id" element={<Layout><ExperienciaDetallePublica /></Layout>} /> 
      
      <Route path="/login" element={<LoginEmail />} />
      <Route path="/registro-establecimiento" element={<RegistroSocio />} />
      <Route path="/login-establecimiento" element={<LoginEstablecimiento />} />

      {/* --- 2. MANEJADORES DE TOKENS --- */}
      <Route path="/check-email" element={<CheckEmail />} />
      <Route path="/magic-login" element={<MagicLogin tipo="login" />} />
      <Route path="/verificar-cuenta" element={<MagicLogin tipo="verificacion" />} />

      {/* --- 3. RUTAS PROTEGIDAS CON LAYOUT --- */}
      {/* --- 4. RUTAS PROTEGIDAS (TURISTA / USUARIO) --- */}
      
      <Route 
        path="/mis-entradas" 
        element={
          <ProtectedRoute allowedRole="USUARIO"> 
            <Layout><MisEntradas /></Layout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/perfil" 
        element={
          <ProtectedRoute allowedRole="USUARIO">
            <Layout><Perfil /></Layout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/configuracion" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Layout><Configuracion /></Layout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/nueva-experiencia" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Layout><NuevaExperiencia /></Layout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/experiencia/editar/:id" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Layout><EditarExperiencia /></Layout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/experiencia/stats/:id" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Layout><MetricasExperiencia/></Layout>
          </ProtectedRoute>
        } 
      />


      <Route 
          path="/configuracion-establecimiento" 
          element={
            <ProtectedRoute allowedRole="ESTABLECIMIENTO">
              <Layout><ConfiguracionEstablecimiento/></Layout>
            </ProtectedRoute>
          } 
        />


      <Route 
        path="/experiencia/calendario/:id" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Layout><ExperienciaCalendario/></Layout>
          </ProtectedRoute>
        } 
      />

      {/* Estas las dejo sin Layout por ahora para que el socio complete su registro a pantalla limpia */}
      <Route 
        path="/completar-perfil-socio" 
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <RegistroSocioDetalles />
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
        path="/escanear"
        element={
          <ProtectedRoute allowedRole="ESTABLECIMIENTO">
            <Layout><EscanerQR /></Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default AppRouter;