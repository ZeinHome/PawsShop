"use client";

import { usePathname } from "next/navigation";

export const useLocale = () => {
  const pathname = usePathname();

  if (!pathname) return "uk";

  const segments = pathname.split("/");

  const locale = segments[1];

  return locale || "uk";
};
