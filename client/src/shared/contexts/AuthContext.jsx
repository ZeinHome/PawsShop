"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";

import { authApi } from "@features/authentication";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const loginCallbacks = useRef([]);

  const checkAuth = useCallback(async () => {
    try {
      const response = await authApi.getMe();

      setUser(response.user);
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error("Auth check error:", error);
      }

      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const registerOnLoginCallback = useCallback(
    (callback) => {
      loginCallbacks.current.push(callback);

      return () => {
        loginCallbacks.current =
          loginCallbacks.current.filter(
            (cb) => cb !== callback,
          );
      };
    },
    [],
  );

  const runLoginCallbacks = useCallback(
    (user) => {
      loginCallbacks.current.forEach(
        (callback) => {
          try {
            callback(user);
          } catch (error) {
            console.error(
              "Login callback error:",
              error,
            );
          }
        },
      );
    },
    [],
  );

  const value = useMemo(
    () => ({
      user,
      setUser,

      loading,

      checkAuth,

      registerOnLoginCallback,

      runLoginCallbacks,
    }),
    [
      user,
      loading,
      checkAuth,
      registerOnLoginCallback,
      runLoginCallbacks,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider",
    );
  }

  return context;
};
