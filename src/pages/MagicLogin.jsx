import { useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";
import Swal from 'sweetalert2'; // Importamos SweetAlert2

function MagicLogin() {
  const [params] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const initialized = useRef(false);

  // Configuración de estilo SweetAlert2 coherente con tu UI
  const swalConfig = {
    background: '#f3f0e9',
    color: '#6d5e4a',
    confirmButtonColor: '#e66a26', // Color naranja Conexa para acciones críticas
    borderRadius: '30px',
  };

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const token = params.get("token");
    if (!token) {
        console.error("No se encontró token en la URL");
        return;
    }

  const verify = async () => {
    try {
      const res = await api.get(`/auth/login-email/verify?token=${token}`);
      
      const { token: jwt, rol, establecimientoId, establecimientoActivo } = res.data;

      login(jwt); 
      const userRole = rol; 

      // Redirección con nombres de rutas EXACTOS
      if (userRole === "ESTABLECIMIENTO") {
        if (establecimientoId === null) {
          navigate("/completar-perfil-socio", { replace: true });
        } 
        else if (!establecimientoActivo) {
          navigate("/espera-aprobacion", { replace: true });
        } 
        else {
          navigate("/dashboard", { replace: true });
        }
      } else {
        navigate("/home", { replace: true });
      }

    } catch (err) {
      console.error("Error de verificación:", err);
      
      // REEMPLAZO DEL ALERT POR SWAL
      Swal.fire({
        ...swalConfig,
        icon: 'error',
        title: 'Acceso denegado',
        text: 'El enlace ha expirado o es inválido. Por favor, solicita uno nuevo desde la pantalla de login.',
        confirmButtonText: 'SOLICITAR NUEVO LINK',
      }).then(() => {
        navigate("/login", { replace: true });
      });
    }
  };

    verify();
  }, [params, login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f3f0e9] p-6 font-sans antialiased relative">
      {/* Luz ambiental de fondo */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,_rgba(255,255,255,0.7)_0%,_transparent_50%)] pointer-events-none -z-10" />

      <div className="w-full max-w-[400px] flex flex-col items-center space-y-10">
        
        {/* Logo con animación de latido mientras verifica */}
        <div className="w-36 h-36 animate-pulse">
          <img 
            src="/conexa_logo_reducido.png" 
            alt="Conexa Logo" 
            className="w-full h-full object-contain drop-shadow-[0_10px_15px_rgba(230,106,38,0.2)]" 
          />
        </div>

        <div className="text-center space-y-4">
          <h1 className="text-2xl font-black italic text-[#6d5e4a] tracking-tighter">
            VERIFICANDO IDENTIDAD
          </h1>
          <p className="text-[#9c8b76] text-[11px] uppercase tracking-[0.2em] font-bold">
            Estamos preparando tu sesión...
          </p>
          
          {/* Spinner Neomórfico estilizado */}
          <div className="flex justify-center pt-8">
            <div className="relative flex items-center justify-center">
                {/* Círculo exterior decorativo */}
                <div className="absolute size-14 rounded-full border border-white shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff]" />
                {/* El spinner real */}
                <div className="size-10 border-4 border-[#e66a26]/10 border-t-[#e66a26] rounded-full animate-spin shadow-sm" />
            </div>
          </div>
        </div>

        <footer className="pt-10">
           <p className="text-[9px] text-[#9c8b76] uppercase tracking-[0.4em] font-black opacity-50">
             Security by Conexa OS
           </p>
        </footer>
      </div>
    </div>
  );
}

export default MagicLogin;