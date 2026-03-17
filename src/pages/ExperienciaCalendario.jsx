import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { format, addDays, isBefore, parseISO, setHours, setMinutes, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import Swal from 'sweetalert2';

const ExperienciaCalendario = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fechasExistentes, setFechasExistentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Estados de Formulario
  const [modo, setModo] = useState("unico"); 
  const [nuevoCupo, setNuevoCupo] = useState(100);
  const [cupoIlimitado, setCupoIlimitado] = useState(false);
  const [nuevaFechaUnica, setNuevaFechaUnica] = useState(""); 
  const [horaRecurrente, setHoraRecurrente] = useState("10:00");
  const [fechaInicioCiclo, setFechaInicioCiclo] = useState("");
  const [fechaFinCiclo, setFechaFinCiclo] = useState("");
  const [diasSemana, setDiasSemana] = useState([1, 2, 3, 4, 5]); 
  const [aperturaAbierta, setAperturaAbierta] = useState("09:00");
  const [cierreAbierta, setCierreAbierta] = useState("18:00");

  // NUEVOS ESTADOS PARA BLOQUEO (Punto Acuamania)
  const [bloquearRango, setBloquearRango] = useState(false);
  const [inicioBloqueo, setInicioBloqueo] = useState("");
  const [finBloqueo, setFinBloqueo] = useState("");

  const swalConfig = {
    background: '#f3f0e9', color: '#6d5e4a', confirmButtonColor: '#6d5e4a', borderRadius: '30px',
  };

  const fetchFechas = async () => {
    try {
      const response = await api.get(`/api/v1/experiencias/fechas/public/${id}/fechas`);
      setFechasExistentes(response.data);
    } catch (error) { console.error("Error:", error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFechas(); }, [id]);

  const handleToggleDia = (index) => {
    setDiasSemana(prev => prev.includes(index) ? prev.filter(d => d !== index) : [...prev, index]);
  };

const handleAgregarFechas = async (e) => {
  e.preventDefault();
  if (submitting) return;

  // 1. Preparamos el payload base
  let payload = {
    cupo: cupoIlimitado ? 999999 : parseInt(nuevoCupo),
    fechas: []
  };

  try {
    if (modo === "indefinido") {
      // 🕵️ LÓGICA PARA ACTIVAR LA "DETECCIÓN" DEL SERVICE
      const hoy = format(new Date(), "yyyy-MM-dd");
      
      // Enviamos exactamente 2 elementos en el array 'fechas'
      // El primero lleva la fecha de hoy + hora apertura
      // El segundo lleva la fecha de hoy + hora cierre
      payload.fechas = [
        `${hoy}T${aperturaAbierta}:00`, 
        `${hoy}T${cierreAbierta}:00`
      ];
      
      // Forzamos el cupo especial para que el IF del service se cumpla
      payload.cupo = 999999; 

    } else if (modo === "unico") {
      if (!nuevaFechaUnica) return Swal.fire({...swalConfig, icon: 'warning', text: 'Selecciona fecha'});
      payload.fechas = [nuevaFechaUnica];
      
    } else if (modo === "recurrente") {
      if (!horaRecurrente || !fechaInicioCiclo || !fechaFinCiclo) return Swal.fire({...swalConfig, icon: 'warning', text: 'Completa el rango'});
      
      const [hrs, mins] = horaRecurrente.split(':');
      let tempDate = startOfDay(parseISO(fechaInicioCiclo));
      const limitDate = startOfDay(parseISO(fechaFinCiclo));
      
      while (isBefore(tempDate, addDays(limitDate, 1))) {
        if (diasSemana.includes(tempDate.getDay())) {
          const fechaConHora = setHours(setMinutes(tempDate, parseInt(mins)), parseInt(hrs));
          payload.fechas.push(format(fechaConHora, "yyyy-MM-dd'T'HH:mm:ss"));
        }
        tempDate = addDays(tempDate, 1);
      }
    }

    setSubmitting(true);
    // TODO se envía al mismo endpoint de lote
    await api.post(`/api/v1/experiencias/fechas/${id}/fechas-lote`, payload);
    
    Swal.fire({ ...swalConfig, icon: 'success', title: '¡Calendario Actualizado!', timer: 2000, showConfirmButton: false });
    fetchFechas();
  } catch (error) {
    Swal.fire({ ...swalConfig, icon: 'error', title: 'Error', text: error.response?.data || "Error técnico" });
  } finally { setSubmitting(false); }
};

  const handleToggleEstado = async (fechaId) => {
    try {
      await api.post(`/api/v1/experiencias/fechas/${fechaId}/toggle`); 
      fetchFechas();
    } catch (error) { console.error(error); }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#6d5e4a] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 text-[#6d5e4a]">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate("/dashboard")} className="mb-8 flex items-center gap-2 font-black text-[10px] uppercase opacity-40 hover:opacity-100 transition-all">
            ← Dashboard
        </button>

        <div className="p-10 rounded-[45px] bg-[#f3f0e9] shadow-[12px_12px_24px_#cfccc6,-12px_-12px_24px_#ffffff] mb-12 border border-white/20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
                <h2 className="text-3xl font-black italic tracking-tighter">Calendario</h2>
                <p className="text-[10px] font-black uppercase opacity-40 tracking-widest mt-1">Configura disponibilidad</p>
            </div>
            <div className="flex bg-[#e5e2db] p-1.5 rounded-2xl shadow-inner">
              {['unico', 'recurrente', 'indefinido'].map((m) => (
                <button key={m} onClick={() => setModo(m)} className={`px-5 py-2.5 rounded-xl text-[9px] font-black transition-all uppercase ${modo === m ? 'bg-[#6d5e4a] text-white shadow-lg' : 'text-[#6d5e4a] opacity-60'}`}>
                  {m === 'unico' ? 'Puntual' : m === 'recurrente' ? 'Bloque' : 'Entrada Libre'}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAgregarFechas} className="space-y-8">
            
            {modo === 'indefinido' && (
              <div className="space-y-6 animate-in zoom-in duration-300">
                <div className="p-8 rounded-[35px] bg-[#f3f0e9] shadow-[inset_6px_6px_12px_#cfccc6,inset_-6px_-6px_12px_#ffffff] border-2 border-dashed border-[#6d5e4a]/10">
                    <p className="text-[11px] font-black text-[#6d5e4a] mb-2 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Modo Ticket Abierto (Acuamania)
                    </p>
                    <div className="grid grid-cols-2 gap-6 mt-4">
                        <div className="flex flex-col gap-2">
                            <label className="text-[9px] font-black uppercase ml-4 opacity-40">Apertura</label>
                            <input type="time" value={aperturaAbierta} onChange={(e) => setAperturaAbierta(e.target.value)} className="p-4 rounded-2xl bg-white/50 border-none font-black text-sm text-[#6d5e4a]" />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-[9px] font-black uppercase ml-4 opacity-40">Cierre</label>
                            <input type="time" value={cierreAbierta} onChange={(e) => setCierreAbierta(e.target.value)} className="p-4 rounded-2xl bg-white/50 border-none font-black text-sm text-[#6d5e4a]" />
                        </div>
                    </div>
                </div>

                {/* SECCIÓN DE BLOQUEO POR TEMPORADA */}
                <div className="p-8 rounded-[35px] bg-[#f8f6f2] border border-[#6d5e4a]/5 shadow-sm">
                   <div className="flex justify-between items-center mb-4">
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-widest text-[#6d5e4a]">Bloqueo por Temporada</p>
                        <p className="text-[9px] font-bold opacity-50 uppercase">Ej: Cierre por invierno o mantenimiento</p>
                      </div>
                      <button type="button" onClick={() => setBloquearRango(!bloquearRango)} className={`w-12 h-6 rounded-full transition-all relative ${bloquearRango ? 'bg-red-400' : 'bg-[#cfccc6]'}`}>
                          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${bloquearRango ? 'left-7' : 'left-1'}`} />
                      </button>
                   </div>
                   
                   {bloquearRango && (
                     <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                        <div className="flex flex-col gap-1">
                          <label className="text-[8px] font-black uppercase ml-2 opacity-40">Desde</label>
                          <input type="date" value={inicioBloqueo} onChange={(e) => setInicioBloqueo(e.target.value)} className="p-3 rounded-xl bg-white border-none text-xs font-black text-red-800" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[8px] font-black uppercase ml-2 opacity-40">Hasta</label>
                          <input type="date" value={finBloqueo} onChange={(e) => setFinBloqueo(e.target.value)} className="p-3 rounded-xl bg-white border-none text-xs font-black text-red-800" />
                        </div>
                     </div>
                   )}
                </div>
              </div>
            )}

            {modo === 'unico' && (
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-black uppercase ml-4 opacity-40 tracking-widest">Fecha y Hora Específica</label>
                <input type="datetime-local" value={nuevaFechaUnica} onChange={(e) => setNuevaFechaUnica(e.target.value)} className="p-5 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6] border-none font-black text-sm text-[#6d5e4a]" />
              </div>
            )}

            {modo === 'recurrente' && (
              <div className="space-y-8 animate-in slide-in-from-top duration-300">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-black uppercase ml-4 opacity-40">Hora Turno</label>
                    <input type="time" value={horaRecurrente} onChange={(e) => setHoraRecurrente(e.target.value)} className="p-5 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6] border-none font-black text-sm text-[#6d5e4a]" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-black uppercase ml-4 opacity-40">Desde</label>
                    <input type="date" value={fechaInicioCiclo} onChange={(e) => setFechaInicioCiclo(e.target.value)} className="p-5 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6] border-none font-black text-sm text-[#6d5e4a]" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-black uppercase ml-4 opacity-40">Hasta</label>
                    <input type="date" value={fechaFinCiclo} onChange={(e) => setFechaFinCiclo(e.target.value)} className="p-5 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6] border-none font-black text-sm text-[#6d5e4a]" />
                  </div>
                </div>

                <div className="flex flex-col gap-5">
                  <label className="text-[10px] font-black uppercase ml-4 tracking-widest opacity-40 text-center">Días de la semana:</label>
                  <div className="flex justify-center gap-4 flex-wrap">
                    {['D', 'L', 'M', 'X', 'J', 'V', 'S'].map((dia, index) => (
                      <button key={index} type="button" onClick={() => handleToggleDia(index)} className={`w-12 h-12 rounded-2xl font-black text-[12px] transition-all flex items-center justify-center ${diasSemana.includes(index) ? 'bg-[#6d5e4a] text-white shadow-lg scale-110' : 'bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6] opacity-40 hover:opacity-100'}`}>{dia}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            <div className="p-8 rounded-[35px] bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff]">
              <div className="flex justify-between items-center mb-6">
                <label className="text-[10px] font-black uppercase ml-4 tracking-widest opacity-40">Cupo Máximo</label>
                <button type="button" onClick={() => setCupoIlimitado(!cupoIlimitado)} className={`w-14 h-7 rounded-full transition-all relative shadow-inner ${cupoIlimitado ? 'bg-emerald-500' : 'bg-[#cfccc6]'}`}>
                    <div className={`absolute top-1.5 w-4 h-4 bg-white rounded-full transition-all shadow-md ${cupoIlimitado ? 'left-8' : 'left-1.5'}`} />
                </button>
              </div>
              {!cupoIlimitado && <input type="number" value={nuevoCupo} onChange={(e) => setNuevoCupo(e.target.value)} className="w-full p-5 rounded-2xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6] border-none outline-none font-black text-lg text-center text-[#6d5e4a]" />}
            </div>

            <button type="submit" disabled={submitting} className="w-full py-6 rounded-[30px] bg-[#6d5e4a] text-white font-black uppercase text-xs tracking-[0.2em] shadow-[10px_10px_20px_#cfccc6] hover:scale-[1.01] transition-all disabled:opacity-30">
              {submitting ? "PROCESANDO..." : "ACTUALIZAR CALENDARIO"}
            </button>
          </form>
        </div>

        {/* LISTADO DE TURNOS ACTUALES */}
        <div className="w-full rounded-[45px] bg-[#f3f0e9] shadow-[inset_8px_8px_16px_#cfccc6,inset_-8px_-8px_16px_#ffffff] p-10">
          <h3 className="text-[11px] font-black uppercase tracking-[0.3em] mb-10 opacity-30 text-center">Turnos Generados</h3>
          <div className="space-y-5 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
            {fechasExistentes.map((f) => {
              const esTicketAbierto = f.horaApertura && f.horaCierre && f.horaApertura !== f.horaCierre;
              const fechaAMostrar = esTicketAbierto ? new Date() : new Date(f.fecha);
              const cupoDisponible = f.capacidad - (f.vendidos || 0);
              let colorCupo = cupoDisponible === 0 ? "text-red-500" : (cupoDisponible < 10 ? "text-orange-500" : "text-emerald-600");

              return (
                <div key={f.id} className="flex items-center justify-between p-6 rounded-[35px] bg-[#f3f0e9] shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] border border-white/40">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-[22px] bg-[#6d5e4a] text-white flex flex-col items-center justify-center shadow-lg">
                     <span className="text-[9px] font-black uppercase tracking-tighter">
                      {format(fechaAMostrar, "MMM", {locale: es})}
                    </span>
                    <span className="text-2xl font-black">
                      {format(fechaAMostrar, "dd")}
                    </span>
                    </div>

                    <div>
                      <p className="text-sm font-black text-[#4a3f31] uppercase tracking-tighter">
                        {esTicketAbierto ? "🎫 TICKET ABIERTO" : "🕒 TURNO PUNTUAL"}
                      </p>
                      <div className="text-[10px] font-bold opacity-60 uppercase mt-0.5">
                        <span>
                          Hora de Apertura: <span className="font-black text-[#4a3f31]">
                            {f.horaApertura ? f.horaApertura.substring(0,5) : format(new Date(f.fecha), "HH:mm")} HS
                          </span> 
                          {esTicketAbierto && ` a ${f.horaCierre?.substring(0,5)} HS`}
                          {" — "} Disponibles: {
                            f.capacidad >= 999999 ? <span className="font-black text-emerald-600">ILIMITADOS</span> : <span className={`font-black ${colorCupo}`}>{cupoDisponible}</span>
                          }
                        </span>
                      </div>
                    </div>
                  </div>

                  <button onClick={() => handleToggleEstado(f.id)} className={`px-6 py-2.5 rounded-2xl text-[10px] font-black shadow-md transition-all active:scale-90 ${f.activo ? 'bg-white text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                    {f.activo ? "PAUSAR" : "ACTIVAR"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <style>{`.custom-scrollbar::-webkit-scrollbar { width: 4px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cfccc6; border-radius: 10px; }`}</style>
    </div>
  );
};

export default ExperienciaCalendario;