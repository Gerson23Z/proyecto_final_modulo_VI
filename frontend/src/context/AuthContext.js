import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const nombre = localStorage.getItem('nombre');
    const tipoCuenta = localStorage.getItem('tipoCuenta');
    if (token && nombre && tipoCuenta) {
      setUser({ nombre, tipoCuenta });
    }
  }, []);

  const login = (token, nombre, tipoCuenta) => {
    localStorage.setItem('token', token);
    localStorage.setItem('nombre', nombre);
    localStorage.setItem('tipoCuenta', tipoCuenta);
    setUser({ nombre, tipoCuenta });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('nombre');
    localStorage.removeItem('tipoCuenta');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};