"use client";

import { useCallback, useEffect, useState } from "react";
import type { Rombel } from "@/types/database";

const STORAGE_KEY = "syntax26_preferred_rombel";
const SYNC_EVENT = "syntax26-rombel-change";

export function usePreferredRombel(defaultRombel: Rombel = "A") {
  const [rombel, setRombelState] = useState<Rombel>(defaultRombel);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "A" || saved === "B") {
        setRombelState(saved);
      }
    } catch {
      // ignore storage errors
    }

    const onSync = (e: Event) => {
      const val = (e as CustomEvent<Rombel>).detail;
      if (val === "A" || val === "B") {
        setRombelState(val);
      }
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, []);

  const setRombel = useCallback((next: Rombel) => {
    setRombelState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(new CustomEvent<Rombel>(SYNC_EVENT, { detail: next }));
    } catch {
      // ignore storage errors
    }
  }, []);

  return [rombel, setRombel] as const;
}

/**
 * Mengembalikan preferensi kelas hanya jika pengguna pernah memilihnya secara eksplisit.
 * `null` berarti pengunjung baru / Dosen / Tamu belum memilih Kelas A atau B.
 */
export function useExplicitRombelPreference(): Rombel | null {
  const [rombel, setRombel] = useState<Rombel | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "A" || saved === "B") {
        setRombel(saved);
      }
    } catch {
      // ignore storage errors
    }

    const onSync = (e: Event) => {
      const val = (e as CustomEvent<Rombel>).detail;
      if (val === "A" || val === "B") {
        setRombel(val);
      }
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, []);

  return rombel;
}
