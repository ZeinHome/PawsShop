"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader } from "@shared";

const PageLoader = () => {
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Скрываем лоадер при изменении pathname
    setLoading(false);
  }, [pathname]);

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

  if (!loading) return null;

  return <Loader fullScreen />;
};

export default PageLoader;
