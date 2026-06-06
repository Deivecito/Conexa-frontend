import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import api from '../api/axios'; 
import { useNavigate } from 'react-router-dom';

const InicioHome = () => {
  const { user, logout } = useAuth();
  const [experiencias, setExperiencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchExperiencias = async () => {
      try {
        console.log("📡 Consultando experiencias...");
        // Usamos la ruta que tenías originalmente o la pública
        const response = await api.get('experiencias/public');
        console.log("✅ Datos recibidos:", response.data);
        setExperiencias(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("❌ Error al cargar experiencias:", error);
      } finally {
        setCargando(false);
      }
    };
    fetchExperiencias();
  }, []);

  // Filtro de búsqueda seguro
  const experienciasFiltradas = experiencias.filter(exp => 
    exp.titulo?.toLowerCase().includes(busqueda.toLowerCase()) ||
    exp.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f3f0e9] text-[#4a3f31] relative overflow-x-hidden font-sans">

      <div className="relative z-10">
        
        {/* --- NAVBAR --- */}
        <nav className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/home')}>
            <div className="w-10 h-10 rounded-2xl bg-[#e66a26] shadow-lg flex items-center justify-center">
              <span className="text-white font-black italic">C</span>
            </div>
            <span className="text-2xl font-black italic tracking-tighter uppercase">Conexa</span>
          </div>

          <div className="flex gap-4">
            {!user ? (
              <button 
                onClick={() => navigate('/login')}
                className="px-8 py-3 rounded-2xl bg-[#f3f0e9] shadow-[5px_5px_10px_#cfccc6,-5px_-5px_10px_#ffffff] font-black text-[10px] uppercase tracking-widest hover:text-[#e66a26] transition-all"
              >
                Ingresar
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-black uppercase opacity-40 hidden sm:block">{user.email}</span>
                <button 
                  onClick={logout}
                  className="px-6 py-2.5 rounded-2xl bg-white/40 backdrop-blur-sm border border-white/40 font-black text-[10px] uppercase tracking-widest text-red-400"
                >
                  Salir
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* --- HERO SECTION --- */}
        <header className="max-w-5xl mx-auto text-center pt-16 pb-20 px-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-[#e66a26] mb-6">
            Experiencias de autor
          </h2>
          <h1 className="text-6xl md:text-[8rem] font-black italic tracking-tighter uppercase leading-[0.85] mb-12">
            DESCUBRE TU<br/><span className="text-[#e66a26]">CIUDAD.</span>
          </h1>

          {/* BARRA DE BÚSQUEDA NEOMÓRFICA */}
          <div className="relative max-w-2xl mx-auto">
            <input 
              type="text"
              placeholder="¿Qué quieres vivir hoy?..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full p-7 pl-16 rounded-[2.5rem] bg-[#f3f0e9] border-none shadow-[inset_8px_8px_16px_#cfccc6,inset_-8px_-8px_16px_#ffffff] focus:ring-2 focus:ring-[#e66a26]/20 transition-all font-bold text-lg text-[#4a3f31] placeholder:opacity-20"
            />
            <span className="absolute left-7 top-1/2 -translate-y-1/2 text-2xl opacity-20">🔍</span>
          </div>
        </header>

        {/* --- GRID DE EXPERIENCIAS --- */}
        <main className="max-w-7xl mx-auto px-6 pb-24">
          <div className="flex justify-between items-center mb-16 px-4">
            <div className="h-[1px] flex-1 bg-[#cfccc6] opacity-30"></div>
            <h3 className="mx-6 text-[10px] font-black uppercase tracking-[0.4em] opacity-40 text-center">
              Curaduría Seleccionada
            </h3>
            <div className="h-[1px] flex-1 bg-[#cfccc6] opacity-30"></div>
          </div>

          {cargando ? (
            <div className="flex flex-col items-center py-20">
              <div className="w-10 h-10 border-4 border-[#e66a26] border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-[10px] font-black uppercase tracking-widest opacity-30">Buscando aventuras...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-14">
              {experienciasFiltradas.length > 0 ? (
                experienciasFiltradas.map((exp) => (
                  <div 
                    key={exp.id}
                    onClick={() => navigate(`/experiencia/${exp.id}`)}
                    className="group cursor-pointer max-w-[400px] mx-auto w-full"
                  >
{/* Marco de la Tarjeta - Ahora sin fondo sólido y sin sombras pesadas */}
<div className="group cursor-pointer max-w-[400px] mx-auto w-full transition-all duration-500 hover:-translate-y-3">
  
  {/* Eliminamos bg-[#f3f0e9] y shadow-xxx. Usamos un borde sutil o nada */}
  <div className="p-5 rounded-[3.5rem] bg-transparent border border-[#cfccc6]/20 transition-all duration-500 group-hover:bg-white/5 group-hover:backdrop-blur-sm">
    
    {/* Contenedor Imagen - Mantenemos la forma pero suavizamos sombras */}
    <div className="h-72 w-full rounded-[2.8rem] overflow-hidden relative shadow-md">
      <img 
        src={exp.imagenBase64?.startsWith('data:') ? exp.imagenBase64 : `data:image/jpeg;base64,${exp.imagenBase64}`}
        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
        alt={exp.titulo}
      />
      {/* Overlay de color al hacer hover para legibilidad */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#4a3f31]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>

    {/* Info de la Tarjeta */}
    <div className="pt-8 px-4 pb-4">
      <h4 className="text-2xl font-black italic tracking-tighter uppercase mb-2 leading-none group-hover:text-[#e66a26] transition-colors">
        {exp.titulo}
      </h4>
      <p className="text-[10px] font-bold opacity-60 italic line-clamp-2 mb-8 leading-relaxed">
        {exp.descripcion}
      </p>
      
      <div className="flex justify-between items-center border-t border-[#cfccc6]/20 pt-6">
        <div>
          <p className="text-[7px] font-black uppercase tracking-[0.2em] text-[#e66a26] mb-1">Precio Final</p>
          <p className="text-2xl font-black italic">${exp.precio}</p>
        </div>
        
        {/* El botón de flecha ahora es más etéreo */}
        <div className="w-12 h-12 rounded-2xl border border-[#cfccc6]/30 flex items-center justify-center text-[#e66a26] group-hover:bg-[#e66a26] group-hover:text-white group-hover:border-[#e66a26] transition-all">
          <span className="text-xl">→</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-20">
                  <p className="text-2xl font-black italic opacity-10 uppercase tracking-[0.5em]">Sin hallazgos</p>
                </div>
              )}
            </div>
          )}
        </main>

        <footer className="py-20 text-center border-t border-[#cfccc6]/10">
          <p className="text-[9px] font-black uppercase tracking-[0.8em] opacity-20 italic">
            Conexa • 2026
          </p>
        </footer>
      </div>

      <style>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;  
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default InicioHome;