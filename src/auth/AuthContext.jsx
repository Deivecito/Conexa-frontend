import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      const estId = localStorage.getItem("establecimientoId"); // 🚩 Recuperar extra
      const estActivo = localStorage.getItem("establecimientoActivo") === "true"; // 🚩 Recuperar extra

      if (token) {
        try {
          const decoded = jwtDecode(token);
          const currentTime = Date.now() / 1000;

          if (decoded.exp < currentTime) {
            logout();
          } else {
            setUser({
              email: decoded.sub,
              rol: decoded.rol,
              establecimientoId: estId || null, // 🚩 Lo inyectamos al estado global
              establecimientoActivo: estActivo || false
            });
          }
        } catch (error) {
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // 🚩 Modificamos login para recibir los datos del local
  const login = (token, establecimientoId = null, establecimientoActivo = false) => {
    localStorage.setItem("token", token);
    
    // Guardamos los datos extras en localStorage para que persistan al recargar
    if (establecimientoId) localStorage.setItem("establecimientoId", establecimientoId);
    localStorage.setItem("establecimientoActivo", establecimientoActivo);

    const decoded = jwtDecode(token);
    const userData = { 
      email: decoded.sub, 
      rol: decoded.rol,
      establecimientoId,
      establecimientoActivo
    };
    
    setUser(userData);
    return userData.rol;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("establecimientoId");
    localStorage.removeItem("establecimientoActivo");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);