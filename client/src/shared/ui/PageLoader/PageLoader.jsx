"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader, useAuth } from "@shared";

const PageLoader = () => {
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const { logoutPending, setLogoutPending } = useAuth();

  useEffect(() => {
    // Скрываем лоадер при изменении pathname
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(false);
  }, [pathname]);

  useEffect(() => {
    if (!logoutPending) {
      previousPathname.current = pathname;
      return;
    }

    if (pathname !== previousPathname.current) {
      previousPathname.current = pathname;
      setLogoutPending(false);
    }
  }, [logoutPending, pathname, setLogoutPending]);

  useEffect(() => {
    const handleClick = (e) => {
      const target = e.target.closest("a");
      if (target && target.href && !target.target) {
        const url = new URL(target.href);
        // Проверяем, что это внутренняя ссылка и не текущая страница
        if (url.origin === window.location.origin && url.pathname !== pathname) {
          setLoading(true);
        }
      }
    };

    document.addEventListener("click", handleClick);

    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, [pathname]);

  if (!loading && !logoutPending) return null;

  return <Loader fullScreen />;
};

export default PageLoader;
