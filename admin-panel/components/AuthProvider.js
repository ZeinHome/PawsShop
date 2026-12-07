'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getAdminSession } from '@/lib/api';

const AdminAuthContext = createContext(null);

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error('useAdminAuth must be used within AuthProvider');
  }

  return context;
}

export default function AuthProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState('checking');
  const [admin, setAdmin] = useState(null);
  const [checkedPathname, setCheckedPathname] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const isLoginPage = pathname === '/login';

  const markLoggedOut = useCallback(() => {
    setAdmin(null);
    setStatus('unauthenticated');
  }, []);

  const beginSessionCheck = useCallback(() => {
    setStatus('checking');
  }, []);

  const markSessionUnverified = useCallback(() => {
    setStatus('error');
  }, []);

  const retrySessionCheck = useCallback(() => {
    setStatus('checking');
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    let isCurrent = true;

    getAdminSession()
      .then(({ admin: sessionAdmin }) => {
        if (!isCurrent) {
          return;
        }

        setAdmin(sessionAdmin);
        setStatus('authenticated');
        setCheckedPathname(pathname);

        if (isLoginPage) {
          router.replace('/');
        }
      })
      .catch((error) => {
        if (!isCurrent) {
          return;
        }

        setCheckedPathname(pathname);

        if (error.response?.status === 401 || error.response?.status === 403) {
          setAdmin(null);
          setStatus('unauthenticated');

          if (!isLoginPage) {
            router.replace('/login');
          }
          return;
        }

        setStatus('error');
      });

    return () => {
      isCurrent = false;
    };
  }, [isLoginPage, pathname, retryCount, router]);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        status,
        beginSessionCheck,
        markLoggedOut,
        markSessionUnverified,
        retrySessionCheck,
      }}
    >
      {isLoginPage ? (
        checkedPathname !== pathname
          || status === 'checking'
          || status === 'authenticated' ? (
          <main
            className="flex min-h-screen items-center justify-center"
            aria-live="polite"
          >
            Проверка административной сессии...
          </main>
        ) : (
          children
        )
      ) : checkedPathname !== pathname ? (
        <main
          className="flex min-h-screen items-center justify-center"
          aria-live="polite"
        >
          Проверка административной сессии...
        </main>
      ) : status === 'authenticated' ? (
        children
      ) : status === 'error' ? (
        <main className="flex min-h-screen items-center justify-center p-6">
          <div className="max-w-md text-center">
            <p className="text-red-700" role="alert">
              Не удалось проверить административную сессию. Проверьте соединение и повторите попытку.
            </p>
            <button
              type="button"
              onClick={retrySessionCheck}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Повторить
            </button>
          </div>
        </main>
      ) : (
        <main
          className="flex min-h-screen items-center justify-center"
          aria-live="polite"
        >
          Проверка административной сессии...
        </main>
      )}
    </AdminAuthContext.Provider>
  );
}
