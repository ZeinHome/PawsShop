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
import { createAuthRequestSequence } from "@features/authentication/lib/authSession";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("checking");
  const [loading, setLoading] = useState(true);
  const [logoutPending, setLogoutPending] = useState(false);

  const loginCallbacks = useRef([]);
  const authRequestSequence = useRef(createAuthRequestSequence());

  const checkAuth = useCallback(async () => {
    const requestSequence = authRequestSequence.current.next();
    try {
      const response = await authApi.getMe();
      if (!authRequestSequence.current.isCurrent(requestSequence)) return;

      setUser(response.user);
      setStatus("authenticated");
    } catch (error) {
      if (!authRequestSequence.current.isCurrent(requestSequence)) return;

      if (error.response?.status === 401) {
        setUser(null);
        setStatus("anonymous");
      } else {
        console.error("Auth check error:", error);
        setStatus((currentStatus) => (
          currentStatus === "checking" ? "unavailable" : currentStatus
        ));
      }
    } finally {
      if (authRequestSequence.current.isCurrent(requestSequence)) {
        setLoading(false);
      }
    }
  }, []);

  const setAuthenticatedUser = useCallback((authenticatedUser) => {
    authRequestSequence.current.invalidate();
    setUser(authenticatedUser);
    setStatus("authenticated");
    setLoading(false);
  }, []);

  const setAnonymous = useCallback(() => {
    authRequestSequence.current.invalidate();
    setUser(null);
    setStatus("anonymous");
    setLoading(false);
  }, []);

  useEffect(() => {
    // The initial session request synchronizes auth state with the server.
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
      status,
      loading,
      logoutPending,
      setLogoutPending,
      checkAuth,
      setAuthenticatedUser,
      setAnonymous,
      registerOnLoginCallback,
      runLoginCallbacks,
    }),
    [
      user,
      status,
      loading,
      logoutPending,
      setLogoutPending,
      checkAuth,
      setAuthenticatedUser,
      setAnonymous,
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
