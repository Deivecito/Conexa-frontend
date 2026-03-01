import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ImageCropper from './ImageCropper';

const NuevaExperiencia = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [tempImage, setTempImage] = useState(null);
  const [showCropper, setShowCropper] = useState(false);

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    precio: '',
    categoria: 'Aventura',
    cupoMaximo: '',
    duracionMinutos: '',
    ubicacionEspecifica: '', // Agregado para el DTO nuevo
    imagenBase64: '',
    activo: true
  });

  // Función unificada para manejar todos los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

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
    setFormData(prev => ({ ...prev, imagenBase64: cleanBase64 }));
    setShowCropper(false);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  try {
    const dataToSend = {
      ...formData,
      precio: parseFloat(formData.precio),
      cuposMax: formData.cuposMax ? parseInt(formData.cuposMax) : null,
      duracionMinutos: formData.duracionMinutos ? parseInt(formData.duracionMinutos) : null
    };
      
      await api.post('/experiencias', dataToSend);
      navigate('/dashboard');
    } catch (error) {
      console.error("Error al crear:", error);
      alert("Error al crear la experiencia. Revisa la consola.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 text-[#6d5e4a]">
      {showCropper && (
        <ImageCropper 
          image={tempImage} 
          onCropComplete={onCropDone} 
          onCancel={() => setShowCropper(false)} 
          aspect={16 / 9}
        />
      )}

      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate('/dashboard')} className="mb-8 font-bold opacity-60 hover:opacity-100 transition-opacity flex items-center gap-2">
          <span>←</span> Cancelar y volver
        </button>

        <h2 className="text-4xl font-black mb-8 tracking-tight text-[#4a3f31]">Nueva Experiencia</h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* CARGA DE IMAGEN */}
          <div className="relative w-full h-64 rounded-[40px] bg-[#f3f0e9] shadow-[10px_10px_20px_#cfccc6,-10px_-10px_20px_#ffffff] flex flex-col items-center justify-center overflow-hidden border-4 border-white group">
            {formData.imagenBase64 ? (
              <img src={`data:image/jpeg;base64,${formData.imagenBase64}`} className="w-full h-full object-cover" alt="Preview" />
            ) : (
              <div className="text-center opacity-30 italic px-10">
                <span className="text-5xl block mb-2">🏔️</span>
                Sube una foto panorámica impactante
              </div>
            )}
            <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="bg-white text-[#6d5e4a] px-6 py-2 rounded-full font-bold shadow-lg">CAMBIAR FOTO</span>
              <input type="file" className="hidden" onChange={handleFileSelect} accept="image/*" />
            </label>
          </div>

          <div className="flex flex-col gap-6">
            {/* TÍTULO */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Título del servicio</label>
              <input 
                required name="titulo" value={formData.titulo} onChange={handleChange}
                placeholder="Ej: Cabalgata entre viñedos"
                className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none border border-transparent focus:border-[#6d5e4a]/20"
              />
            </div>

            {/* PRECIO Y CATEGORÍA */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Precio ($)</label>
                <input 
                  required type="number" name="precio" value={formData.precio} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Categoría</label>
                <select 
                  name="categoria" value={formData.categoria} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold appearance-none cursor-pointer"
                >
                  <option>Aventura</option>
                  <option>Relax</option>
                  <option>Gastronomía</option>
                  <option>Hospedaje</option>
                </select>
              </div>
            </div>

            {/* CUPO Y DURACIÓN */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Cupo Máximo</label>
                <input
                  type="number" name="cuposMax" value={formData.cuposMax} onChange={handleChange}
                  placeholder="Ej: 10"
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Duración (min)</label>
                <input
                  type="number" name="duracionMinutos" value={formData.duracionMinutos} onChange={handleChange}
                  placeholder="Ej: 120"
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none"
                />
              </div>
            </div>

            {/* UBICACIÓN */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Ubicación</label>
              <input 
                name="ubicacionEspecifica" value={formData.ubicacionEspecifica} onChange={handleChange}
                placeholder="Ej: Recepción del hotel o coordenadas GPS"
                className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none"
              />
            </div>

            {/* DESCRIPCIÓN */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest opacity-60 ml-2">Descripción</label>
              <textarea 
                required name="descripcion" value={formData.descripcion} onChange={handleChange}
                rows="3"
                className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none resize-none"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading || !formData.imagenBase64}
            className="w-full py-6 rounded-3xl bg-[#6d5e4a] text-[#f3f0e9] font-black text-xl shadow-[8px_8px_16px_#cfccc6] hover:scale-[1.01] active:scale-[0.98] transition-all disabled:opacity-40 disabled:hover:scale-100"
          >
            {loading ? "PROCESANDO..." : "PUBLICAR EXPERIENCIA"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NuevaExperiencia;