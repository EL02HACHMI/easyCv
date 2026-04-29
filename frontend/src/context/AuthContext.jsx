import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiLogin, apiRegister, apiGoogle, apiMe } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('easycv_user');
    if (stored) {
      try {
        const u = JSON.parse(stored);
        if (u?.token) {
          setToken(u.token);
          setUser(u.user || u);
          // verify token is still valid
          apiMe().then((me) => {
            setUser(me);
            localStorage.setItem('easycv_user', JSON.stringify({ token: u.token, user: me }));
          }).catch(() => {
            localStorage.removeItem('easycv_user');
            setUser(null); setToken(null);
          });
        }
      } catch (e) { /* ignore */ }
    }
    setLoading(false);
  }, []);

  const persist = (token, user) => {
    setToken(token); setUser(user);
    localStorage.setItem('easycv_user', JSON.stringify({ token, user }));
  };

  const loginWithEmail = async (email, password) => {
    const data = await apiLogin({ email, password });
    persist(data.token, data.user);
    return data.user;
  };

  const registerWithEmail = async (name, email, password) => {
    const data = await apiRegister({ name, email, password });
    persist(data.token, data.user);
    return data.user;
  };

  const loginWithGoogleSession = async (session_id) => {
    const data = await apiGoogle(session_id);
    persist(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    setUser(null); setToken(null);
    localStorage.removeItem('easycv_user');
  };

  const value = { user, token, loading, isAuthenticated: !!user && !!token, loginWithEmail, registerWithEmail, loginWithGoogleSession, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
