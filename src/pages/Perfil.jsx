import React from 'react';
import { useAuth } from '../auth/AuthContext';

const Perfil = () => {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-10">
        <h2 className="text-4xl font-black text-gray-800 italic tracking-tighter">Mi Perfil</h2>
        <p className="text-gray-500 font-medium mt-1">Gestiona tu información personal y cuenta.</p>
      </div>
      
      <div className="p-10 rounded-[3rem] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff] flex flex-col md:flex-row gap-12 items-center">
        
        {/* --- Avatar con efecto Inset --- */}
        <div className="w-48 h-48 rounded-full bg-[#f3f0e9] shadow-[inset_10px_10px_20px_#cfccc6,inset_-10px_-10px_20px_#ffffff] flex items-center justify-center text-7xl relative">
          <span>👤</span>
          <div className="absolute bottom-2 right-2 w-10 h-10 bg-[#e66a26] rounded-full border-4 border-[#f3f0e9] shadow-lg flex items-center justify-center text-white text-xs cursor-pointer hover:scale-110 transition-transform">
            📷
          </div>
        </div>
        
        {/* --- Datos del Usuario --- */}
        <div className="flex-1 space-y-6 w-full">
          <div>
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-4 mb-2 block">
              Correo Electrónico
            </label>
            <div className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-[1.5rem] p-5 font-bold text-gray-700 flex items-center gap-3">
              <span className="text-orange-500">📧</span>
              {user?.email || 'usuario@ejemplo.com'}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-4 mb-2 block">
              Rol de Cuenta
            </label>
            <div className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-[1.5rem] p-5 font-bold text-[#e66a26] flex items-center gap-3 uppercase text-xs">
              <span className="text-orange-500">🛡️</span>
              {user?.rol || 'USUARIO'}
            </div>
          </div>

          {/* --- Botones de Acción --- */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button className="flex-1 px-8 py-4 rounded-2xl bg-[#f3f0e9] shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] text-[#e66a26] font-black hover:bg-orange-50 active:shadow-inner transition-all uppercase text-xs tracking-widest">
              Editar Datos
            </button>
            
            <button 
              onClick={logout}
              className="flex-1 px-8 py-4 rounded-2xl bg-[#f3f0e9] shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] text-red-500 font-black hover:bg-red-50 active:shadow-inner transition-all uppercase text-xs tracking-widest"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      {/* --- Footer de Seguridad --- */}
      <div className="mt-12 p-6 rounded-2xl border-2 border-dashed border-gray-300 flex items-center gap-4 grayscale opacity-60">
        <div className="text-3xl">🔒</div>
        <p className="text-[10px] font-bold text-gray-500 uppercase leading-relaxed">
          Tus datos están protegidos bajo protocolos de cifrado de extremo a extremo de Conexa. 
          Nunca compartiremos tu información personal con terceros sin tu consentimiento expreso.
        </p>
      </div>
    </div>
  );
};

export default Perfil;