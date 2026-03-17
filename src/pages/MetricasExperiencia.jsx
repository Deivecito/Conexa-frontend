import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Swal from 'sweetalert2'; // Importamos SweetAlert2
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts';

const MetricasExperiencia = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configuración base para SweetAlert2 acorde a tu UI
  const swalConfig = {
    background: '#f3f0e9',
    color: '#6d5e4a',
    confirmButtonColor: '#6d5e4a',
    borderRadius: '30px',
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get(`/experiencias/${id}/stats`);
        setData(response.data);
      } catch (error) {
        console.error("Error cargando métricas:", error);
        Swal.fire({
          ...swalConfig,
          icon: 'error',
          title: 'Error de Analytics',
          text: 'No pudimos obtener las métricas en este momento.',
          confirmButtonText: 'VOLVER'
        }).then(() => navigate('/dashboard'));
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [id, navigate]);

  const formatXAxis = (tickItem) => {
    if (!tickItem) return '';
    const date = new Date(tickItem);
    return date.toLocaleDateString('es-UY', { day: '2-digit', month: 'short' });
  };

  const handleShare = () => {
    const url = `${window.location.origin}/experiencia/${id}`;
    navigator.clipboard.writeText(url);
    
    Swal.fire({
      ...swalConfig,
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Link copiado al portapapeles',
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true,
    });
  };

  const totalCapacidad = (data?.cuposRestantes || 0) + (data?.totalReservas || 0);
  const porcentajeOcupacion = totalCapacidad > 0 
    ? Math.round((data.totalReservas / totalCapacidad) * 100) 
    : 0;

  if (loading) return (
    <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#6d5e4a] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 font-sans text-[#6d5e4a]">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER */}
        <header className="flex justify-between items-center mb-10">
          <button 
            onClick={() => navigate(-1)}
            className="p-3 rounded-full bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] hover:shadow-[inset_2px_2px_5px_#cfccc6] transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-black uppercase tracking-tighter italic opacity-40">Analytics Engine</h1>
          <div className="w-12"></div>
        </header>

        {/* TITULO Y TERMÓMETRO */}
        <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="w-full md:w-auto">
            <h2 className="text-4xl font-black text-[#4a3f31] mb-2 leading-none tracking-tighter italic">
                {data?.titulo || 'Sin Título'}
            </h2>
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="px-4 py-1.5 rounded-full bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest shadow-md">
                ● Activa
              </span>
              <button 
                onClick={handleShare}
                className="px-4 py-1.5 rounded-full bg-white text-[#6d5e4a] text-[9px] font-black uppercase shadow-sm border border-white hover:bg-gray-100 transition-all active:scale-95"
              >
                🔗 Compartir Link
              </button>
            </div>
          </div>

          <div className="w-full md:w-80 p-6 rounded-[35px] bg-[#f3f0e9] shadow-[10px_10px_20px_#cfccc6,-10px_-10px_20px_#ffffff] border border-white/40">
            <div className="flex justify-between text-[10px] font-black uppercase mb-3 opacity-70 tracking-tighter">
              <span>Ocupación Global</span>
              <span className={porcentajeOcupacion > 80 ? 'text-orange-600' : ''}>{porcentajeOcupacion}%</span>
            </div>
            <div className="w-full h-3 bg-[#cfccc6] rounded-full overflow-hidden shadow-inner">
              <div 
                className={`h-full transition-all duration-1000 ease-out ${porcentajeOcupacion > 80 ? 'bg-orange-500' : 'bg-[#6d5e4a]'}`} 
                style={{ width: `${porcentajeOcupacion}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* QUICK STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: "Ventas Totales", val: data?.totalReservas || 0, icon: "🎟️" },
            { label: "Ingresos Brutos", val: `$${data?.ingresosTotales?.toLocaleString('es-UY') || 0}`, icon: "💰" },
            { label: "Cupos Disponibles", val: data?.cuposRestantes || 0, icon: "👥" },
            { 
                label: "Rating Promedio", 
                val: (
                  <div className="flex flex-col items-center">
                    <span className="text-lg font-black text-[#4a3f31]">
                      {data?.ratingPromedio > 0 ? data.ratingPromedio.toFixed(1) : "—"}
                    </span>
                    <div className="flex gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className={`text-[10px] ${star <= Math.round(data?.ratingPromedio || 0) ? 'text-orange-400' : 'text-gray-300'}`}>★</span>
                      ))}
                    </div>
                  </div>
                ), 
                icon: "⭐" 
            }
          ].map((stat, i) => (
            <div key={i} className="p-6 rounded-[35px] bg-[#f3f0e9] shadow-[8px_8px_16px_#cfccc6,-8px_-8px_16px_#ffffff] flex flex-col items-center min-h-[140px] justify-center text-center transition-transform hover:scale-105">
              <span className="text-2xl mb-2">{stat.icon}</span>
              <span className="text-[9px] font-black text-[#9c8b76] uppercase tracking-widest mb-2">{stat.label}</span>
              <div className="flex items-center justify-center">
                {typeof stat.val === 'string' || typeof stat.val === 'number' ? (
                  <span className="text-xl font-black text-[#4a3f31] tracking-tighter">{stat.val}</span>
                ) : (stat.val)}
              </div>
            </div>
          ))}
        </div>

        {/* CUERPO PRINCIPAL */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          
          {/* GRÁFICO */}
          <div className="lg:col-span-2 rounded-[45px] bg-[#f3f0e9] shadow-[12px_12px_24px_#cfccc6,-12px_-12px_24px_#ffffff] p-8 md:p-10 border border-white/20">
            <div className="flex justify-between items-center mb-10">
               <h3 className="text-lg font-black flex items-center gap-3 uppercase tracking-tighter">
                 <span className="w-3 h-3 rounded-full bg-[#6d5e4a] shadow-sm"></span>
                 Ingresos últimos 7 días
               </h3>
               <span className="text-[10px] font-black opacity-30 uppercase tracking-widest">Real-time Data</span>
            </div>
            
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.graficoTendencia || []}>
                  <defs>
                    <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6d5e4a" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6d5e4a" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="#cfccc6" strokeOpacity={0.5} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tickFormatter={formatXAxis}
                    tick={{fontSize: 10, fontWeight: '900', fill: '#9c8b76'}} 
                    dy={10}
                  />
                  <YAxis 
                    tick={{fontSize: 10, fontWeight: '900', fill: '#9c8b76'}}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip 
                    cursor={{ stroke: '#6d5e4a', strokeWidth: 2, strokeDasharray: '4 4' }}
                    labelFormatter={formatXAxis}
                    contentStyle={{borderRadius: '25px', border: 'none', boxShadow: '15px 15px 30px #cfccc6', backgroundColor: '#f3f0e9', fontWeight: '900', color: '#6d5e4a', fontSize: '12px', padding: '15px'}} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="ventas" 
                    stroke="#6d5e4a" 
                    strokeWidth={6} 
                    fillOpacity={1} 
                    fill="url(#colorVentas)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* LISTA DE RESERVAS */}
          <div className="rounded-[45px] bg-[#f3f0e9] shadow-[inset_8px_8px_16px_#cfccc6,inset_-8px_-8px_16px_#ffffff] p-10 flex flex-col h-[550px]">
            <div className="mb-8">
                <h3 className="text-lg font-black flex items-center gap-3 italic">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
                    Actividad
                </h3>
                <p className="text-[10px] font-black opacity-40 mt-1 uppercase tracking-widest">Últimos movimientos</p>
            </div>

            <div className="space-y-5 overflow-y-auto pr-2 custom-scrollbar flex-grow">
              {data?.reservasRecientes?.length > 0 ? data.reservasRecientes.map((reserva, idx) => (
                <div key={idx} className="flex justify-between items-center p-5 rounded-3xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] hover:scale-[1.03] transition-all border border-white/40">
                  <div className="max-w-[75%]">
                    <p className="font-black text-[#4a3f31] text-[11px] uppercase truncate tracking-tight">{reserva.clienteNombre}</p>
                    <p className="text-[9px] font-bold text-[#9c8b76] uppercase mt-0.5">
                        {new Date(reserva.fecha).toLocaleDateString('es-UY', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="px-3 py-1.5 rounded-xl bg-[#6d5e4a] text-[10px] font-black text-white shadow-sm block">
                        +{reserva.cantidad}
                    </span>
                  </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center h-full opacity-20 italic py-20 text-center">
                   <span className="text-5xl mb-4">🏜️</span>
                   <p className="text-xs font-black uppercase tracking-widest">Sin actividad</p>
                </div>
              )}
            </div>
            
            <button 
              onClick={() => navigate(`/experiencia/editar/${id}`)}
              className="mt-8 w-full py-5 rounded-[25px] bg-[#4a3f31] text-white font-black text-[10px] uppercase tracking-[0.2em] shadow-[8px_8px_16px_#cfccc6] hover:bg-[#2d261e] transition-all hover:scale-[1.02] active:scale-95"
            >
              ⚙️ Parámetros
            </button>
          </div>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cfccc6; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default MetricasExperiencia;