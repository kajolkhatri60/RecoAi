import { createContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setLoading(true);
      authAPI.getProfile()
        .then(data => {
          if (data && !data.detail) {
            setUser(data);
          } else {
            localStorage.removeItem('token');
          }
        })
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => setLoading(false));
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    setJustLoggedIn(true);
  };

  const register = (userData) => {
    setUser(userData);
    setJustLoggedIn(true);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setJustLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, justLoggedIn, setJustLoggedIn }}>
      {children}
    </AuthContext.Provider>
  );
};
