import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import api from '../api/axios';

const SCANNER_ID = 'qr-reader';

const EscanerQR = () => {
  const scannerRef = useRef(null);
  const [estado, setEstado] = useState('idle'); // idle | scanning | success | error
  const [resultado, setResultado] = useState(null);
  const [mensajeError, setMensajeError] = useState('');

  useEffect(() => {
    const scanner = new Html5Qrcode(SCANNER_ID);
    scannerRef.current = scanner;

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      (decodedText) => handleScan(decodedText),
      () => {}
    ).catch(() => {
      setEstado('error');
      setMensajeError('No se pudo acceder a la cámara. Verificá los permisos.');
    });

    setEstado('scanning');

    return () => {
      scanner.isScanning && scanner.stop().catch(() => {});
    };
  }, []);

  const handleScan = async (payload) => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop().catch(() => {});
    }
    setEstado('loading');

    try {
      const res = await api.post(`/api/qr/validate?payload=${encodeURIComponent(payload)}`);
      setResultado(res.data);
      setEstado('success');
    } catch (err) {
      setMensajeError(err.response?.data?.error || 'QR inválido o ya utilizado.');
      setEstado('error');
    }
  };

  const reiniciar = async () => {
    setEstado('idle');
    setResultado(null);
    setMensajeError('');

    if (scannerRef.current) {
      try { await scannerRef.current.clear(); } catch (_) {}
      scannerRef.current = null;
    }

    const scanner = new Html5Qrcode(SCANNER_ID);
    scannerRef.current = scanner;

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      (decodedText) => handleScan(decodedText),
      () => {}
    ).then(() => setEstado('scanning')).catch(() => {
      setEstado('error');
      setMensajeError('No se pudo acceder a la cámara.');
    });
  };

  return (
    <div className="max-w-lg mx-auto p-4">
      <div className="mb-8">
        <h2 className="text-4xl font-black text-gray-800 italic tracking-tighter">Validar Entrada</h2>
        <p className="text-gray-500 font-medium mt-1">Apuntá la cámara al QR del turista.</p>
      </div>

      <div className="p-8 rounded-[3rem] bg-[#f3f0e9] shadow-[15px_15px_30px_#cfccc6,-15px_-15px_30px_#ffffff]">

        {/* Visor de cámara — siempre presente en el DOM para html5-qrcode */}
        <div
          id={SCANNER_ID}
          className={`w-full rounded-2xl overflow-hidden ${(estado === 'success' || estado === 'error') ? 'hidden' : ''}`}
        />

        {estado === 'scanning' && (
          <p className="text-center text-[10px] font-black text-gray-400 uppercase tracking-widest mt-4">
            Escaneando...
          </p>
        )}

        {estado === 'loading' && (
          <div className="flex flex-col items-center py-12 gap-4">
            <div className="w-12 h-12 border-4 border-[#e66a26] border-t-transparent rounded-full animate-spin" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Validando...</p>
          </div>
        )}

        {estado === 'success' && resultado && (
          <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in zoom-in-95 duration-500">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff]">
              <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h3 className="text-2xl font-black text-green-600 uppercase tracking-tighter">Ticket Válido</h3>

            <div className="w-full space-y-4">
              <div className="p-5 rounded-2xl bg-white/50 shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff]">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Experiencia</p>
                <p className="text-lg font-black text-gray-800">{resultado.experienciaTitulo}</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/50 shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff]">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Fecha</p>
                <p className="text-sm font-bold text-gray-700">{resultado.fecha}</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/50 shadow-[inset_4px_4px_8px_#cfccc6,inset_-4px_-4px_8px_#ffffff]">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Turista</p>
                <p className="text-sm font-bold text-gray-700">{resultado.turistaNombre || resultado.turistaEmail}</p>
                {resultado.cantidadPersonas > 1 && (
                  <p className="text-[10px] text-gray-400 font-bold mt-1">{resultado.cantidadPersonas} personas</p>
                )}
              </div>
            </div>

            <button
              onClick={reiniciar}
              className="w-full py-5 rounded-2xl bg-[#6d5e4a] text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-[0_10px_30px_-5px_rgba(109,94,74,0.4)] hover:scale-[1.02] active:scale-95 transition-all"
            >
              Escanear otro
            </button>
          </div>
        )}

        {estado === 'error' && (
          <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in zoom-in-95 duration-500">
            <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff]">
              <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>

            <h3 className="text-2xl font-black text-red-500 uppercase tracking-tighter">Error</h3>
            <p className="text-sm font-bold text-gray-600 text-center">{mensajeError}</p>

            <button
              onClick={reiniciar}
              className="w-full py-5 rounded-2xl bg-[#e66a26] text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-[0_10px_30px_-5px_rgba(230,106,38,0.4)] hover:scale-[1.02] active:scale-95 transition-all"
            >
              Intentar de nuevo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EscanerQR;
