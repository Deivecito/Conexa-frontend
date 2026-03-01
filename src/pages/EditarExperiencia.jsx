import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import ImageCropper from './ImageCropper';

const EditarExperiencia = () => {
  const { id } = useParams(); // Obtenemos el ID de la URL
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [tempImage, setTempImage] = useState(null);
  const [showCropper, setShowCropper] = useState(false);

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    precio: '',
    categoria: 'Aventura',
    cupoMaximo: '',
    duracionMinutos: '',
    horaApertura: '',
    horaCierre: '',
    ubicacionEspecifica: '',
    imagenBase64: '',
    activo: true
  });

  // 1. CARGAR DATOS ACTUALES
  useEffect(() => {
    const fetchExperiencia = async () => {
      try {
        const response = await api.get(`/experiencias/${id}`);
        const data = response.data;

        setFormData({
          titulo: data.titulo || '',
          descripcion: data.descripcion || '',
          precio: data.precio || '',
          categoria: data.categoria || 'Aventura',
          cupoMaximo: data.cuposMax || '', 
          duracionMinutos: data.duracionMinutos || '',
          horaApertura: data.horaApertura || '',
          horaCierre: data.horaCierre || '',
          ubicacionEspecifica: data.ubicacionEspecifica || '',
          imagenBase64: data.imagenBase64 || '',
          activo: data.activo !== undefined ? data.activo : true
        });
      } catch (error) {
        console.error("Error al cargar:", error);
        alert("No se pudo cargar la experiencia");
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchExperiencia();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const onCropDone = (base64Cropped) => {
    const cleanBase64 = base64Cropped.replace(/^data:image\/\w+;base64,/, "");
    setFormData(prev => ({ ...prev, imagenBase64: cleanBase64 }));
    setShowCropper(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const dataToSend = {
        ...formData,
        precio: parseFloat(formData.precio),
        cupoMaximo: formData.cupoMaximo ? parseInt(formData.cupoMaximo) : null,
        duracionMinutos: formData.duracionMinutos ? parseInt(formData.duracionMinutos) : null
      };
      
      await api.put(`/experiencias/${id}`, dataToSend);
      navigate('/dashboard');
    } catch (error) {
      console.error("Error al actualizar:", error);
      alert("Error al guardar los cambios.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center italic">Cargando datos...</div>;

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 text-[#6d5e4a]">
      {showCropper && (
        <ImageCropper image={tempImage} onCropComplete={onCropDone} onCancel={() => setShowCropper(false)} aspect={16 / 9} />
      )}

      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <button onClick={() => navigate('/dashboard')} className="font-bold opacity-60 hover:opacity-100 flex items-center gap-2">
            ← Volver
          </button>
          
          {/* SWITCH DE ESTADO (ACTIVA/INACTIVA) */}
          <label className="flex items-center cursor-pointer gap-3 bg-white/50 px-4 py-2 rounded-2xl shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-widest">
              {formData.activo ? 'Publicada' : 'Pausada'}
            </span>
            <div className="relative">
              <input type="checkbox" name="activo" checked={formData.activo} onChange={handleChange} className="sr-only" />
              <div className={`w-10 h-5 rounded-full transition-colors ${formData.activo ? 'bg-emerald-500' : 'bg-gray-300'}`}></div>
              <div className={`absolute top-1 left-1 bg-white w-3 h-3 rounded-full transition-transform ${formData.activo ? 'translate-x-5' : ''}`}></div>
            </div>
          </label>
        </div>

        <h2 className="text-4xl font-black mb-8 tracking-tight text-[#4a3f31]">Editar Experiencia</h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* IMAGEN (Mismo diseño que el alta) */}
          <div className="relative w-full h-64 rounded-[40px] bg-[#f3f0e9] shadow-[10px_10px_20px_#cfccc6,-10px_-10px_20px_#ffffff] flex flex-col items-center justify-center overflow-hidden border-4 border-white group">
            {formData.imagenBase64 ? (
              <img src={`data:image/jpeg;base64,${formData.imagenBase64}`} className="w-full h-full object-cover" alt="Preview" />
            ) : (
              <div className="text-center opacity-30 italic">Sin foto seleccionada</div>
            )}
            <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="bg-white text-[#6d5e4a] px-6 py-2 rounded-full font-bold shadow-lg">CAMBIAR IMAGEN</span>
              <input type="file" className="hidden" onChange={(e) => {
                const reader = new FileReader();
                reader.onload = () => { setTempImage(reader.result); setShowCropper(true); };
                reader.readAsDataURL(e.target.files[0]);
              }} accept="image/*" />
            </label>
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase opacity-60 ml-2 tracking-widest">Título</label>
              <input 
                required name="titulo" value={formData.titulo} onChange={handleChange}
                className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase opacity-60 ml-2 tracking-widest">Precio ($)</label>
                <input 
                  required type="number" name="precio" value={formData.precio} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold text-emerald-700"
                />
              </div>
              
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase opacity-60 ml-2 tracking-widest">Ubicación de Encuentro</label>
                <input 
                  name="ubicacionEspecifica" value={formData.ubicacionEspecifica} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none"
                />
              </div>
            </div>

            {/* HORARIOS (Crítico para el Parque Acuático) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase opacity-60 ml-2">Abre</label>
                <input type="time" name="horaApertura" value={formData.horaApertura} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_2px_2px_5px_#cfccc6] rounded-xl p-3 outline-none font-bold" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase opacity-60 ml-2">Cierra</label>
                <input type="time" name="horaCierre" value={formData.horaCierre} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_2px_2px_5px_#cfccc6] rounded-xl p-3 outline-none font-bold" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase opacity-60 ml-2">Cupo</label>
                <input type="number" name="cupoMaximo" value={formData.cupoMaximo} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_2px_2px_5px_#cfccc6] rounded-xl p-3 outline-none" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase opacity-60 ml-2">Duración (min)</label>
                <input type="number" name="duracionMinutos" value={formData.duracionMinutos} onChange={handleChange}
                  className="bg-[#f3f0e9] shadow-[inset_2px_2px_5px_#cfccc6] rounded-xl p-3 outline-none" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase opacity-60 ml-2 tracking-widest">Descripción</label>
              <textarea 
                required name="descripcion" value={formData.descripcion} onChange={handleChange} rows="4"
                className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-3xl p-6 outline-none resize-none"
              />
            </div>
          </div>

          <button 
            type="submit" disabled={saving}
            className="w-full py-6 rounded-3xl bg-[#4a3f31] text-white font-black text-xl shadow-[8px_8px_16px_#cfccc6] hover:bg-[#382f25] transition-all disabled:opacity-50"
          >
            {saving ? "GUARDANDO..." : "GUARDAR CAMBIOS"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditarExperiencia;