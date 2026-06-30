"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { authApi } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Проверка авторизации при загрузке
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // Проверяем наличие токена перед запросом
      const hasToken = document.cookie.includes('accessToken');
      if (!hasToken) {
        setUser(null);
        setLoading(false);
        return;
      }

      const response = await authApi.getMe();
      setUser(response.user);
    } catch (error) {
      // Тихо обрабатываем 401 - пользователь просто не авторизован
      if (error.response?.status !== 401) {
        console.error('Auth check error:', error);
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    const response = await authApi.login(credentials);
    setUser(response.user);
    return response;
  };

  const register = async (data) => {
    const response = await authApi.register(data);
    setUser(response.user);
    return response;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    // Принудительно очищаем куки на клиенте
    document.cookie = 'accessToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'refreshToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  };

  const updateProfile = async (data) => {
    const response = await authApi.updateProfile(data);
    setUser(response.user);
    return response;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, checkAuth, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
