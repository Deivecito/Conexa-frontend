import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios'; 
import Swal from 'sweetalert2'; // Asegúrate de tenerlo importado

const Dashboard = () => {
  const { logout } = useAuth(); 
  const navigate = useNavigate();
  
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configuración estética para los carteles de alerta
  const swalConfig = {
    background: '#f3f0e9',
    color: '#6d5e4a',
    confirmButtonColor: '#6d5e4a',
    cancelButtonColor: '#cfccc6',
    borderRadius: '30px',
  };

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/dashboard/me');
      setDashboardData(response.data);
    } catch (error) {
      console.error("Error cargando el dashboard:", error);
      if (error.response?.status === 403) navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [navigate]);

  // FUNCIÓN DE CIERRE DE EMERGENCIA (NUEVA)
  const handleMantenimiento = async (expId, titulo) => {
    const { value: dias } = await Swal.fire({
      title: '🛠️ Mantenimiento',
      text: `¿Por cuántos días quieres cerrar "${titulo}"?`,
      input: 'select',
      inputOptions: {
        '1': '24 Horas',
        '3': '3 Días',
        '7': '1 Semana',
        '15': '15 Días',
        '0': 'Reabrir Ahora' // Opción para cancelar el mantenimiento
      },
      inputPlaceholder: 'Selecciona duración',
      showCancelButton: true,
      confirmButtonText: 'Aplicar Cierre',
      cancelButtonText: 'Cancelar',
      ...swalConfig
    });

    if (dias !== undefined) {
      try {
        await api.post(`/api/v1/experiencias/${expId}/mantenimiento`, { dias: parseInt(dias) });
        Swal.fire({
          ...swalConfig,
          icon: 'success',
          title: dias === '0' ? 'Experiencia Reabierta' : 'Cierre Programado',
          text: dias === '0' ? 'La experiencia vuelve a estar disponible.' : `Se ha pausado la venta por ${dias} días.`,
          showConfirmButton: false,
          timer: 2000
        });
        fetchDashboard(); // Recargar datos
      } catch (error) {
        Swal.fire({...swalConfig, icon: 'error', title: 'Error', text: 'No se pudo aplicar el cambio'});
      }
    }
  };

  const { establecimiento, experiencias, ventasMes, balanceMes, ventasTotales } = dashboardData || {};
  const perfilIncompleto = !establecimiento?.logoBase64 || !establecimiento?.direccion || !establecimiento?.telefonoContacto || !establecimiento?.rut || establecimiento.mp == false;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#6d5e4a] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 font-sans text-[#6d5e4a]">
      
      {/* HEADER (Igual al tuyo) */}
      <header className="flex justify-between items-center mb-8 max-w-6xl mx-auto">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff]">
            <img src="/conexa_logo_reducido.png" alt="Logo" className="h-8 w-auto" />
          </div>
          <h1 className="text-xl font-bold tracking-tight opacity-80 hidden sm:block">Conexa Pass</h1>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/escanear')} className="px-5 py-2.5 rounded-xl bg-[#e66a26] text-white font-black text-[10px] uppercase tracking-widest shadow-[4px_4px_8px_#cfccc6] hover:brightness-110 active:scale-95 transition-all">
            Escanear QR
          </button>
          <button onClick={() => navigate('/configuracion')} className="p-3 rounded-full bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] hover:shadow-[inset_2px_2px_5px_#cfccc6] transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <button onClick={handleLogout} className="px-6 py-2 rounded-xl bg-[#f3f0e9] font-medium shadow-[5px_5px_10px_#cfccc6,-5px_-5px_10px_#ffffff] transition-all">Salir</button>
        </div>
      </header>

      {/* BANNER ALERTA (Igual al tuyo) */}
      {perfilIncompleto && (
        <div className="max-w-6xl mx-auto mb-8 animate-pulse">
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-2xl shadow-md flex justify-between items-center">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⚠️</span>
              <div>
                <p className="font-bold text-amber-800">Tu perfil está incompleto</p>
                <p className="text-sm text-amber-700">Completa todos los datos de tu establecimiento.</p>
              </div>
            </div>
            <button onClick={() => navigate('/configuracion')} className="bg-amber-400 text-white px-4 py-2 rounded-lg font-bold text-xs">COMPLETAR</button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto pb-20">
        
        {/* BIENVENIDA */}
        <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
          <div className="w-40 h-40 rounded-full bg-[#f3f0e9] shadow-[12px_12px_24px_#cfccc6,-12px_-12px_24px_#ffffff] flex items-center justify-center overflow-hidden border-8 border-[#f3f0e9]">
            {establecimiento?.logoBase64 ? (
              <img src={`data:image/jpeg;base64,${establecimiento.logoBase64}`} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-6xl font-black opacity-20">{establecimiento?.nombre?.charAt(0)}</span>
            )}
          </div>
          <div className="text-center md:text-left">
            <div className="inline-block px-4 py-1 rounded-full bg-white/50 text-[#9c8b76] text-[10px] font-black uppercase tracking-widest mb-2 shadow-sm">Establecimiento Socio</div>
            <h2 className="text-5xl font-black text-[#4a3f31] leading-tight mb-2">{establecimiento?.nombre}</h2>
            <p className="flex items-center justify-center md:justify-start gap-2 text-[#9c8b76] font-bold">
              <span className="text-xl">📍</span> {establecimiento?.direccion || 'Ubicación no definida'}
            </p>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {[
            { label: "Ventas Mes", value: ventasMes || 0, icon: "🎟️" },
            { label: "Balance Mes", value: `$${balanceMes?.toLocaleString() || '0'}`, icon: "💳" },
            { label: "Total Histórico", value: ventasTotales || 0, icon: "📈" }
          ].map((stat, i) => (
            <div key={i} className="p-6 rounded-[35px] bg-[#f3f0e9] shadow-[10px_10px_20px_#cfccc6,-10px_-10px_20px_#ffffff] flex flex-col items-center">
              <span className="text-2xl mb-2">{stat.icon}</span>
              <span className="text-[10px] font-black text-[#9c8b76] uppercase tracking-widest">{stat.label}</span>
              <span className="text-2xl font-black mt-1 text-[#4a3f31]">{stat.value}</span>
            </div>
          ))}
        </div>

        {/* CONTENEDOR DE EXPERIENCIAS */}
        <div className="w-full rounded-[50px] bg-[#f3f0e9] shadow-[inset_8px_8px_16px_#cfccc6,inset_-8px_-8px_16px_#ffffff] p-6 md:p-10">
          <div className="flex justify-between items-center mb-10 px-4">
            <h3 className="text-2xl font-black text-[#4a3f31] flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-emerald-500 shadow-[0_0_12px_#10b981]"></span>
              Mis Experiencias
            </h3>
            <button onClick={() => navigate('/nueva-experiencia')} className="px-6 py-3 rounded-2xl bg-[#6d5e4a] text-[#f3f0e9] font-black text-xs shadow-[6px_6px_12px_#cfccc6] hover:scale-105 transition-all uppercase">+ Nueva</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {experiencias?.map((exp) => (
              <div key={exp.id} className="p-4 rounded-[40px] bg-[#f3f0e9] shadow-[10px_10px_20px_#cfccc6,-10px_-10px_20px_#ffffff] group transition-all hover:translate-y-[-5px]">
                <div className="aspect-video w-full rounded-[30px] bg-gray-200 mb-4 overflow-hidden shadow-inner relative border-4 border-white/50">
                  {exp.imagenBase64 ? (
                    <img src={`data:image/jpeg;base64,${exp.imagenBase64}`} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" alt={exp.titulo} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 italic text-xs bg-gray-100">Sin imagen</div>
                  )}

                  {/* --- NUEVO: Badge de Horarios --- */}
                  {exp.horaApertura && (
                    <div className="absolute top-3 right-3 z-10">
                      <div className="bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-2xl shadow-sm border border-white/50 flex items-center gap-1.5">
                        <span className="text-[10px]">⏰</span>
                        <span className="text-[10px] font-black text-[#6d5e4a] tracking-tighter">
                          {exp.horaApertura} {exp.horaCierre ? `— ${exp.horaCierre}` : 'HS'}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {/* Badge de Mantenimiento (Visual) */}
                  {exp.enMantenimiento && (
                    <div className="absolute inset-0 bg-amber-900/40 backdrop-blur-sm flex items-center justify-center">
                       <span className="bg-amber-400 text-amber-900 px-4 py-1 rounded-full font-black text-[10px] uppercase shadow-lg">🛠️ En Mantenimiento</span>
                    </div>
                  )}
                </div>

                <div className="px-2">
                  <h4 className="font-black text-lg text-[#4a3f31] mb-1">{exp.titulo}</h4>
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-md text-[#6d5e4a] font-black">${exp.precio?.toLocaleString()}</p>
                    <span className={`text-[9px] px-3 py-1 rounded-full font-black tracking-tighter ${exp.activo && !exp.enMantenimiento ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {exp.enMantenimiento ? '● MANTENIMIENTO' : (exp.activo ? '● ACTIVA' : '○ INACTIVA')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <button onClick={() => navigate(`/experiencia/editar/${exp.id}`)} className="py-2.5 rounded-2xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] text-[9px] font-black uppercase">Editar</button>
                    <button onClick={() => navigate(`/experiencia/stats/${exp.id}`)} className="py-2.5 rounded-2xl bg-[#6d5e4a] text-white text-[9px] font-black uppercase">Métricas</button>
                  </div>

                  {/* ACCIONES DE DISPONIBILIDAD */}
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => navigate(`/experiencia/calendario/${exp.id}`)}
                      className="w-full py-3 rounded-2xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] text-[10px] font-black hover:shadow-inner transition-all uppercase flex items-center justify-center gap-2"
                    > 
                      📅 Calendario
                    </button>
                    
                    {/* Botón de Mantenimiento de Emergencia */}
                    <button 
                      onClick={() => handleMantenimiento(exp.id, exp.titulo)}
                      className={`w-full py-3 rounded-2xl text-[10px] font-black transition-all uppercase flex items-center justify-center gap-2
                        ${exp.enMantenimiento 
                          ? 'bg-amber-400 text-amber-900 shadow-inner' 
                          : 'bg-[#f3f0e9] text-amber-600 shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] hover:text-amber-700'}`}
                    > 
                      🛠️ {exp.enMantenimiento ? 'Finalizar Mantenimiento' : 'Cierre de Emergencia'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
             {/* CARD VACÍA / ADD NEW */}
            <div 
              onClick={() => navigate('/nueva-experiencia')}
              className="rounded-[40px] border-4 border-dashed border-[#cfccc6] flex flex-col items-center justify-center p-8 opacity-40 hover:opacity-80 cursor-pointer transition-all hover:bg-white/20"
            >
              <span className="text-5xl mb-2">➕</span>
              <p className="font-black text-xs uppercase tracking-widest">Nueva Experiencia</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;