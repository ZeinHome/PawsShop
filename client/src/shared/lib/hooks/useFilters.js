"use client";

import {
  useRouter,
  useSearchParams,
  usePathname,
} from "next/navigation";

export const useFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const get = (key) => searchParams.get(key);

  const updateParams = (params) => {
    const query = params.toString();
    const url = query
      ? `${pathname}?${query}`
      : pathname;

    router.replace(url);
  };

  const set = (key, value) => {
    const params = new URLSearchParams(
      searchParams.toString(),
    );

    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    updateParams(params);
  };

  const setMany = (entries) => {
    const params = new URLSearchParams(
      searchParams.toString(),
    );

    Object.entries(entries).forEach(
      ([key, value]) => {
        if (!value || value === "all") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      },
    );

    updateParams(params);
  };

  return { get, set, setMany };
};
