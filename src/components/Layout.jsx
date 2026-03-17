import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  const menuItems = user?.rol === 'ESTABLECIMIENTO' 
    ? [
        { name: 'Explorar', icon: '🌍', path: '/home' },
        { name: 'Dashboard', icon: '📊', path: '/dashboard' },
        { name: 'Configuración', icon: '⚙️', path: '/configuracion' },
      ]
    : [
        { name: 'Explorar', icon: '🌍', path: '/home' },
        { name: 'Mis Entradas', icon: '🎟️', path: '/mis-entradas' },
        { name: 'Mi Perfil', icon: '👤', path: '/perfil' },
      ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex min-h-screen bg-[#f3f0e9] font-sans relative">
      
      {/* 1. CAPA DE DUNAS (Totalmente independiente y fija al fondo) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Duna Superior Derecha - Color Sólido Naranja */}
        <svg 
          className="absolute -top-20 -right-20 w-[70%] h-auto max-w-[800px] opacity-20" 
          viewBox="0 0 1000 600" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            fill="#e66a26" 
            d="M1000 0H200C350 150 700 200 1000 500V0Z" 
          />
        </svg>

        {/* Duna Inferior Izquierda */}
        <svg 
          className="absolute -bottom-20 -left-20 w-[60%] h-auto max-w-[700px] opacity-15" 
          viewBox="0 0 1000 600" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            fill="#e66a26" 
            d="M0 600H800C650 450 300 400 0 100V600Z" 
          />
        </svg>
      </div>

      {/* 2. SIDEBAR (Desktop) */}
      <aside className="hidden md:flex w-72 flex-col p-8 border-r border-[#cfccc6]/30 relative z-20 h-screen sticky top-0">
        <div className="mb-12">
          <h1 className="text-3xl font-black text-[#e66a26] tracking-tighter italic">CONEXA</h1>
          <p className="text-[10px] font-black text-[#4a3f31]/40 uppercase tracking-widest mt-1">
            {user?.rol === 'ESTABLECIMIENTO' ? 'Panel Socio' : 'Siente la ciudad'}
          </p>
        </div>

        <nav className="flex-1 space-y-4">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
                isActive(item.path)
                ? 'bg-[#f3f0e9] shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] text-[#e66a26]'
                : 'text-gray-400 hover:text-[#e66a26]'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <button 
          onClick={logout}
          className="mt-auto flex items-center gap-2 text-[10px] font-black text-red-400 opacity-60 hover:opacity-100 transition-opacity"
        >
          ✕ CERRAR SESIÓN
        </button>
      </aside>

      {/* 3. CONTENIDO PRINCIPAL */}
      <main className="flex-1 relative z-10 px-6 md:px-12 py-8 overflow-y-auto">
        {/* Header Mobile */}
        <div className="md:hidden flex justify-between items-center mb-10">
           <h1 className="text-2xl font-black text-[#e66a26] italic">CONEXA</h1>
           <div 
             className="w-10 h-10 rounded-xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] flex items-center justify-center"
             onClick={() => navigate('/perfil')}
           >
             👤
           </div>
        </div>

        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>

      {/* 4. BOTTOM NAV (Mobile) */}
      <nav className="md:hidden fixed bottom-6 left-6 right-6 h-16 bg-[#f3f0e9]/90 backdrop-blur-md rounded-3xl shadow-[20px_20px_40px_#cfccc6,-20px_-20px_40px_#ffffff] border border-white/20 flex justify-around items-center z-50">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center ${isActive(item.path) ? 'text-[#e66a26]' : 'text-gray-400'}`}
          >
            <span className="text-xl">{item.icon}</span>
          </button>
        ))}
      </nav>

    </div>
  );
};

export default Layout;