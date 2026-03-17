import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import ImageCropper from './ImageCropper';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import Swal from 'sweetalert2';
import 'leaflet/dist/leaflet.css';
import { OpenStreetMapProvider, GeoSearchControl } from 'leaflet-geosearch';
import 'leaflet-geosearch/dist/geosearch.css';

// --- CONFIGURACIÓN DE ICONOS DE MAPA ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- COMPONENTES AUXILIARES DEL MAPA ---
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
const EditarExperiencia = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tempImage, setTempImage] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [isMapLocked, setIsMapLocked] = useState(true);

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
    activo: false
  });

  const swalConfig = {
    background: '#f3f0e9',
    color: '#6d5e4a',
    confirmButtonColor: '#6d5e4a',
    borderRadius: '20px',
  };

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        // Solo traemos los datos de la experiencia. 
        // No bloqueamos la entrada si no hay fechas.
        const res = await api.get(`/experiencias/${id}`);
        const data = res.data;

        setFormData({
          titulo: data.titulo || '',
          descripcion: data.descripcion || '',
          precio: data.precio || '',
          categoria: data.categoria || 'Aventura',
          duracionMinutos: data.duracionMinutos || '',
          ubicacionEspecifica: data.ubicacionEspecifica || '',
          latitud: data.latitud || -31.3833,
          longitud: data.longitud || -57.9667,
          imagenBase64: data.imagenBase64 || '',
          activo: data.activo || false
        });

      } catch (error) {
        console.error("Error cargando datos:", error);
        if (error.response?.status === 404) navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDatos();
  }, [id, navigate]);

  const handleToggleActivo = async () => {
    try {
      // El backend es quien valida si hay fechas antes de poner activo=true
      const response = await api.patch(`/experiencias/${id}/status`);
      const nuevoEstado = response.data; 
      
      setFormData(prev => ({ ...prev, activo: nuevoEstado }));

      Swal.fire({
        ...swalConfig,
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: nuevoEstado ? 'Experiencia publicada' : 'Experiencia pausada',
        showConfirmButton: false,
        timer: 1500
      });
    } catch (error) {
      // Si el backend lanza el IllegalStateException, llega aquí como un error 400
      const errorMsg = error.response?.data || "No se puede activar sin horarios.";
      Swal.fire({
        ...swalConfig,
        icon: 'warning',
        title: '¡Atención!',
        text: errorMsg,
        confirmButtonText: 'IR AL CALENDARIO'
      }).then((result) => {
        if (result.isConfirmed) navigate(`/experiencia/calendario/${id}`);
      });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setSaving(true);
  try {
    const finalData = {
      ...formData, 
      precio: parseFloat(formData.precio),
      duracionMinutos: formData.duracionMinutos ? parseInt(formData.duracionMinutos) : null,
      latitud: parseFloat(formData.latitud),
      longitud: parseFloat(formData.longitud)
    };
      
      await api.put(`/experiencias/${id}`, finalData);
      
      Swal.fire({
        ...swalConfig,
        icon: 'success',
        title: '¡Guardado!',
        text: 'Los cambios se aplicaron correctamente.',
        timer: 2000
      }).then(() => navigate('/dashboard'));
    } catch (error) {
      Swal.fire({ ...swalConfig, icon: 'error', title: 'Error', text: 'No se pudieron guardar los cambios.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center font-black uppercase opacity-40 text-[#6d5e4a]">Cargando experiencia...</div>;

  return (
    <div className="min-h-screen bg-[#f3f0e9] p-4 md:p-8 text-[#6d5e4a]">
      {showCropper && (
        <ImageCropper image={tempImage} onCropComplete={(base64) => {
          setFormData(prev => ({ ...prev, imagenBase64: base64.replace(/^data:image\/\w+;base64,/, "") }));
          setShowCropper(false);
        }} onCancel={() => setShowCropper(false)} aspect={16 / 9} />
      )}

      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <button onClick={() => navigate('/dashboard')} className="font-black text-xs uppercase opacity-40 hover:opacity-100 transition-all flex items-center gap-2">← Volver al panel</button>
          
          <div className="flex items-center gap-4">
            <button 
                type="button" 
                onClick={() => navigate(`/experiencia/calendario/${id}`)}
                className="bg-[#6d5e4a] text-white px-4 py-2 rounded-xl text-[10px] font-black shadow-lg hover:scale-105 transition-all"
            >
                📅 GESTIONAR HORARIOS
            </button>
            <div className="flex flex-col items-end">
                <label className="flex items-center cursor-pointer gap-2 bg-white/50 p-2 rounded-xl shadow-inner">
                    <input type="checkbox" name="activo" checked={formData.activo} onChange={handleToggleActivo} className="sr-only" />
                    <div className={`w-10 h-5 rounded-full transition-colors relative ${formData.activo ? 'bg-emerald-500' : 'bg-red-400'}`}>
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${formData.activo ? 'left-6' : 'left-1'}`}></div>
                    </div>
                    <span className="text-[9px] font-black uppercase mr-1">{formData.activo ? 'Visible' : 'Oculta'}</span>
                </label>
            </div>
          </div>
        </div>

        <h2 className="text-3xl font-black mb-1 italic tracking-tighter">Editar Experiencia</h2>
        <p className="text-[10px] uppercase font-black opacity-40 mb-8 tracking-widest">Información básica y punto de encuentro</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* FOTO */}
          <div className="relative w-full h-64 rounded-[40px] bg-[#f3f0e9] shadow-[10px_10px_20px_#cfccc6,-10px_-10px_20px_#ffffff] flex flex-col items-center justify-center overflow-hidden border-4 border-white group">
            {formData.imagenBase64 ? <img src={`data:image/jpeg;base64,${formData.imagenBase64}`} className="w-full h-full object-cover" alt="Preview" /> : <div className="text-center opacity-30 italic font-black">Sin foto seleccionada</div>}
            <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-[#6d5e4a]/60 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="bg-white text-[#6d5e4a] px-6 py-2 rounded-full font-black text-xs shadow-lg">CAMBIAR IMAGEN</span>
              <input type="file" className="hidden" onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const reader = new FileReader();
                  reader.onload = () => { setTempImage(reader.result); setShowCropper(true); };
                  reader.readAsDataURL(e.target.files[0]);
                }
              }} accept="image/*" />
            </label>
          </div>

          {/* INPUTS BASICOS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase opacity-40 ml-2">Título de la actividad</label>
              <input required name="titulo" value={formData.titulo} onChange={handleChange} className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold text-sm" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase opacity-40 ml-2">Precio ($)</label>
              <input required type="number" name="precio" value={formData.precio} onChange={handleChange} className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold text-sm text-emerald-700" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase opacity-40 ml-2">Duración (minutos)</label>
              <input type="number" name="duracionMinutos" value={formData.duracionMinutos} onChange={handleChange} className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none font-bold text-sm" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase opacity-40 ml-2">Referencias de llegada</label>
              <input name="ubicacionEspecifica" value={formData.ubicacionEspecifica} onChange={handleChange} placeholder="Ej: Puerta 3, al lado del muelle" className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-2xl p-4 outline-none text-sm" />
            </div>
          </div>

          {/* MAPA */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between ml-2">
                <label className="text-[10px] font-black uppercase opacity-40 tracking-widest">Ubicación en el Mapa 📍</label>
                <button type="button" onClick={() => setIsMapLocked(!isMapLocked)} className={`px-4 py-1.5 rounded-full text-[9px] font-black transition-all shadow-md ${isMapLocked ? 'bg-[#6d5e4a] text-white' : 'bg-emerald-500 text-white animate-pulse'}`}>
                  {isMapLocked ? '🔓 DESBLOQUEAR MARCADOR' : '🔒 BLOQUEAR MARCADOR'}
                </button>
            </div>
            <div className={`relative h-64 w-full rounded-[40px] overflow-hidden shadow-lg border-4 transition-all duration-500 ${isMapLocked ? 'border-white' : 'border-emerald-400'}`}>
                {isMapLocked && <div className="absolute inset-0 z-[1000] cursor-not-allowed" onClick={() => Swal.fire({...swalConfig, icon: 'info', text: 'Haz clic en el botón DESBLOQUEAR para mover el marcador.', timer: 2000, showConfirmButton: false})} />}
                <MapContainer center={[formData.latitud, formData.longitud]} zoom={15} zoomControl={false} dragging={!isMapLocked} scrollWheelZoom={!isMapLocked} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <ChangeView center={[formData.latitud, formData.longitud]} />
                  {!isMapLocked && <SearchField setFormData={setFormData} />}
                  <LocationPicker formData={formData} setFormData={setFormData} isMapLocked={isMapLocked} />
                </MapContainer>
            </div>
          </div>

          <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase opacity-40 ml-2">Descripción detallada</label>
              <textarea required name="descripcion" value={formData.descripcion} onChange={handleChange} rows="4" className="bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] rounded-3xl p-6 outline-none resize-none font-medium text-sm" />
          </div>

          <button type="submit" disabled={saving} className="w-full py-5 rounded-[25px] bg-[#6d5e4a] text-white font-black uppercase text-xs shadow-lg hover:scale-[1.01] active:scale-95 transition-all">
            {saving ? "PROCESANDO..." : "GUARDAR CAMBIOS BÁSICOS"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditarExperiencia;