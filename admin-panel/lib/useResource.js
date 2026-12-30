import { useState, useEffect } from "react";

// Loaders are stable module-level functions. Ignore results from a previous route or retry.
export default function useResource(load, message, id) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    let current = true;
    load(id)
      .then((data) => {
        if (current) setResult({ id, data });
      })
      .catch(() => {
        if (current) setResult({ id, error: message });
      });
    return () => {
      current = false;
    };
  }, [load, id, message, attempt]);
  return {
    ...(result?.id === id ? result : null),
    loading: !result || result.id !== id,
    retry() {
      setResult(null);
      setAttempt((n) => n + 1);
    },
    update(fn) {
      setResult((prev) => ({ ...prev, data: fn(prev.data) }));
    },
  };
}
