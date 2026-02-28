import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const CheckEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // Intentamos obtener el email del estado para personalizar el mensaje
  const email = location.state?.email || "tu correo electrónico";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f3f0e9] p-4 font-sans">
      <div className="w-full max-w-md p-10 rounded-[50px] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff] text-center">
        
        {/* Icono de Sobre Neomórfico */}
        <div className="w-24 h-24 mx-auto mb-8 flex items-center justify-center rounded-full bg-[#f3f0e9] shadow-[inset_8px_8px_16px_#cfccc6,inset_-8px_-8px_16px_#ffffff]">
          <svg 
            className="w-10 h-10 text-[#e66a26] opacity-80" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>

        <h2 className="text-3xl font-bold text-[#6d5e4a] mb-4">
          ¡Revisa tu bandeja!
        </h2>
        
        <p className="text-[#9c8b76] leading-relaxed mb-8">
          Hemos enviado un enlace de acceso a:<br />
          <span className="font-semibold text-[#6d5e4a]">{email}</span>
        </p>

        <div className="space-y-4">
          <p className="text-sm text-[#b8a994]">
            ¿No recibiste nada? Revisa la carpeta de spam o espera unos minutos.
          </p>
          
          <button 
            onClick={() => navigate('/login')}
            className="w-full py-4 rounded-2xl bg-[#f3f0e9] text-[#6d5e4a] font-semibold shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] active:shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] transition-all duration-200"
          >
            Volver al inicio
          </button>
        </div>

        <div className="mt-10">
          <img src="/logo_conexa.png" alt="Conexa" className="h-8 mx-auto opacity-50" />
        </div>
      </div>
    </div>
  );
};

export default CheckEmail;