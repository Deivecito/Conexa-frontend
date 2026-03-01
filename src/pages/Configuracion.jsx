import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Configuracion = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    instagram: '',
    whatsappSoporte: '',
    cbuAlias: '',
    cuit: '',
    horarioApertura: '09:00',
    horarioCierre: '20:00',
    diasAtencion: 'Lunes a Sábados'
  });

  // Cargar datos actuales (puedes extender tu endpoint /dashboard/me para traer estos campos)
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await api.get('/dashboard/me');
        const { establecimiento } = response.data;
        if (establecimiento) {
          setFormData(prev => ({
            ...prev,
            instagram: establecimiento.instagram || '',
            whatsappSoporte: establecimiento.whatsappSoporte || '',
            cbuAlias: establecimiento.cbuAlias || '',
            cuit: establecimiento.cuit || '',
          }));
        }
      } catch (error) {
        console.error("Error al cargar configuración", error);
      }
    };
    loadConfig();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Aquí enviarías los datos a un nuevo endpoint o al mismo de actualización
      await api.put(`/api/v1/establecimientos/config-operativa`, formData);
      alert("Configuración actualizada correctamente");
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      alert("Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 text-[#6d5e4a]">
      <div className="max-w-4xl mx-auto">
        
        {/* BOTÓN VOLVER */}
        <button 
          onClick={() => navigate('/dashboard')}
          className="mb-8 flex items-center gap-2 font-bold opacity-60 hover:opacity-100 transition-opacity"
        >
          ← Volver al Dashboard
        </button>

        <h2 className="text-4xl font-black mb-10 tracking-tight">Configuración Operativa</h2>

        <form onSubmit={handleSubmit} className="space-y-10">
          
          {/* SECCIÓN 0: ACCESO AL PERFIL VISUAL */}
          <div className="rounded-[45px] bg-white/40 shadow-[10px_10px_20px_#cfccc6] p-8 md:p-10 border-2 border-dashed border-[#6d5e4a]/20 mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-lg font-black text-[#6d5e4a]">Información del Establecimiento</h3>
              <p className="text-xs font-bold opacity-60 uppercase tracking-wider mt-1">Logo, Dirección y Teléfono de contacto</p>
            </div>
            <button 
              type="button"
              onClick={() => navigate('/configuracion-establecimiento')}
              className="px-8 py-4 rounded-2xl bg-white text-[#6d5e4a] font-black text-sm shadow-[5px_5px_10px_#cfccc6] hover:shadow-[inset_2px_2px_5px_#cfccc6] transition-all flex items-center gap-2"
            >
              <span>✏️</span> EDITAR PERFIL VISUAL
            </button>
          </div>

          {/* SECCIÓN 1: REDES Y CONTACTO */}
          <div className="rounded-[45px] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] p-8 md:p-10 border border-white/40">
            <h3 className="text-lg font-black mb-6 flex items-center gap-3">
              <span className="p-2 bg-white rounded-xl shadow-sm">📱</span> 
              Redes y Soporte
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 ml-2">Usuario de Instagram</label>
                <input 
                  name="instagram" value={formData.instagram} onChange={handleChange}
                  placeholder="@acuamania_oficial"
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none focus:shadow-[inset_6px_6px_12px_#cfccc6] transition-all"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 ml-2">WhatsApp de Atención</label>
                <input 
                  name="whatsappSoporte" value={formData.whatsappSoporte} onChange={handleChange}
                  placeholder="+598 000 000"
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none focus:shadow-[inset_6px_6px_12px_#cfccc6] transition-all"
                />
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: HORARIOS (Diseño Circular) */}
          <div className="rounded-[45px] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] p-8 md:p-10 border border-white/40">
            <h3 className="text-lg font-black mb-6 flex items-center gap-3">
              <span className="p-2 bg-white rounded-xl shadow-sm">🕒</span> 
              Horarios de Atención
            </h3>
            <div className="flex flex-col md:flex-row items-center gap-8">
               <div className="flex-1 w-full">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-50 ml-2 block mb-2">Días de Atención</label>
                  <select 
                    name="diasAtencion" value={formData.diasAtencion} onChange={handleChange}
                    className="w-full bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold"
                  >
                    <option>Lunes a Viernes</option>
                    <option>Lunes a Sábados</option>
                    <option>Todos los días</option>
                  </select>
               </div>
               <div className="flex items-center gap-4 bg-white/30 p-4 rounded-3xl shadow-inner">
                  <input type="time" name="horarioApertura" value={formData.horarioApertura} onChange={handleChange} className="bg-transparent font-black text-xl outline-none" />
                  <span className="opacity-30 font-bold">A</span>
                  <input type="time" name="horarioCierre" value={formData.horarioCierre} onChange={handleChange} className="bg-transparent font-black text-xl outline-none" />
               </div>
            </div>
          </div>

          {/* SECCIÓN 3: DATOS DE COBRO */}
          <div className="rounded-[45px] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] p-8 md:p-10 border border-white/40">
            <h3 className="text-lg font-black mb-6 flex items-center gap-3">
              <span className="p-2 bg-white rounded-xl shadow-sm">💳</span> 
              Información de Cobros
            </h3>
            <div className="space-y-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 ml-2">CBU o Alias Bancario</label>
                <input 
                  name="cbuAlias" value={formData.cbuAlias} onChange={handleChange}
                  placeholder="ACUAMANIA.SALTO.BROU"
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none w-full"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 ml-2">CUIT / RUT (Fiscal)</label>
                <input 
                  name="cuit" value={formData.cuit} onChange={handleChange}
                  placeholder="21XXXXXXXX00XX"
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none w-full"
                />
              </div>
            </div>
          </div>

          {/* BOTÓN GUARDAR */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-6 rounded-3xl bg-[#6d5e4a] text-[#f3f0e9] font-black text-xl shadow-[10px_10px_20px_#cfccc6] hover:scale-[1.01] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? "ACTUALIZANDO..." : "GUARDAR PREFERENCIAS"}
          </button>

        </form>
      </div>
    </div>
  );
};

export default Configuracion;