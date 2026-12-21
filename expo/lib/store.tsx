import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { type Period, periodForHour, sampleState, type SkinState } from "./skin";

const KEY = "roseaskin.state.v1";

interface Store {
  state: SkinState;
  /** Applies a change and saves it on the phone. */
  update: (change: (state: SkinState) => SkinState) => void;
  /** The routine Today shows: morning or evening. */
  period: Period;
  setPeriod: (period: Period) => void;
  /** False until what was saved on the phone has been read. */
  ready: boolean;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  // The first frame draws the example data; what was saved replaces it a moment later.
  const [state, setState] = useState<SkinState>(() => sampleState(new Date()));
  const [period, setPeriod] = useState<Period>(() => periodForHour(new Date().getHours()));
  const loaded = useRef(false);
  const [ready, setReady] = useState(false);
  // Changes made before storage answered are kept and applied on top of what was saved.
  const early = useRef<((state: SkinState) => SkinState)[]>([]);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (cancelled) return;
        let saved: SkinState | null = null;
        if (raw) {
          try {
            saved = JSON.parse(raw) as SkinState;
          } catch {
            saved = null;
          }
        }
        loaded.current = true;
        if (saved) {
          const next = early.current.reduce((s, change) => change(s), saved);
          setState(next);
          if (early.current.length > 0) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
        }
        early.current = [];
        setReady(true);
      })
      .catch(() => {
        loaded.current = true;
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback((change: (state: SkinState) => SkinState) => {
    if (!loaded.current) early.current.push(change);
    setState((current) => {
      const next = change(current);
      if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(() => ({ state, update, period, setPeriod, ready }), [state, update, period, ready]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
