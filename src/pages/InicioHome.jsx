import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import api from '../api/axios'; 
import { useNavigate } from 'react-router-dom';

const InicioHome = () => {
  const { user, logout } = useAuth();
  const [experiencias, setExperiencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchExperiencias = async () => {
      try {
        // Asegúrate de que esta URL sea pública en tu SecurityConfig de Spring
        const response = await api.get('/experiencias/public');
        setExperiencias(response.data);
      } catch (error) {
        console.error("Error al cargar experiencias:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchExperiencias();
  }, []);

  return (
    <div className="min-h-screen bg-[#f3f0e9] text-gray-800 p-4 md:p-8">
      
      {/* --- HEADER NEOMÓRFICO --- */}
      <header className="flex justify-between items-center p-5 rounded-[2rem] bg-[#f3f0e9] shadow-[8px_8px_16px_#cfccc6,-8px_-8px_16px_#ffffff] mb-12">
        <h1 className="text-2xl font-black text-[#e66a26] tracking-tighter ml-2">CONEXA</h1>
        
        <div className="flex gap-4 items-center">
          {user ? (
            <>
              <div className="text-right hidden sm:block mr-2">
                <p className="text-[10px] font-bold text-[#e66a26] uppercase leading-none">Mi Cuenta</p>
                <p className="text-sm font-bold text-gray-600">{user.email}</p>
              </div>
              
              {user.rol === 'ESTABLECIMIENTO' && (
                <button 
                  onClick={() => navigate('/dashboard')}
                  className="px-5 py-2.5 rounded-xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] text-[#e66a26] font-bold hover:scale-105 active:shadow-inner transition-all"
                >
                  Dashboard
                </button>
              )}
              
              <button 
                onClick={logout}
                className="px-5 py-2.5 rounded-xl bg-[#f3f0e9] shadow-[4px_4px_8px_#cfccc6,-4px_-4px_8px_#ffffff] text-red-500 font-bold hover:bg-red-50 transition-colors"
              >
                Salir
              </button>
            </>
          ) : (
            <button 
              onClick={() => navigate('/login')}
              className="px-8 py-2.5 rounded-xl bg-[#e66a26] text-white font-bold shadow-[4px_4px_10px_#cfccc6] hover:bg-[#d55a15] active:scale-95 transition-all"
            >
              Ingresar
            </button>
          )}
        </div>
      </header>

      {/* --- SECCIÓN PRINCIPAL --- */}
      <main className="max-w-7xl mx-auto">
        <div className="mb-10 ml-4">
          <h2 className="text-3xl font-black text-gray-800">Explora Experiencias</h2>
          <p className="text-gray-500 font-medium mt-1">Descubre lo mejor de tu ciudad con Conexa</p>
        </div>
        
        {cargando ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-12 h-12 border-4 border-[#e66a26] border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-400 font-bold animate-pulse">Cargando aventuras...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {experiencias.map((exp) => (
              <div 
                key={exp.id} 
                className="group p-4 rounded-[2.5rem] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] hover:translate-y-[-8px] transition-all duration-500 flex flex-col"
              >
                {/* 🖼️ CONTENEDOR DE IMAGEN (Efecto "Hundido") */}
                <div className="w-full h-52 rounded-[2rem] overflow-hidden mb-5 shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff] bg-[#e9e6df] relative">
                 <img 
                  /* Aquí 'exp.imagenBase64' contiene todo el contenido de la imagen 
                    convertido a texto por el Mapper (el LOB). 
                  */
                  src={exp.imagenBase64} 
                  alt={exp.titulo}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  onError={(e) => { 
                    // Si el LOB estaba vacío en la BD, se mostrará esto:
                    e.target.onerror = null; 
                    e.target.src = 'https://via.placeholder.com/400x300?text=Logo+Conexa'; 
                  }}
                />
                  <div className="absolute top-4 left-4">
                    <span className="text-[10px] font-black text-white bg-[#e66a26]/90 backdrop-blur-sm px-3 py-1.5 rounded-full uppercase tracking-tighter">
                      {exp.establecimientoNombre || 'Premium'}
                    </span>
                  </div>
                </div>

                {/* CONTENIDO */}
                <div className="px-3 pb-2 flex flex-col flex-grow">
                  <h3 className="text-xl font-extrabold text-gray-800 mb-2 leading-tight">
                    {exp.titulo}
                  </h3>
                  
                  <p className="text-sm text-gray-500 font-medium line-clamp-2 mb-6 italic">
                    {exp.descripcion}
                  </p>
                  
                  {/* FOOTER DE LA TARJETA */}
                  <div className="mt-auto pt-4 border-t border-gray-200/50 flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Precio final</p>
                      <p className="text-2xl font-black text-gray-800">${exp.precio}</p>
                    </div>
                    
                    <button 
                      onClick={() => navigate(`/experiencia/${exp.id}`)}
                      className="px-6 py-3 rounded-2xl bg-[#f3f0e9] shadow-[5px_5px_10px_#cfccc6,-5px_-5px_10px_#ffffff] text-[#e66a26] font-black active:shadow-inner hover:bg-orange-50 transition-all"
                    >
                      Reservar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* --- FOOTER DECORATIVO --- */}
      <footer className="mt-20 text-center pb-10">
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">© 2026 Conexa Platform • Experiencias Reales</p>
      </footer>
    </div>
  );
};

export default InicioHome;