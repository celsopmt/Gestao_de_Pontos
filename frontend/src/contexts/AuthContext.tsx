'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextData {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('@GestaoPonto:token');
    const storedUser = localStorage.getItem('@GestaoPonto:user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      } catch (e) {
        console.error("Erro ao carregar dados do usuário", e);
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', { email, password });
    const { user: userData, token: newToken } = response.data;

    setUser(userData);
    setToken(newToken);
    localStorage.setItem('@GestaoPonto:token', newToken);
    localStorage.setItem('@GestaoPonto:user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const response = await api.post('/api/auth/register', { name, email, password });
    const { user: userData, token: newToken } = response.data;

    setUser(userData);
    setToken(newToken);
    localStorage.setItem('@GestaoPonto:token', newToken);
    localStorage.setItem('@GestaoPonto:user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('@GestaoPonto:token');
    localStorage.removeItem('@GestaoPonto:user');
    delete api.defaults.headers.common['Authorization'];
    window.location.href = '/login';
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  return context;
};