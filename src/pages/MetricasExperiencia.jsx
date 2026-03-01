import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const MetricasExperiencia = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Asumiendo que tienes un endpoint para métricas por ID
        const response = await api.get(`/experiencias/${id}/stats`);
        setData(response.data);
      } catch (error) {
        console.error("Error cargando métricas:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [id]);

  if (loading) return <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center"><div className="w-12 h-12 border-4 border-[#6d5e4a] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 font-sans text-[#6d5e4a]">
      <div className="max-w-6xl mx-auto">
        
        {/* Header con Botón Volver */}
        <header className="flex justify-between items-center mb-12">
          <button 
            onClick={() => navigate(-1)}
            className="p-3 rounded-full bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] hover:shadow-[inset_2px_2px_5px_#cfccc6] transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-black uppercase tracking-tighter italic opacity-80">Rendimiento de Experiencia</h1>
          <div className="w-12"></div> {/* Espaciador */}
        </header>

        {/* Título de la Experiencia */}
        <div className="mb-10 text-center md:text-left">
          <h2 className="text-4xl font-black text-[#4a3f31] mb-2">{data?.titulo || 'Nombre de la Experiencia'}</h2>
          <div className="inline-block px-4 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest">
            ● Activa y Generando Ingresos
          </div>
        </div>

        {/* Grid de Stats Rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: "Ventas Totales", val: data?.totalReservas || 0, icon: "🎟️" },
            { label: "Ingresos Brutos", val: `$${data?.ingresosTotales?.toLocaleString() || 0}`, icon: "💰" },
            { label: "Cupos Disponibles", val: data?.cuposRestantes || 0, icon: "👥" },
            { label: "Rating Promedio", val: "4.8/5", icon: "⭐" }
          ].map((stat, i) => (
            <div key={i} className="p-6 rounded-[35px] bg-[#f3f0e9] shadow-[10px_10px_20px_#cfccc6,-10px_-10px_20px_#ffffff] flex flex-col items-center text-center">
              <span className="text-2xl mb-2">{stat.icon}</span>
              <span className="text-[10px] font-black text-[#9c8b76] uppercase tracking-widest mb-1">{stat.label}</span>
              <span className="text-xl font-black text-[#4a3f31]">{stat.val}</span>
            </div>
          ))}
        </div>

        {/* Gráfico y Actividad Reciente */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Tarjeta de Reservas Recientes */}
          <div className="lg:col-span-2 rounded-[45px] bg-[#f3f0e9] shadow-[inset_8px_8px_16px_#cfccc6,inset_-8px_-8px_16px_#ffffff] p-8">
            <h3 className="text-xl font-black mb-6 flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-blue-500"></span>
              Últimas Reservas
            </h3>
            <div className="space-y-4">
              {data?.reservasRecientes?.length > 0 ? data.reservasRecientes.map((reserva, idx) => (
                <div key={idx} className="flex justify-between items-center p-4 rounded-2xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff]">
                  <div>
                    <p className="font-black text-[#4a3f31] text-sm">{reserva.clienteNombre}</p>
                    <p className="text-[10px] font-bold text-[#9c8b76]">{reserva.fecha}</p>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-white/50 text-[10px] font-black text-[#6d5e4a]">
                    +{reserva.cantidad} PERSONAS
                  </span>
                </div>
              )) : (
                <p className="text-center text-[#9c8b76] italic text-sm py-10">No hay reservas registradas aún.</p>
              )}
            </div>
          </div>

          {/* Tarjeta de Info Logística */}
          <div className="rounded-[45px] bg-[#6d5e4a] p-8 text-[#f3f0e9] shadow-[10px_10px_20px_#cfccc6]">
            <h3 className="text-lg font-black mb-6 uppercase tracking-widest opacity-80">Info Logística</h3>
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-black uppercase opacity-60 mb-1 text-white">Horario Actual</p>
                <p className="text-lg font-bold">🕒 {data?.horaApertura} - {data?.horaCierre}</p>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase opacity-60 mb-1 text-white">Duración Promedio</p>
                <p className="text-lg font-bold">⏱️ {data?.duracionMinutos} minutos</p>
              </div>
              <hr className="opacity-20" />
              <button 
                onClick={() => navigate(`/experiencia/editar/${id}`)}
                className="w-full py-4 rounded-2xl bg-[#f3f0e9] text-[#6d5e4a] font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform"
              >
                Ajustar Parámetros
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MetricasExperiencia;