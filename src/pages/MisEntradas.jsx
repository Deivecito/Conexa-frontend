import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const MisEntradas = () => {
  const [entradas, setEntradas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/api/v1/bookings/mis-entradas')
      .then(res => setEntradas(res.data))
      .catch(() => setError('No se pudieron cargar tus entradas.'))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <div className="w-12 h-12 border-4 border-[#e66a26] border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 font-black text-[#6d5e4a] text-[10px] tracking-widest uppercase opacity-50">Cargando entradas...</p>
    </div>
  );

  if (error) return (
    <div className="max-w-5xl mx-auto p-4 text-center">
      <p className="text-red-500 font-bold">{error}</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="mb-10">
        <h2 className="text-4xl font-black text-gray-800 italic tracking-tighter">Mis Tickets</h2>
        <p className="text-gray-500 font-medium mt-1">Presenta estos códigos en el establecimiento.</p>
      </div>

      {entradas.length === 0 ? (
        <div className="text-center py-20 rounded-[3rem] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff]">
          <p className="text-2xl font-black text-gray-300 italic">Sin entradas aún</p>
          <p className="text-xs text-gray-400 font-bold mt-2 uppercase tracking-widest">Tus compras aparecerán aquí</p>
        </div>
      ) : (
        <div className="grid gap-8">
          {entradas.map(entrada => (
            <div
              key={entrada.bookingId}
              className="group relative flex flex-col md:flex-row bg-[#f3f0e9] rounded-[2.5rem] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] overflow-hidden transition-all hover:scale-[1.01]"
            >
              {/* Info de la experiencia */}
              <div className="p-10 flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-[10px] font-black px-4 py-1.5 rounded-full uppercase italic tracking-widest bg-green-100 text-green-600 shadow-[inset_2px_2px_4px_#cbd5e0]">
                    Confirmado
                  </span>
                </div>

                <h3 className="text-3xl font-black text-gray-800 leading-tight">{entrada.titulo}</h3>

                <div className="mt-6 flex gap-8">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Fecha</p>
                    <p className="text-sm font-bold text-gray-600">{entrada.fecha}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Inversión</p>
                    <p className="text-sm font-bold text-gray-600">${entrada.precioTotal}</p>
                  </div>
                  {entrada.cantidadPersonas > 1 && (
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Personas</p>
                      <p className="text-sm font-bold text-gray-600">{entrada.cantidadPersonas}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Divisor estilo ticket */}
              <div className="hidden md:flex flex-col justify-between py-6 relative">
                <div className="w-8 h-8 bg-[#f3f0e9] rounded-full absolute -top-4 -left-4 shadow-[inset_0_-8px_10px_#cfccc6]"></div>
                <div className="w-px h-full border-l-2 border-dashed border-gray-300 mx-auto"></div>
                <div className="w-8 h-8 bg-[#f3f0e9] rounded-full absolute -bottom-4 -left-4 shadow-[inset_0_8px_10px_#cfccc6]"></div>
              </div>

              {/* Tickets QR */}
              <div className="p-10 bg-[#e9e6df]/30 flex flex-row flex-wrap items-center justify-center gap-6 min-w-[250px] border-l border-white/20">
                {entrada.tickets.map((ticket, idx) => (
                  <div key={ticket.qrId} className="flex flex-col items-center">
                    <div className="w-36 h-36 bg-[#f3f0e9] p-2 rounded-2xl shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] mb-3">
                      {ticket.imagenBase64 ? (
                        <img
                          src={`data:image/png;base64,${ticket.imagenBase64}`}
                          alt={`QR entrada ${idx + 1}`}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse rounded-lg flex items-center justify-center text-xs text-gray-400 font-black uppercase tracking-tighter">
                          QR
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                      {entrada.cantidadPersonas > 1 ? `Persona ${idx + 1}` : 'Código de Acceso'}
                    </p>
                    <p className={`text-sm font-black tracking-widest ${ticket.estadoQr === 'USADO' ? 'text-gray-400 line-through' : 'text-[#e66a26]'}`}>
                      {ticket.codigoHumano}
                    </p>
                    {ticket.estadoQr === 'USADO' && (
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider mt-1">Utilizado</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MisEntradas;
