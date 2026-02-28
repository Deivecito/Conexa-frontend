import React from 'react';
import { useAuth } from '../auth/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { logout } = useAuth(); // Asumiendo que tu AuthContext tiene logout
  const navigate = useNavigate();

  // Datos de prueba (Luego los traerás de tu JWT o de una petición al backend)
  const user = {
    name: "Admin Conexa",
    role: "Administrador",
    stats: [
      { label: "Visitas", value: "1,284", icon: "📈" },
      { label: "Ventas", value: "$420.00", icon: "💰" },
      { label: "Alertas", value: "3", icon: "🔔" }
    ]
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-8 font-sans text-[#6d5e4a]">
      {/* Header */}
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-4">
          <img src="/conexa_logo_reducido.png" alt="Logo" className="h-10 w-auto drop-shadow-sm" />
          <h1 className="text-xl font-bold tracking-tight opacity-80">Dashboard</h1>
        </div>
        
        <button 
          onClick={handleLogout}
          className="px-6 py-2 rounded-xl bg-[#f3f0e9] font-medium shadow-[5px_5px_10px_#cfccc6,-5px_-5px_10px_#ffffff] hover:shadow-[inset_2px_2px_5px_#cfccc6,inset_-2px_-2px_5px_#ffffff] transition-all duration-200"
        >
          Cerrar Sesión
        </button>
      </header>

      <main className="max-w-6xl mx-auto">
        {/* Bienvenida */}
        <div className="mb-10">
          <h2 className="text-3xl font-bold">Hola de nuevo, {user.name} 👋</h2>
          <p className="text-[#9c8b76]">Esto es lo que está pasando en Conexa hoy.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {user.stats.map((stat, index) => (
            <div 
              key={index}
              className="p-6 rounded-[35px] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] flex flex-col items-center justify-center space-y-2 border border-white/20"
            >
              <span className="text-3xl">{stat.icon}</span>
              <span className="text-sm font-medium text-[#9c8b76] uppercase tracking-wider">{stat.label}</span>
              <span className="text-2xl font-bold">{stat.value}</span>
            </div>
          ))}
        </div>

        {/* Área de Contenido Principal */}
        <div className="w-full min-h-[300px] rounded-[50px] bg-[#f3f0e9] shadow-[inset_10px_10px_20px_#cfccc6,inset_-10px_-10px_20px_#ffffff] p-8">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Actividad Reciente
          </h3>
          <div className="space-y-4">
            {/* Fila de ejemplo */}
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex justify-between items-center p-4 border-b border-[#6d5e4a]/10 last:border-0 opacity-70">
                <span>Nuevo establecimiento registrado</span>
                <span className="text-xs font-mono">Hace {i + 1}h</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;