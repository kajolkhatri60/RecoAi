import { createContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    // Hydrate from localStorage immediately — no async wait
    try {
      const cached = localStorage.getItem('user');
      return cached ? JSON.parse(cached) : null;
    } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  // Only hit /profile if we have a token but no cached user
  useEffect(() => {
    const token = localStorage.getItem('token');
    const cached = localStorage.getItem('user');
    if (token && !cached) {
      setLoading(true);
      authAPI.getProfile()
        .then(data => {
          if (data && !data.detail) {
            setUser(data);
            localStorage.setItem('user', JSON.stringify(data));
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        })
        .finally(() => setLoading(false));
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setJustLoggedIn(true);
  };

  const register = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setJustLoggedIn(true);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setJustLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, justLoggedIn, setJustLoggedIn }}>
      {children}
    </AuthContext.Provider>
  );
};
