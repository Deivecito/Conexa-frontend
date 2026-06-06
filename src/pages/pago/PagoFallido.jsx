import { useNavigate } from 'react-router-dom';

const PagoFallido = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#f3f0e9] flex items-center justify-center p-6">
            <div className="w-full max-w-md p-10 rounded-[3rem] bg-[#f3f0e9] shadow-[20px_20px_60px_#cfccc6,-20px_-20px_60px_#ffffff] text-center animate-in fade-in zoom-in-95 duration-700">

                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff]">
                    <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </div>

                <h1 className="text-3xl font-black italic tracking-tighter text-[#4a3f31] mb-2">Pago no procesado</h1>
                <p className="text-sm text-gray-500 font-medium mb-8">
                    Hubo un problema con tu tarjeta o la transacción fue cancelada. No se realizó ningún cargo.
                </p>

                <div className="flex flex-col gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-full py-5 rounded-2xl bg-[#e66a26] text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-[0_10px_30px_-5px_rgba(230,106,38,0.5)] hover:scale-[1.02] active:scale-95 transition-all"
                    >
                        Intentar nuevamente
                    </button>
                    <button
                        onClick={() => navigate('/home')}
                        className="w-full py-4 rounded-2xl bg-[#f3f0e9] text-[#6d5e4a] font-black uppercase text-[11px] tracking-[0.2em] shadow-[6px_6px_12px_#cfccc6,-6px_-6px_12px_#ffffff] hover:shadow-[inset_4px_4px_8px_#cfccc6] transition-all"
                    >
                        Explorar experiencias
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PagoFallido;
