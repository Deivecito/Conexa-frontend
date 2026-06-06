import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";

const VerificationStatus = () => {
  const [params] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying"); // verifying, success, error

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      setStatus("error");
      return;
    }

    const verifyToken = async () => {
      try {
        // Esta URL debe coincidir con tu endpoint de Java corregido
        const res = await api.get(`/verificacion?token=${token}`);
        
        // Guardamos el JWT que ahora el backend sí devuelve
        login(res.data.token);
        
        setStatus("success");
        // Redirigimos al dashboard tras un breve delay para que vean el éxito
        setTimeout(() => navigate("/dashboard"), 2500);
      } catch (err) {
        setStatus("error");
      }
    };

    verifyToken();
  }, [params, login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f3f0e9] p-4">
      {/* Contenedor Neomórfico */}
      <div className="w-full max-w-md p-10 rounded-[50px] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff] text-center">
        
        <img src="/logo_conexa.png" alt="Conexa" className="h-12 mx-auto mb-10 opacity-80" />

        {status === "verifying" && (
          <div className="space-y-6">
            <div className="relative flex justify-center">
              <div className="w-16 h-16 rounded-full border-4 border-[#e66a26]/10 border-t-[#e66a26] animate-spin"></div>
            </div>
            <h2 className="text-2xl font-semibold text-[#6d5e4a]">Verificando identidad</h2>
            <p className="text-[#9c8b76]">Estamos validando tu enlace de seguridad...</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-6 animate-in zoom-in duration-500">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-[#4a6d55]">¡Acceso Concedido!</h2>
            <p className="text-[#9c8b76]">Bienvenido de nuevo a Conexa. Redirigiendo...</p>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-10 h-10 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-rose-700">Enlace no válido</h2>
            <p className="text-[#9c8b76]">El link ha expirado o ya fue utilizado anteriormente.</p>
            <button 
              onClick={() => navigate("/login")}
              className="mt-4 px-6 py-2 rounded-full bg-[#e66a26] text-white font-medium hover:bg-[#d45a1f] transition-colors shadow-lg"
            >
              Volver al inicio
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerificationStatus;