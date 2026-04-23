"use client";

import {
  usePathname,
  useRouter,
} from "next/navigation";

export const useLocaleSwitcher = () => {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = () => {
    if (!pathname) return;

    const segments = pathname.split("/");

    // ["", "uk", "catalog"]
    const currentLocale = segments[1];

    // переключаем язык
    const newLocale =
      currentLocale === "uk" ? "ru" : "uk";

    // подставляем новый locale
    segments[1] = newLocale;

    const newPath = segments.join("/");

    router.push(newPath);
  };

  return { switchLocale };
};
