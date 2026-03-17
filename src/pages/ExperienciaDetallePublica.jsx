import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { format, parseISO, isValid } from 'date-fns';
import { es } from 'date-fns/locale';

const ExperienciaDetallePublica = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Estados
  const [experiencia, setExperiencia] = useState(null);
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [diaSeleccionado, setDiaSeleccionado] = useState(null);
  const [turnoElegido, setTurnoElegido] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    
    const fetchDatos = async () => {
      // 🚩 Validación de seguridad para el ID
      if (!id || id === 'undefined') {
        console.error("ID no válido en la URL");
        setCargando(false);
        return;
      }

      try {
        console.log("🚀 Consultando API para ID:", id);

        // Llamadas en paralelo
        const [expRes, turnosRes] = await Promise.all([
          api.get(`/experiencias/${id}`),
          api.get(`/api/v1/experiencias/fechas/public/${id}/fechas`)
        ]);
        
        console.log("✅ Datos de Experiencia:", expRes.data);
        console.log("✅ Datos de Turnos:", turnosRes.data);

        setExperiencia(expRes.data);
        
        // Guardamos turnos (filtramos los activos si es necesario luego)
        const fechasApi = Array.isArray(turnosRes.data) ? turnosRes.data : [];
        setTurnos(fechasApi); 

      } catch (e) {
        console.error("❌ Error en la carga de datos:", e.response?.status, e.response?.data);
      } finally {
        setCargando(false);
      }
    };

    fetchDatos();
  }, [id]);

  const diasUnicos = [...new Set(turnos.map(t => {
    const fechaLimpia = t.fecha.includes('T') ? t.fecha.split('T')[0] : t.fecha.split(' ')[0];
    return fechaLimpia;
  }))].sort();

  if (cargando) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <div className="w-12 h-12 border-4 border-[#e66a26] border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 font-black text-[#6d5e4a] text-[10px] tracking-widest uppercase opacity-50">Cargando experiencia...</p>
    </div>
  );

  if (!experiencia) return (
    <div className="p-20 text-center flex flex-col items-center gap-4">
      <span className="text-6xl italic opacity-20">✕</span>
      <h2 className="font-black text-[#6d5e4a] uppercase tracking-tighter text-2xl">Experiencia no encontrada</h2>
      <p className="text-xs opacity-50 font-bold max-w-xs">El ID de la experiencia no existe o hubo un error en la conexión con el servidor.</p>
      <button onClick={() => navigate('/home')} className="mt-4 px-8 py-3 rounded-2xl bg-[#6d5e4a] text-white font-black text-[10px] uppercase tracking-widest">Volver al inicio</button>
    </div>
  );

  return (
    <div className="w-full flex flex-col gap-8 animate-in fade-in zoom-in-95 duration-700">
      
      {/* 1. HEADER / BANNER */}
      <div className="w-full h-96 relative rounded-[3rem] overflow-hidden shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff] border border-white/20">
        <img 
          src={experiencia?.imagenBase64?.startsWith('data:') ? experiencia.imagenBase64 : `data:image/jpeg;base64,${experiencia?.imagenBase64}`}
          className="w-full h-full object-cover"
          alt={experiencia?.titulo}
          onError={(e) => { e.target.src = 'https://via.placeholder.com/1200x800?text=Conexa+Experiencia'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        
        <div className="absolute bottom-10 left-10 text-white">
            <div className="flex items-center gap-3 mb-4">
                <span className="px-4 py-1.5 rounded-full bg-[#e66a26] text-[10px] font-black uppercase tracking-[0.2em] shadow-lg">
                    {experiencia?.categoria || 'Aventura'}
                </span>
                <span className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-[0.2em] border border-white/20">
                    ID: {id?.substring(0,5)}...
                </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-black italic mt-2 tracking-tighter uppercase leading-none drop-shadow-2xl">
                {experiencia?.titulo}
            </h1>
        </div>
      </div>

      {/* 2. GRID DE DETALLES Y RESERVA */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10 items-start">
        
        {/* COLUMNA INFO */}
        <div className="xl:col-span-2 p-10 rounded-[3rem] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] border border-white/40">
          <h2 className="text-[11px] font-black text-[#e66a26] uppercase tracking-[0.4em] mb-6">Sobre la actividad</h2>
          <div className="prose prose-stone max-w-none">
            <p className="text-xl text-[#4a3f31] leading-relaxed font-medium whitespace-pre-line opacity-80">
                {experiencia?.descripcion}
            </p>
          </div>
        </div>

        {/* COLUMNA RESERVA */}
        <div className="xl:col-span-1 space-y-6 sticky top-8">
          <div className="p-8 rounded-[3rem] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] border border-white/60">
            <h3 className="text-2xl font-black mb-8 italic text-[#4a3f31] tracking-tighter">Seleccionar Fecha</h3>
            
            {/* Carrusel de Días */}
            <div className="flex gap-4 overflow-x-auto pb-6 mb-8 custom-scrollbar">
              {diasUnicos.length > 0 ? diasUnicos.map(dia => {
                const dateObj = parseISO(dia + "T12:00:00"); 
                const isSelected = diaSeleccionado === dia;
                return (
                  <button 
                    key={dia}
                    onClick={() => {setDiaSeleccionado(dia); setTurnoElegido(null);}}
                    className={`flex-shrink-0 w-16 h-20 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ${
                        isSelected 
                        ? 'bg-[#6d5e4a] text-white shadow-xl scale-110' 
                        : 'bg-[#f3f0e9] shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] text-gray-400 hover:text-[#6d5e4a]'
                    }`}
                  >
                    <span className="text-[9px] font-black uppercase tracking-tighter">{format(dateObj, 'MMM', {locale: es})}</span>
                    <span className="text-2xl font-black">{format(dateObj, 'dd')}</span>
                  </button>
                )
              }) : (
                <div className="text-center w-full py-8 rounded-3xl bg-black/5 border border-dashed border-black/10">
                    <p className="text-[10px] font-black uppercase opacity-30">No hay disponibilidad</p>
                </div>
              )}
            </div>

            {/* Listado de Turnos */}
            {diaSeleccionado && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
                <p className="text-[10px] font-black uppercase opacity-40 ml-2 mb-2 tracking-widest">Horarios disponibles</p>
                {turnos
                  .filter(t => (t.fecha.includes('T') ? t.fecha.split('T')[0] : t.fecha.split(' ')[0]) === diaSeleccionado)
                  .map(t => {
                    const isSelected = turnoElegido?.id === t.id;
                    const esTicketAbierto = t.horaApertura && t.horaCierre && t.horaApertura !== t.horaCierre;
                    const fechaObj = new Date(t.fecha);

                    return (
                      <button 
                        key={t.id}
                        onClick={() => setTurnoElegido(t)}
                        className={`w-full p-5 rounded-[2rem] text-left transition-all duration-300 border-2 ${
                            isSelected 
                            ? 'border-[#e66a26] bg-white shadow-xl translate-x-2' 
                            : 'border-transparent bg-[#f3f0e9] shadow-[inset_6px_6px_12px_#cfccc6,inset_-6px_-6px_12px_#ffffff] hover:bg-white/30'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                            <div>
                                <p className={`text-sm font-black uppercase tracking-tighter ${isSelected ? 'text-[#e66a26]' : 'text-[#4a3f31]'}`}>
                                    {esTicketAbierto ? '🎫 Entrada Libre' : `🕒 ${format(fechaObj, 'HH:mm')} HS`}
                                </p>
                                <p className="text-[10px] opacity-40 font-bold uppercase mt-1">
                                    {esTicketAbierto ? `${t.horaApertura.substring(0,5)} - ${t.horaCierre.substring(0,5)} hs` : 'Turno Único'}
                                </p>
                            </div>
                            {isSelected && <span className="text-[#e66a26] text-xl">✓</span>}
                        </div>
                      </button>
                    )
                })}
              </div>
            )}

            {/* Precio y Acción */}
            <div className="mt-10 pt-8 border-t border-[#cfccc6]/30">
                <div className="flex justify-between items-center mb-8">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Inversión</span>
                        <span className="text-4xl font-black text-[#4a3f31] tracking-tighter">${experiencia?.precio}</span>
                    </div>
                    {turnoElegido && (
                        <div className="text-right">
                             <span className="text-[9px] font-black text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full uppercase">Disponible</span>
                        </div>
                    )}
                </div>
                
                <button 
                  disabled={!turnoElegido}
                  onClick={() => navigate(`/checkout/${turnoElegido.id}`)}
                  className="w-full py-6 rounded-2xl bg-[#e66a26] text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-[0_20px_40px_-10px_rgba(230,106,38,0.5)] hover:scale-[1.02] hover:brightness-110 active:scale-95 transition-all disabled:opacity-20 disabled:grayscale disabled:scale-100"
                >
                  Confirmar Reserva
                </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cfccc6; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </div>
  );
};

export default ExperienciaDetallePublica;