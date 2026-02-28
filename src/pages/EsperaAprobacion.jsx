import React from 'react';

const EsperaAprobacion = () => {
  return (
    <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center p-6 text-center font-sans">
      <div className="max-w-md p-10 rounded-[50px] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff]">
        <div className="text-6xl mb-6">☕</div>
        <h2 className="text-2xl font-black text-[#6d5e4a] uppercase tracking-tight">¡Todo listo!</h2>
        <p className="text-[#9c8b76] mt-4 font-medium italic">
          Hemos recibido los datos de tu establecimiento. Nuestro equipo está verificando la información para darte de alta en la red Conexa.
        </p>
        <div className="mt-8 p-4 rounded-2xl bg-[#e66a26]/5 border border-[#e66a26]/10">
          <p className="text-[10px] text-[#e66a26] font-bold uppercase tracking-widest">
            Tiempo estimado de respuesta: Menos de 24 horas.
          </p>
        </div>
        <button 
          onClick={() => window.location.href = '/home'}
          className="mt-8 text-[11px] text-[#9c8b76] font-bold uppercase tracking-[0.2em] hover:text-[#e66a26] transition-colors"
        >
          Volver al inicio
        </button>
      </div>
    </div>
  );
};

export default EsperaAprobacion;