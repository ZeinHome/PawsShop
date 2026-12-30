"use client";

import { useSearchParams } from "next/navigation";

export const useFilters = () => {
  const params = useSearchParams();

  function setMany(changes) {
    // Read the latest URL so quick successive selections don't overwrite each other.
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(changes)) {
      url.searchParams.delete(key);
      const values = Array.isArray(value) ? value : [value];
      for (const item of values) {
        if (item != null && item !== "") url.searchParams.append(key, item);
      }
    }
    if (url.href !== window.location.href) {
      window.history.replaceState(null, "", url);
    }
  }

  return { params, setMany };
};
