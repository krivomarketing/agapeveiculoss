"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CARS } from "@/lib/data";

type Ctx = {
  favs: Set<number>;
  toggleFav: (id: number) => void;
  shots: Record<number, string>;
  setShots: (s: Record<number, string>) => void;
  simCar: number;
  setSimCar: (id: number) => void;
};

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp fora do AppProvider");
  return c;
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [favs, setFavs] = useState<Set<number>>(new Set());
  const [shots, setShots] = useState<Record<number, string>>({});
  const [simCar, setSimCar] = useState(CARS[0].id);

  useEffect(() => {
    try {
      setFavs(new Set(JSON.parse(localStorage.getItem("favs") || "[]")));
    } catch {}
  }, []);

  const toggleFav = useCallback((id: number) => {
    setFavs((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      try { localStorage.setItem("favs", JSON.stringify([...next])); } catch {}
      return next;
    });
  }, []);

  const value = useMemo(() => ({ favs, toggleFav, shots, setShots, simCar, setSimCar }), [favs, toggleFav, shots, simCar]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
