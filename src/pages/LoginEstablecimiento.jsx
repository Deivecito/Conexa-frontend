import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const LoginEstablecimiento = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

   try {
      const response = await api.post('/auth/login', { email, password });
      
      // 1. Extraemos TODO lo que envía el backend
      const { token, establecimientoId, establecimientoActivo } = response.data;
      
      // 2. Ejecutamos el login (guardar token)
      const rol = login(token, establecimientoId, establecimientoActivo);

      // 3. LÓGICA DE REDIRECCIÓN BASADA EN ESTADO REAL
      if (rol === 'ADMIN') {
        navigate('/admin-dashboard');
        return;
      }

      if (rol === 'ESTABLECIMIENTO') {
        // Importante: Chequeamos que el ID exista
        if (!establecimientoId) {
          console.log("Socio sin establecimiento, redirigiendo a completar perfil...");
          navigate('/completar-perfil-socio');
        } 
        // Chequeamos si está aprobado por el admin de Conexa
        else if (establecimientoActivo === false) {
          console.log("Establecimiento pendiente de aprobación...");
          navigate('/espera-aprobacion');
        } 
        // Si tiene ID y está activo, Dashboard
        else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      const serverResponse = err.response;
      if (serverResponse) {
        if (serverResponse.status === 403 && serverResponse.data.status === "PENDING_VERIFICATION") {
          setError('Tu cuenta aún no está activa. Revisa tu email para verificarla.');
        } else if (serverResponse.status === 401) {
          setError('Email o contraseña incorrectos.');
        } else {
          setError(serverResponse.data.message || 'Error en el servidor.');
        }
      } else {
        setError('No se pudo conectar con el servidor.');
      }
    } finally {
      setLoading(false);
    }

    };

  return (
    <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center p-4 font-sans">
      
      {/* Tarjeta Principal - Eliminamos altura fija y ajustamos padding */}
      <div className="w-full max-w-md p-8 sm:p-10 rounded-[40px] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff] relative flex flex-col">
        
        <div className="absolute top-0 left-0 w-full h-1.5 bg-[#e66a26]/20"></div>

        {/* Header - Reducimos el margen inferior */}
        <div className="text-center mb-6">
          <div className="inline-block p-3 rounded-2xl bg-[#f3f0e9] shadow-[4px_4px_10px_#cfccc6,-4px_-4px_10px_#ffffff] mb-4">
            <img src="/conexa_logo_reducido.png" alt="Conexa Logo" className="h-10 w-auto" />
          </div>
          <h2 className="text-xl font-black text-[#6d5e4a] tracking-tight uppercase">Panel Business</h2>
          <p className="text-[#9c8b76] text-[10px] mt-1 font-medium italic uppercase tracking-wider">Exclusivo Establecimientos</p>
        </div>

        {/* Formulario - Ajustamos el gap entre campos */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="flex flex-col space-y-1.5">
            <label className="text-[9px] font-bold text-[#e66a26] ml-4 uppercase tracking-widest">
              Email
            </label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="socio@conexa.com"
              className="w-full px-5 py-3.5 rounded-xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-sm text-gray-700 focus:ring-1 focus:ring-[#e66a26]/30 transition-all border-none"
              required
            />
          </div>

          <div className="flex flex-col space-y-1.5">
            <label className="text-[9px] font-bold text-[#e66a26] ml-4 uppercase tracking-widest">
              Contraseña
            </label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-5 py-3.5 rounded-xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-sm text-gray-700 focus:ring-1 focus:ring-[#e66a26]/30 transition-all border-none"
              required
            />
          </div>

          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-50 text-red-500 text-[10px] font-bold text-center border border-red-100">
              {error}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-[#e66a26] text-white font-black text-xs shadow-[5px_5px_15px_#cfccc6] hover:bg-[#d55a15] active:scale-[0.98] transition-all disabled:opacity-50 uppercase tracking-widest"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        {/* Footer de la tarjeta - Reducimos márgenes para evitar el colapso */}
        <div className="mt-8 pt-6 border-t border-[#6d5e4a]/5 flex flex-col space-y-4">
          <div className="text-center">
            <p className="text-[10px] text-[#9c8b76] mb-2">¿Nuevo establecimiento?</p>
            <button 
              onClick={() => navigate('/registro-establecimiento')}
              className="w-full py-2.5 rounded-lg text-[#e66a26] font-bold text-[10px] uppercase tracking-widest bg-[#f3f0e9] shadow-[3px_3px_6px_#cfccc6,-3px_-3px_6px_#ffffff] hover:shadow-[inset_2px_2px_5px_#cfccc6] transition-all"
            >
              Registrarse
            </button>
          </div>

          <button 
            onClick={() => navigate('/login')}
            className="text-[9px] text-[#9c8b76] font-bold uppercase tracking-widest hover:text-[#e66a26] transition-colors"
          >
            ← Volver al inicio
          </button>
        </div>
      </div>

      <p className="absolute bottom-4 text-[9px] text-[#9c8b76] font-bold uppercase tracking-[0.3em] opacity-50">
        Conexa Business 2026
      </p>
    </div>
  );
};

export default LoginEstablecimiento;