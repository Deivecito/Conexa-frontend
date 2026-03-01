import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ImageCropper from './ImageCropper';

const ConfiguracionEstablecimiento = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [tempImage, setTempImage] = useState(null); 
  const [showCropper, setShowCropper] = useState(false);
  const [establecimientoId, setEstablecimientoId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
    categoria: '',
    logoBase64: ''
  });

  useEffect(() => {
    const loadDatos = async () => {
      try {
        const response = await api.get('/dashboard/me');
        const { establecimiento, telefono } = response.data;

        if (establecimiento) {
          setEstablecimientoId(establecimiento.id); 
          setFormData({
            nombre: establecimiento.nombre || '',
            direccion: establecimiento.direccion || '',
            telefono: telefono || establecimiento.telefono || '', 
            categoria: establecimiento.categoria || '',
            logoBase64: establecimiento.logoBase64 || ''
          });
        }
      } catch (error) {
        console.error("Error cargando datos", error);
      }
    };
    loadDatos();
  }, []);

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.onload = () => {
        setTempImage(reader.result);
        setShowCropper(true);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const onCropDone = (base64Cropped) => {
    const cleanBase64 = base64Cropped.replace(/^data:image\/\w+;base64,/, "");
    setFormData({ ...formData, logoBase64: cleanBase64 });
    setShowCropper(false);
    setTempImage(null);
  };

  const onCropCancel = () => {
    setShowCropper(false);
    setTempImage(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const datosParaEnviar = {
        nombre: formData.nombre,
        direccion: formData.direccion,
        categoria: formData.categoria,
        telefono: formData.telefono, 
        logoBase64: formData.logoBase64
      };

      await api.put(`/api/v1/establecimientos/${establecimientoId}`, datosParaEnviar);
      navigate('/dashboard');
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Hubo un error al guardar los cambios.");
    } finally {
      setLoading(false);
    }
  };

  // 🚩 TODO EL JSX DEBE ESTAR DENTRO DE ESTE RETURN
  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 text-[#6d5e4a]">
      
      {/* MODAL DEL RECORTE */}
      {showCropper && (
        <ImageCropper 
          image={tempImage} 
          onCropComplete={onCropDone} 
          onCancel={onCropCancel} 
        />
      )}

      <div className="max-w-3xl mx-auto">
        <button 
          onClick={() => navigate('/dashboard')}
          className="mb-8 flex items-center gap-2 font-bold opacity-60 hover:opacity-100 transition-opacity"
        >
          ← Volver al Dashboard
        </button>

        <div className="rounded-[40px] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] p-8 md:p-12">
          <h2 className="text-3xl font-black mb-8">Configuración del Perfil</h2>

          <form onSubmit={handleSubmit} className="space-y-8">
            
            <div className="flex flex-col items-center gap-4">
              <div className="w-32 h-32 rounded-[40px] bg-[#f3f0e9] shadow-[8px_8px_16px_#cfccc6,-8px_-8px_16px_#ffffff] flex items-center justify-center overflow-hidden border-4 border-white">
                {formData.logoBase64 ? (
                  <img 
                    src={`data:image/jpeg;base64,${formData.logoBase64}`} 
                    className="w-full h-full object-contain p-2" 
                    alt="Logo" 
                  />
                ) : (
                  <span className="text-4xl opacity-20">📷</span>
                )}
              </div>
              
              <label className="cursor-pointer text-sm font-bold bg-[#6d5e4a] text-white px-4 py-2 rounded-full shadow-lg active:scale-95 transition-transform">
                SELECCIONAR LOGO
                <input 
                  type="file" 
                  className="hidden" 
                  onChange={handleFileSelect} 
                  accept="image/*" 
                />
              </label>
              <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold">Recomendado: Cuadrado 1:1</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Nombre del Establecimiento</label>
                <input 
                  name="nombre" value={formData.nombre} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none focus:shadow-[inset_6px_6px_12px_#cfccc6]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Teléfono</label>
                <input 
                  name="telefono" value={formData.telefono} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Dirección Completa</label>
              <input 
                name="direccion" value={formData.direccion} onChange={handleChange}
                className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-[#6d5e4a] text-[#f3f0e9] font-black text-lg shadow-[8px_8px_16px_#cfccc6] hover:scale-[1.02] transition-transform active:scale-95 disabled:opacity-50"
            >
              {loading ? "GUARDANDO..." : "GUARDAR CAMBIOS"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ConfiguracionEstablecimiento;