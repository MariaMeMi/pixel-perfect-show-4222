import AsyncStorage from "@react-native-async-storage/async-storage";
import { useGlobalSearchParams } from "expo-router";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { buildSampleState, readSampleParam, SAMPLE_PARAM } from "./sample-data";
import { emptyState, type Period, periodForHour, type SkinState } from "./skin";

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
  // A new person starts with nothing in the app; what was saved replaces this a moment later.
  const [state, setState] = useState<SkinState>(emptyState);
  const [period, setPeriod] = useState<Period>(() => periodForHour(new Date().getHours()));
  // Store-screenshot mode: made-up records in memory stand in for what is saved, and nothing is written.
  const sampleParam = useGlobalSearchParams()[SAMPLE_PARAM];
  const [sample, setSample] = useState<SkinState | null>(null);
  const sampleOn = useRef(false);
  useEffect(() => {
    const on = readSampleParam(sampleParam);
    if (on === sampleOn.current) return;
    sampleOn.current = on;
    setSample(on ? buildSampleState(new Date()) : null);
  }, [sampleParam]);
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
    if (sampleOn.current) {
      setSample((current) => (current ? change(current) : current));
      return;
    }
    if (!loaded.current) early.current.push(change);
    setState((current) => {
      const next = change(current);
      if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ state: sample ?? state, update, period, setPeriod, ready }),
    [sample, state, update, period, ready],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
