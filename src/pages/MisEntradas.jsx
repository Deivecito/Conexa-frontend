import React from 'react';

const MisEntradas = () => {
  // Simulación de datos (luego vendrán de tu API)
  const entradasDummy = [
    { 
      id: 1, 
      titulo: 'Aventura en el Parque', 
      fecha: '25 Mayo 2026', 
      precio: 1500, 
      estado: 'Activo',
      codigo: 'CNX-8829-XP' 
    },
    { 
        id: 2, 
        titulo: 'Cena Show Neumórfica', 
        fecha: '30 Junio 2026', 
        precio: 4500, 
        estado: 'Pendiente',
        codigo: 'CNX-1044-XP' 
      }
  ];

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="mb-10">
        <h2 className="text-4xl font-black text-gray-800 italic tracking-tighter">Mis Tickets</h2>
        <p className="text-gray-500 font-medium mt-1">Presenta estos códigos en el establecimiento.</p>
      </div>
      
      <div className="grid gap-8">
        {entradasDummy.map(ticket => (
          <div 
            key={ticket.id} 
            className="group relative flex flex-col md:flex-row bg-[#f3f0e9] rounded-[2.5rem] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff] overflow-hidden transition-all hover:scale-[1.01]"
          >
            {/* Parte Izquierda: Información de la Experiencia */}
            <div className="p-10 flex-1">
              <div className="flex items-center gap-3 mb-4">
                <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase italic tracking-widest ${
                  ticket.estado === 'Activo' 
                  ? 'bg-green-100 text-green-600 shadow-[inset_2px_2px_4px_#cbd5e0]' 
                  : 'bg-orange-100 text-orange-600 shadow-[inset_2px_2px_4px_#fed7aa]'
                }`}>
                  {ticket.estado}
                </span>
              </div>
              
              <h3 className="text-3xl font-black text-gray-800 leading-tight">
                {ticket.titulo}
              </h3>
              
              <div className="mt-6 flex gap-8">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Fecha</p>
                  <p className="text-sm font-bold text-gray-600">{ticket.fecha}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Inversión</p>
                  <p className="text-sm font-bold text-gray-600">${ticket.precio}</p>
                </div>
              </div>
            </div>
            
            {/* Divisor Estilo Ticket (Corte circular) */}
            <div className="hidden md:flex flex-col justify-between py-6 relative">
               <div className="w-8 h-8 bg-[#f3f0e9] rounded-full absolute -top-4 -left-4 shadow-[inset_0_-8px_10px_#cfccc6]"></div>
               <div className="w-px h-full border-l-2 border-dashed border-gray-300 mx-auto"></div>
               <div className="w-8 h-8 bg-[#f3f0e9] rounded-full absolute -bottom-4 -left-4 shadow-[inset_0_8px_10px_#cfccc6]"></div>
            </div>

            {/* Parte Derecha: QR y Código */}
            <div className="p-10 bg-[#e9e6df]/30 flex flex-col items-center justify-center min-w-[250px] border-l border-white/20">
              <div className="w-32 h-32 bg-[#f3f0e9] p-3 rounded-2xl shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] mb-4">
                 {/* Placeholder para el QR */}
                 <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse rounded-lg flex items-center justify-center text-xs text-gray-400 font-black uppercase tracking-tighter">
                   QR Code
                 </div>
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Código de Acceso</p>
              <p className="text-lg font-black text-[#e66a26] tracking-widest">{ticket.codigo}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MisEntradas; // <--- ¡AQUÍ ESTÁ! fundamental para que AppRouter lo reconozca