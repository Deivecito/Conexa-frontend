import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ImageCropper from './ImageCropper';
import Swal from 'sweetalert2'; // Importamos SweetAlert2
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { OpenStreetMapProvider, GeoSearchControl } from 'leaflet-geosearch';
import 'leaflet-geosearch/dist/geosearch.css';

// --- CONFIGURACIÓN DE ICONOS DE LEAFLET ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- COMPONENTES AUXILIARES DEL MAPA ---
const SearchField = ({ setFormData }) => {
  const map = useMap();
  useEffect(() => {
    const provider = new OpenStreetMapProvider({
      params: { 'accept-language': 'es', countrycodes: 'uy' },
    });
    const originalSearch = provider.search.bind(provider);
    provider.search = async ({ query }) => {
      const enhancedQuery = query.toLowerCase().includes('uruguay') ? query : `${query}, Uruguay`;
      return originalSearch({ query: enhancedQuery });
    };
    const searchControl = new GeoSearchControl({
      provider, style: 'bar', position: 'topright', autoClose: true, keepResult: true,
    });
    map.addControl(searchControl);
    map.on('geosearch/showlocation', (result) => {
      setFormData(prev => ({ ...prev, latitud: result.location.y, longitud: result.location.x }));
    });
    return () => map.removeControl(searchControl);
  }, [map, setFormData]);
  return null;
};

const ChangeView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center[0] && center[1]) {
      setTimeout(() => map.invalidateSize(), 100);
      map.flyTo(center, 15);
    }
  }, [center, map]);
  return null;
};

const LocationPicker = ({ formData, setFormData, isMapLocked }) => {
  useMapEvents({
    click(e) {
      if (!isMapLocked) {
        setFormData(prev => ({ ...prev, latitud: e.latlng.lat, longitud: e.latlng.lng }));
      }
    },
  });
  return formData.latitud ? <Marker position={[formData.latitud, formData.longitud]} /> : null;
};

