import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const RegistroSocio = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Este endpoint llama a tu AuthService.requestMagicLink o similar
      await api.post('/auth/registro-establecimiento', { 
        email, 
        password, 
        nombre 
      });
      setEnviado(true);
    } catch (err) {
      setError(err.response?.data || 'Error al iniciar el registro. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (enviado) {
    return (
      <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center p-6">
        <div className="w-full max-w-md p-10 rounded-[50px] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff] text-center">
          <div className="text-5xl mb-6">📩</div>
          <h2 className="text-2xl font-black text-[#6d5e4a] uppercase tracking-tight">¡Casi listo!</h2>
          <p className="text-[#9c8b76] mt-4 font-medium italic">
            Hemos enviado un <b>Enlace Mágico</b> a <span className="text-[#e66a26]">{email}</span>.
          </p>
          <p className="text-[11px] text-[#9c8b76] mt-6 uppercase tracking-widest leading-relaxed">
            Haz clic en el enlace del correo para validar tu cuenta y configurar tu establecimiento.
          </p>
          <button 
            onClick={() => navigate('/login-socio')}
            className="mt-8 text-[10px] text-[#e66a26] font-bold uppercase tracking-widest hover:underline"
          >
            Volver al Inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md p-10 rounded-[50px] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff] relative overflow-hidden">
        
        <div className="absolute top-0 left-0 w-full h-2 bg-[#e66a26]/20"></div>

        <div className="text-center mb-10">
          <div className="inline-block p-4 rounded-3xl bg-[#f3f0e9] shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] mb-6">
            <img src="/conexa_logo_reducido.png" alt="Conexa Logo" className="h-10 w-auto" />
          </div>
          <h2 className="text-2xl font-black text-[#6d5e4a] tracking-tight uppercase">Unirse a Conexa</h2>
          <p className="text-[#9c8b76] text-sm mt-2 font-medium italic">Comienza a vender tus experiencias</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Nombre Responsable */}
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] font-bold text-[#e66a26] ml-6 uppercase tracking-widest">Tu Nombre</label>
            <input 
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Juan Pérez"
              className="w-full px-6 py-4 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-gray-700 text-sm border-none focus:ring-1 focus:ring-[#e66a26]/20"
              required
            />
          </div>

          {/* Email */}
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] font-bold text-[#e66a26] ml-6 uppercase tracking-widest">Correo Electrónico</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="socio@conexa.com"
              className="w-full px-6 py-4 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-gray-700 text-sm border-none focus:ring-1 focus:ring-[#e66a26]/20"
              required
            />
          </div>

          {/* Password */}
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] font-bold text-[#e66a26] ml-6 uppercase tracking-widest">Contraseña</label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-6 py-4 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-gray-700 text-sm border-none focus:ring-1 focus:ring-[#e66a26]/20"
              required
            />
          </div>

          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-50 text-red-500 text-[10px] font-bold text-center border border-red-100">
              {error}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 rounded-2xl bg-[#e66a26] text-white font-black text-sm shadow-[8px_8px_20px_#cfccc6] hover:bg-[#d55a15] active:scale-[0.98] transition-all disabled:opacity-50 uppercase tracking-widest"
          >
            {loading ? 'Procesando...' : 'Crear Cuenta y Continuar'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => navigate('/login-socio')}
            className="text-[10px] text-[#9c8b76] font-bold uppercase tracking-widest hover:text-[#e66a26] transition-colors"
          >
            ¿Ya tienes cuenta? Ingresar
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegistroSocio;