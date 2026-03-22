"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

const MAX = 4;

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [ids, setIds] = useState([]);

  const toggle = useCallback((productId) => {
    const s = String(productId);
    setIds((prev) => {
      if (prev.includes(s)) return prev.filter((x) => x !== s);
      if (prev.length >= MAX) return prev;
      return [...prev, s];
    });
  }, []);

  const has = useCallback((productId) => ids.includes(String(productId)), [ids]);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(
    () => ({
      ids,
      toggle,
      has,
      clear,
      max: MAX,
      count: ids.length,
    }),
    [ids, toggle, has, clear]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within CompareProvider");
  return ctx;
}
