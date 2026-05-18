'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function AuthProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Проверяем авторизацию только на клиенте
    if (typeof window !== 'undefined') {
      const isAuth = localStorage.getItem('adminAuth');

      // Если не авторизован и не на странице логина
      if (!isAuth && pathname !== '/login') {
        router.push('/login');
      }

      // Если авторизован и на странице логина
      if (isAuth && pathname === '/login') {
        router.push('/');
      }
    }
  }, [pathname, router]);

  return <>{children}</>;
}
