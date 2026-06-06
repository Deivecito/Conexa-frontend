import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Swal from 'sweetalert2';
import { Eye, RefreshCw } from 'lucide-react'; 

// Componente actualizado para mostrar la imagen real del Back
const TicketPreview = ({ imageUrl, loadingImage }) => (
  <div className="mt-8 group animate-fade-in">
    <div className="flex items-center gap-2 mb-4 ml-4">
      <Eye size={14} className="opacity-40" />
      <h4 className="text-[10px] font-black uppercase tracking-widest opacity-40">Previsualización del Ticket Digital</h4>
    </div>
    
    <div className="relative overflow-hidden bg-[#f3f0e9] rounded-[2.5rem] shadow-[10px_10px_20px_#cfccc6,-10px_-10px_20px_#ffffff] max-w-2xl border border-white/20 min-h-[250px] flex items-center justify-center">
      
      {loadingImage ? (
        <div className="flex flex-col items-center gap-3 opacity-40">
          <RefreshCw className="animate-spin" size={24} />
          <span className="text-[9px] font-black uppercase tracking-widest">Generando Ticket...</span>
        </div>
      ) : imageUrl ? (
        <img 
          src={imageUrl} 
          alt="Vista previa" 
          className="w-full h-auto object-contain animate-fade-in"
        />
      ) : (
        <div className="opacity-20 text-[10px] font-black uppercase">Esperando datos del local...</div>
      )}

      {/* Badge flotante */}
      <div className="absolute top-4 right-8 z-10 bg-[#e66a26] text-white text-[7px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg rotate-3">
        Muestra de Cliente
      </div>
    </div>
  </div>
);

