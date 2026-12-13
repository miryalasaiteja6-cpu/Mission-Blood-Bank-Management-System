import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../services/api';

const AuthContext = createContext(null);

const getStoredToken = () => localStorage.getItem('bbms-token') || '';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getStoredToken());
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    apiFetch('/auth/me')
      .then((verifiedUser) => {
        if (!active) return;
        setUser(verifiedUser);
        localStorage.setItem('bbms-user', JSON.stringify(verifiedUser));
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setToken('');
        localStorage.removeItem('bbms-token');
        localStorage.removeItem('bbms-user');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const login = async (payload) => {
    const result = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    setToken(result.token);
    setUser(result.user);
    localStorage.setItem('bbms-token', result.token);
    localStorage.setItem('bbms-user', JSON.stringify(result.user));
    return result;
  };

  const register = async (payload) => {
    const result = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    setToken(result.token);
    setUser(result.user);
    localStorage.setItem('bbms-token', result.token);
    localStorage.setItem('bbms-user', JSON.stringify(result.user));
    return result;
  };

  const changePassword = async (payload) => apiFetch('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('bbms-token');
    localStorage.removeItem('bbms-user');
  };

  const value = useMemo(() => ({ user, token, loading, login, register, changePassword, logout }), [user, token, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
