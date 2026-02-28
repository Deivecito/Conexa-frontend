import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext'; // 🚩 Importante para sacar el email
import api from '../api/axios';

const RegistroSocioDetalles = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // 🚩 Obtenemos el usuario logueado
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    email: user?.email || '', // 🚩 Pre-cargamos el email del socio
    nombreLocal: '',
    direccionFisica: '',
    categoria: '', 
    identificacionFiscal: '',
    telefonoContacto: '' // 🚩 Cambiado para coincidir con el DTO
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 2. Antes de enviar, nos aseguramos por última vez que el email viaje
      const dataToSend = {
        ...formData,
        email: formData.email || user?.email // Backup de seguridad
      };

      console.log("Enviando datos:", dataToSend); // Para que veas en consola qué viaja

      await api.post('/api/v1/establecimientos', dataToSend);
      
      navigate('/espera-aprobacion'); 
    } catch (err) {
      console.error("Error completo:", err.response); // Debug pro
      setError(err.response?.data?.message || 'Error al guardar los datos del negocio');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center p-6 font-sans antialiased">
      <div className="w-full max-w-2xl p-10 rounded-[50px] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff]">
        
        <div className="text-center mb-10">
          <span className="text-[10px] font-black text-[#e66a26] uppercase tracking-[0.3em]">Paso 2 de 2</span>
          <h2 className="text-3xl font-black text-[#6d5e4a] tracking-tight uppercase mt-2">Configura tu Establecimiento</h2>
          <p className="text-[#9c8b76] text-sm mt-2 font-medium italic">Tu cuenta: {user?.email}</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Nombre del Local */}
          <div className="md:col-span-2 flex flex-col space-y-2">
            <label className="text-[10px] font-bold text-[#e66a26] ml-6 uppercase tracking-widest">Nombre Comercial</label>
            <input 
              name="nombreLocal"
              value={formData.nombreLocal}
              onChange={handleChange}
              placeholder="Ej: Termas del Daymán"
              className="w-full px-6 py-4 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-gray-700 text-sm border-none focus:ring-1 focus:ring-[#e66a26]/20"
              required
            />
          </div>

          {/* Categoría */}
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] font-bold text-[#e66a26] ml-6 uppercase tracking-widest">Tipo de Servicio</label>
            <select 
              name="categoria"
              value={formData.categoria}
              onChange={handleChange}
              className="w-full px-6 py-4 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-gray-700 text-sm border-none appearance-none cursor-pointer"
              required
            >
              <option value="">Seleccionar...</option>
              <option value="TERMAS">Termas / Piscinas</option>
              <option value="AVENTURA">Aventura / Tours</option>
              <option value="GASTRONOMIA">Restaurante</option>
              <option value="HOTEL">Alojamiento</option>
            </select>
          </div>

          {/* RUT */}
          <div className="flex flex-col space-y-2">
            <label className="text-[10px] font-bold text-[#e66a26] ml-6 uppercase tracking-widest">RUT / Identificación</label>
            <input 
              name="identificacionFiscal"
              value={formData.identificacionFiscal}
              onChange={handleChange}
              placeholder="Número de RUT"
              className="w-full px-6 py-4 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-gray-700 text-sm border-none"
              required
            />
          </div>

          {/* Teléfono de Contacto */}
          <div className="md:col-span-2 flex flex-col space-y-2">
            <label className="text-[10px] font-bold text-[#e66a26] ml-6 uppercase tracking-widest">Teléfono de Contacto (Para Turistas)</label>
            <input 
              name="telefonoContacto"
              value={formData.telefonoContacto}
              onChange={handleChange}
              placeholder="+598 99 123 456"
              className="w-full px-6 py-4 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-gray-700 text-sm border-none"
              required
            />
          </div>

          {/* Dirección */}
          <div className="md:col-span-2 flex flex-col space-y-2">
            <label className="text-[10px] font-bold text-[#e66a26] ml-6 uppercase tracking-widest">Dirección Física</label>
            <input 
              name="direccionFisica"
              value={formData.direccionFisica}
              onChange={handleChange}
              placeholder="Calle, Ciudad, Departamento"
              className="w-full px-6 py-4 rounded-2xl bg-[#f3f0e9] shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] outline-none text-gray-700 text-sm border-none"
              required
            />
          </div>

          {error && (
            <div className="md:col-span-2 p-4 rounded-2xl bg-red-50 text-red-500 text-[10px] font-bold text-center border border-red-100">
              {error}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="md:col-span-2 mt-4 py-5 rounded-2xl bg-[#e66a26] text-white font-black text-sm shadow-[8px_8px_20px_#cfccc6] hover:bg-[#d55a15] active:scale-[0.98] transition-all disabled:opacity-50 uppercase tracking-widest"
          >
            {loading ? 'Guardando...' : 'Finalizar y Enviar a Revisión'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegistroSocioDetalles;