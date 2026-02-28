import { useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";

function MagicLogin() {
  const [params] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const initialized = useRef(false); // Para evitar doble ejecución en React Strict Mode

  useEffect(() => {
    // Evitamos que se ejecute dos veces en desarrollo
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
      
      // 1. Extraer TODO lo que envía el back
      const { token: jwt, rol, establecimientoId, establecimientoActivo } = res.data;

      // 2. Ejecutar login y OBTENER el rol (asegúrate que tu AuthContext devuelva el rol)
      // Si tu login(jwt) no devuelve el rol, usa el 'rol' que vino del res.data
      login(jwt); 
      
      const userRole = rol; 

      // 3. Redirección con nombres de rutas EXACTOS de tu AppRouter
      if (userRole === "ESTABLECIMIENTO") {
        
        if (establecimientoId === null) {
          // Coincide con: path="/completar-perfil-socio"
          navigate("/completar-perfil-socio", { replace: true });
        } 
        else if (!establecimientoActivo) {
          // Coincide con: path="/espera-aprobacion"
          navigate("/espera-aprobacion", { replace: true });
        } 
        else {
          // Coincide con: path="/dashboard"
          navigate("/dashboard", { replace: true });
        }

      } else {
        navigate("/home", { replace: true });
      }
    } catch (err) {
          console.error("Error de verificación:", err);
          alert("El enlace ha expirado o es inválido. Por favor, solicita uno nuevo.");
          setTimeout(() => {
            navigate("/login");
          }, 3000);
          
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
          <h1 className="text-2xl font-bold text-[#6d5e4a] tracking-tight">
            Verificando identidad
          </h1>
          <p className="text-[#9c8b76] text-sm italic">
            Estamos preparando tu sesión en Conexa...
          </p>
          
          {/* Spinner Neomórfico */}
          <div className="flex justify-center pt-6">
            <div className="size-10 border-4 border-[#e66a26]/10 border-t-[#e66a26] rounded-full animate-spin shadow-sm" />
          </div>
        </div>

        <footer className="pt-10">
           <p className="text-[10px] text-[#9c8b76] uppercase tracking-[0.3em] font-bold">
             Seguridad sin contraseñas
           </p>
        </footer>
      </div>
    </div>
  );
}

export default MagicLogin;