const Configuracion = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // --- NUEVOS ESTADOS PARA EL TICKET ---
  const [establecimientoId, setEstablecimientoId] = useState(null);
  const [ticketUrl, setTicketUrl] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(true);

  const [formData, setFormData] = useState({
    instagramUrl: '',
    facebook: '',
    emailMercadoPago: '',
    rut: '',
    politicaCancelacion: '',
    mpVinculado: false
  });

  const swalConfig = {
    background: '#f3f0e9',
    color: '#6d5e4a',
    confirmButtonColor: '#6d5e4a',
    borderRadius: '25px',
  };

  // Función para llamar a tu nuevo endpoint de Java
  const fetchTicketPreview = async (id) => {
    setLoadingPreview(true);
    try {
      const response = await api.get(`/api/qr/${id}/ticket-preview`);
      console.log("Respuesta del endpoint:", response.data);
      if (response.data && response.data.preview) {
        setTicketUrl(response.data.preview);
      }
    } catch (error) {
      console.error("Error obteniendo ticket preview:", error);
    } finally {
      setLoadingPreview(false);
    }
  };

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await api.get('/dashboard/me');
        const { establecimiento } = response.data;
        if (establecimiento) {
          setEstablecimientoId(establecimiento.id);
          setFormData({
            instagramUrl: establecimiento.instagramUrl || '',
            facebook: establecimiento.facebook || '',
            emailMercadoPago: establecimiento.emailMercadoPago || '',
            rut: establecimiento.rut || '',
            politicaCancelacion: establecimiento.politicaCancelacion || '',
            mpVinculado: establecimiento.mpVinculado || false
          });
          
          // Lanzamos la carga de la imagen
          fetchTicketPreview(establecimiento.id);
        }
      } catch (error) {
        console.error("Error al cargar configuración", error);
      }
    };
    loadConfig();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleVerificarEmail = async () => {
    if (!formData.emailMercadoPago) {
      Swal.fire({ ...swalConfig, icon: 'warning', title: 'Atención', text: 'Ingresa un email de Mercado Pago primero.' });
      return;
    }
    try {
      setLoading(true);
      await api.post(`/verificacion/${establecimientoId}/enviar-verificacion`);
      setLoading(false);
      const { value: codigo } = await Swal.fire({
        title: 'Verifica tu cuenta',
        text: `Ingresa el código enviado a ${formData.emailMercadoPago}`,
        input: 'text',
        inputPlaceholder: '000000',
        showCancelButton: true,
        confirmButtonText: 'Validar Código',
        ...swalConfig,
        inputAttributes: { maxlength: 6 },
        preConfirm: (value) => {
          if (!value || value.length < 6) Swal.showValidationMessage('El código debe tener 6 dígitos');
          return value;
        }
      });
      if (codigo) {
        setLoading(true);
        await api.post(`/verificacion/${establecimientoId}/validar-codigo`, { codigo, emailMercadoPago: formData.emailMercadoPago });
        setFormData(prev => ({ ...prev, mpVinculado: true }));
        Swal.fire({ ...swalConfig, icon: 'success', title: '¡Verificado!', text: 'Cuenta vinculada con éxito.' });
      }
    } catch (error) {
      Swal.fire({ ...swalConfig, icon: 'error', title: 'Error', text: error.response?.data || 'Código incorrecto.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put(`/api/v1/establecimientos/${establecimientoId}`, formData); 
      Swal.fire({ ...swalConfig, icon: 'success', title: '¡Guardado!', timer: 1500, showConfirmButton: false });
      navigate('/dashboard');
    } catch (error) {
      Swal.fire({ ...swalConfig, icon: 'error', title: 'Error', text: 'No se pudo guardar.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 text-[#6d5e4a]">
      <div className="max-w-4xl mx-auto pb-20">
        <button onClick={() => navigate('/dashboard')} className="mb-8 flex items-center gap-2 font-black text-xs opacity-40 hover:opacity-100 transition-all uppercase tracking-widest">
          ← Volver al Dashboard
        </button>

        <h2 className="text-4xl font-black mb-10 tracking-tighter italic">Configuración Operativa</h2>

        <form onSubmit={handleSubmit} className="space-y-10">
          
          {/* SECCIÓN IDENTIDAD */}
          <div className="space-y-6">
            <div className="rounded-[45px] bg-white/30 shadow-[10px_10px_20px_#cfccc6] p-8 border-2 border-dashed border-[#6d5e4a]/10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-lg font-black tracking-tight">Identidad Visual</h3>
                <p className="text-[10px] font-bold opacity-50 uppercase tracking-widest mt-1">Logo y fotos del establecimiento</p>
              </div>
              <button type="button" onClick={() => navigate('/configuracion-establecimiento')} className="px-6 py-3 rounded-2xl bg-[#6d5e4a] text-white font-black text-[10px] uppercase tracking-widest shadow-lg hover:scale-105 transition-all">
                Editar Perfil Público
              </button>
            </div>
            
            {/* TICKET REAL DESDE EL BACKEND */}
            <TicketPreview imageUrl={ticketUrl} loadingImage={loadingPreview} />
          </div>

          {/* COMUNICACIÓN */}
          <div className="rounded-[45px] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] p-8 md:p-10 border border-white/40 space-y-8">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] opacity-80">📱 Comunicación</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Instagram</label>
                <input name="instagramUrl" value={formData.instagramUrl} onChange={handleChange} placeholder="@usuario" className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold placeholder:opacity-20" />
              </div>
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Facebook</label>
                <input name="facebook" value={formData.facebook} onChange={handleChange} placeholder="facebook.com/pagina" className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold placeholder:opacity-20" />
              </div>
            </div>
          </div>

          {/* COBROS */}
          <div className="rounded-[45px] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] p-8 md:p-10 border border-white/40 space-y-8">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] opacity-80">💰 Cobros</h3>
            <div className="flex flex-col md:flex-row gap-6 items-end">
              <div className="flex-1 flex flex-col gap-3 w-full">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Email de Mercado Pago</label>
                <div className="relative">
                  <input 
                    name="emailMercadoPago" value={formData.emailMercadoPago} onChange={handleChange}
                    disabled={formData.mpVinculado}
                    className={`w-full bg-white/50 rounded-2xl p-4 pr-24 outline-none font-black ${formData.mpVinculado ? 'text-emerald-600' : 'text-blue-600'}`}
                  />
                  {!formData.mpVinculado && (
                    <button type="button" onClick={handleVerificarEmail} className="absolute right-2 top-2 bottom-2 px-3 bg-[#6d5e4a] text-white rounded-xl text-[9px] font-black uppercase active:scale-95 transition-all">Verificar</button>
                  )}
                </div>
              </div>
              <div className={`px-6 py-4 rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-inner whitespace-nowrap ${formData.mpVinculado ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                {formData.mpVinculado ? '✓ Verificado' : '⚠ Pendiente'}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Identificación Fiscal (RUT/CUIT)</label>
              <input name="rut" value={formData.rut} onChange={handleChange} placeholder="21XXXXXXXX00XX" className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none w-full font-bold placeholder:opacity-20" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-6 rounded-[35px] bg-[#6d5e4a] text-white font-black text-xs uppercase tracking-[0.3em] shadow-xl hover:shadow-[#cfccc6] active:scale-[0.98] transition-all disabled:opacity-50">
            {loading ? "Sincronizando..." : "Guardar Preferencias Operativas"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Configuracion;