// --- COMPONENTE PRINCIPAL ---
const NuevaExperiencia = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [tempImage, setTempImage] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [isMapLocked, setIsMapLocked] = useState(false);

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    precio: '',
    categoria: 'Aventura',
    duracionMinutos: '',
    ubicacionEspecifica: '',
    latitud: -31.3833,
    longitud: -57.9667,
    imagenBase64: '',
    activo: false // Por defecto inicia desactivada hasta tener fechas
  });

  const swalConfig = {
    background: '#f3f0e9',
    color: '#6d5e4a',
    confirmButtonColor: '#6d5e4a',
    borderRadius: '30px',
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.onload = () => { setTempImage(reader.result); setShowCropper(true); };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const dataToSend = {
        ...formData,
        precio: parseFloat(formData.precio),
        duracionMinutos: formData.duracionMinutos ? parseInt(formData.duracionMinutos) : null,
        latitud: parseFloat(formData.latitud),
        longitud: parseFloat(formData.longitud),
      };
      
      const response = await api.post('/experiencias', dataToSend);
      
      Swal.fire({
        ...swalConfig,
        icon: 'success',
        title: '¡Experiencia creada!',
        text: 'Ahora vamos a configurar los horarios en el calendario.',
        confirmButtonText: 'DEFINIR HORARIOS',
      }).then(() => {
        // Redirigimos a la ruta corregida: /experiencia/calendario/
        navigate(`/experiencia/calendario/${response.data.id}`);
      });

    } catch (error) {
      Swal.fire({
        ...swalConfig,
        icon: 'error',
        title: 'Error',
        text: 'No pudimos crear la experiencia. Revisa los datos e intenta de nuevo.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 text-[#6d5e4a]">
      {showCropper && (
        <ImageCropper image={tempImage} onCropComplete={(base) => {
          setFormData(prev => ({ ...prev, imagenBase64: base.replace(/^data:image\/\w+;base64,/, "") }));
          setShowCropper(false);
          Swal.fire({ ...swalConfig, toast: true, position: 'top-end', icon: 'success', title: 'Foto lista', showConfirmButton: false, timer: 1500 });
        }} onCancel={() => setShowCropper(false)} aspect={16 / 9} />
      )}

      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate('/dashboard')} className="mb-8 font-black text-[10px] uppercase opacity-40 hover:opacity-100 transition-all flex items-center gap-2">← Cancelar y volver</button>

        <h2 className="text-4xl font-black mb-1 italic tracking-tighter text-[#4a3f31]">Nueva Experiencia</h2>
        <p className="text-[10px] uppercase font-black opacity-40 mb-10 tracking-[0.2em]">Paso 1: Información general y ubicación</p>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* IMAGEN NEUMÓRFICA */}
          <div className="relative w-full h-72 rounded-[45px] bg-[#f3f0e9] shadow-[12px_12px_24px_#cfccc6,-12px_-12px_24px_#ffffff] flex flex-col items-center justify-center overflow-hidden border-4 border-white group transition-all">
            {formData.imagenBase64 ? (
              <img src={`data:image/jpeg;base64,${formData.imagenBase64}`} className="w-full h-full object-cover" alt="Preview" />
            ) : (
              <div className="text-center flex flex-col items-center gap-2">
                <span className="text-5xl opacity-20">🏔️</span>
                <span className="text-[10px] font-black opacity-30 uppercase tracking-widest">Sube una foto de portada</span>
              </div>
            )}
            <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-[#6d5e4a]/60 opacity-0 group-hover:opacity-100 transition-all">
              <span className="bg-white text-[#6d5e4a] px-8 py-3 rounded-full font-black text-xs shadow-xl tracking-widest uppercase">CARGAR FOTO</span>
              <input type="file" className="hidden" onChange={handleFileSelect} accept="image/*" />
            </label>
          </div>

          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Título de la actividad</label>
              <input required name="titulo" value={formData.titulo} onChange={handleChange} placeholder="Ej: Tour Gastronómico por el Puerto" className="bg-[#f3f0e9] shadow-[inset_5px_5px_10px_#cfccc6,inset_-5px_-5px_10px_#ffffff] rounded-2xl p-5 outline-none font-bold text-sm focus:shadow-[inset_7px_7px_14px_#cfccc6]" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Precio sugerido ($)</label>
                <input required type="number" name="precio" value={formData.precio} onChange={handleChange} className="bg-[#f3f0e9] shadow-[inset_5px_5px_10px_#cfccc6,inset_-5px_-5px_10px_#ffffff] rounded-2xl p-5 outline-none font-black text-sm text-emerald-700" />
              </div>
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Duración (minutos)</label>
                <input type="number" name="duracionMinutos" value={formData.duracionMinutos} onChange={handleChange} placeholder="Ej: 120" className="bg-[#f3f0e9] shadow-[inset_5px_5px_10px_#cfccc6,inset_-5px_-5px_10px_#ffffff] rounded-2xl p-5 outline-none font-bold text-sm" />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Referencias de llegada</label>
              <input name="ubicacionEspecifica" value={formData.ubicacionEspecifica} onChange={handleChange} placeholder="Ej: Frente al obelisco, puerta de madera." className="bg-[#f3f0e9] shadow-[inset_5px_5px_10px_#cfccc6,inset_-5px_-5px_10px_#ffffff] rounded-2xl p-5 outline-none font-medium text-sm" />
            </div>

            {/* SECCIÓN DEL MAPA MEJORADA */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between ml-4">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-40">Punto de encuentro 📍</label>
                <button 
                  type="button" onClick={() => setIsMapLocked(!isMapLocked)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-[9px] font-black transition-all shadow-md ${isMapLocked ? 'bg-[#6d5e4a] text-white' : 'bg-emerald-500 text-white animate-pulse'}`}
                >
                  {isMapLocked ? '🔒 DESBLOQUEAR MARCADOR' : '🔓 BLOQUEAR MARCADOR'}
                </button>
              </div>

              <div className={`relative h-80 w-full rounded-[45px] overflow-hidden shadow-xl border-4 transition-all duration-500 ${isMapLocked ? 'border-white' : 'border-emerald-400'}`}>
                {isMapLocked && (
                  <div className="absolute inset-0 z-[1000] cursor-not-allowed" 
                       onClick={() => Swal.fire({ ...swalConfig, icon: 'info', text: 'Desbloquea el mapa arriba para mover el marcador.', timer: 2000, showConfirmButton: false })} />
                )}
                <MapContainer center={[formData.latitud, formData.longitud]} zoom={14} zoomControl={false} dragging={!isMapLocked} scrollWheelZoom={!isMapLocked} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <ChangeView center={[formData.latitud, formData.longitud]} />
                  {!isMapLocked && <SearchField setFormData={setFormData} />}
                  <LocationPicker formData={formData} setFormData={setFormData} isMapLocked={isMapLocked} />
                </MapContainer>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-4">Descripción detallada</label>
              <textarea required name="descripcion" value={formData.descripcion} onChange={handleChange} rows="5" placeholder="¿De qué trata la experiencia?" className="bg-[#f3f0e9] shadow-[inset_5px_5px_10px_#cfccc6,inset_-5px_-5px_10px_#ffffff] rounded-[35px] p-8 outline-none resize-none font-medium text-sm leading-relaxed" />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading || !formData.imagenBase64} 
            className="w-full py-6 mt-6 rounded-[30px] bg-[#6d5e4a] text-white font-black text-xs tracking-[0.2em] shadow-[10px_10px_20px_#cfccc6] hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-30 uppercase"
          >
            {loading ? "PROCESANDO..." : "PASO SIGUIENTE: DEFINIR HORARIOS →"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NuevaExperiencia;