import { useEffect, useState } from "react";
import { getCategories } from "@shared/api/categoriesApi";

export function useCategories() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getCategories()
      .then((items) => {
        if (active) setData(items);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  return {
    categories: data ?? [],
    loading: !data && !failed,
    failed,
    retry() {
      setFailed(false);
      setAttempt((n) => n + 1);
    },
  };
}
