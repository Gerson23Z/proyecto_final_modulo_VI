import { createContext, useState } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (token, nombre, email, tipoCuenta) => {
    localStorage.setItem('token', token);
    setUser({ id: JSON.parse(atob(token.split('.')[1])).id, nombre, email, tipoCuenta });
  };

  const logout = (navigate) => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};