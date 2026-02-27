import { useState } from "react";
import api from "../api/axios";

function LoginEmail() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await api.post("/auth/login-email/request", { email });
      setMessage({ type: "success", text: "✨ ¡Enlace enviado! Revisa tu bandeja." });
    } catch (err) {
      setMessage({ type: "error", text: "Error al conectar con el servidor." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f3f0e9] p-6 font-sans antialiased relative">
      {/* 1. Cambiamos el z-index del gradiente para que no tape el formulario */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,_rgba(255,255,255,0.7)_0%,_transparent_50%)] pointer-events-none -z-10" />

      <div className="w-full max-w-[400px] flex flex-col items-center space-y-12 relative z-10">
        
        <div className="flex justify-center items-center w-36 h-36">
          <img 
            src="/conexa_logo_reducido.png"
            alt="Conexa Logo" 
            className="w-full h-full object-contain drop-shadow-[0_10px_15px_rgba(230,106,38,0.2)]" 
          />
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-8">
          <div className="relative">
            <input
              type="email"
              id="email-input" // Añadimos ID por accesibilidad
              name="email"
              required
              placeholder="Introduce tu Email"
              className="w-full px-6 py-5 bg-[#f3f0e9] border-2 border-[#e66a26]/20 rounded-[25px] 
                         text-[#6d5e4a] placeholder-[#9c8b76]/60 text-lg text-center
                         /* 2. Suavizamos la sombra interna para evitar conflictos de renderizado */
                         shadow-[inset_2px_2px_4px_rgba(0,0,0,0.05),_inset_-2px_-2px_4px_rgba(255,255,255,0.8)]
                         focus:outline-none focus:border-[#e66a26] focus:ring-4 focus:ring-[#e66a26]/10 
                         transition-all cursor-text relative z-20" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-5 bg-[#e66a26] text-white rounded-[25px] font-bold text-xl tracking-widest
                       shadow-[0_12px_24px_rgba(230,106,38,0.3),_inset_0_-4px_0_rgba(0,0,0,0.1)]
                       hover:bg-[#d45d1f] hover:translate-y-[-1px] active:scale-[0.97] active:shadow-inner
                       transition-all uppercase disabled:opacity-50 flex items-center justify-center gap-3 cursor-pointer"
          >
            {isLoading ? (
              <div className="size-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              "Entrar"
            )}
          </button>
        </form>

        <div className="text-center">
          <button className="text-[#9c8b76] text-sm font-medium hover:text-[#e66a26] transition-colors group">
            ¿Eres un establecimiento? <span className="underline decoration-[#e66a26]/30 group-hover:decoration-[#e66a26]">Entra aquí</span>
          </button>
        </div>

        {message.text && (
          <div className={`text-sm py-3 px-6 rounded-2xl border text-center font-semibold animate-in fade-in zoom-in-95 ${
            message.type === "success" 
              ? "bg-white/50 border-green-100 text-green-700 shadow-sm" 
              : "bg-white/50 border-red-100 text-red-700 shadow-sm"
          }`}>
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}

export default LoginEmail;