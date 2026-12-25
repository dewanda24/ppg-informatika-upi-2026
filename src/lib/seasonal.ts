"use client";

import { useCallback, useEffect, useState } from "react";

export type SeasonMode = "christmas" | "newyear" | "off";

export interface SeasonScheduleInfo {
  mode: SeasonMode;
  isEveOrDay: boolean;
  isNewYearReached: boolean;
  year: number;
  nextYear: number;
  targetTimestamp: number;
  preview: boolean;
}

const PREF_STORAGE_KEY = "syntax26-seasonal-fx";
const SYNC_EVENT = "syntax26-seasonal-fx-change";
export const CELEBRATE_EVENT = "syntax26-celebrate";

function getJakartaDateParts(date: Date): {
  year: number;
  month: number;
  day: number;
} {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(date);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return {
      year: Number(map.year) || date.getFullYear(),
      month: Number(map.month) || date.getMonth() + 1,
      day: Number(map.day) || date.getDate(),
    };
  } catch {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  }
}

export function resolveSeasonInfo(now: Date = new Date()): SeasonScheduleInfo {
  const { year, month, day } = getJakartaDateParts(now);

  // Allow quick preview via URL query parameter (?season=christmas|newyear|eve|off)
  let previewParam: string | null = null;
  if (typeof window !== "undefined") {
    try {
      const sp = new URLSearchParams(window.location.search);
      previewParam = sp.get("season")?.toLowerCase() ?? null;
    } catch {
      previewParam = null;
    }
  }

  const upcomingYear = month === 1 && day <= 15 ? year : year + 1;
  const targetTimestamp = new Date(`${upcomingYear}-01-01T00:00:00+07:00`).getTime();

  if (previewParam === "christmas" || previewParam === "natal") {
    return {
      mode: "christmas",
      isEveOrDay: false,
      isNewYearReached: false,
      year,
      nextYear: upcomingYear,
      targetTimestamp,
      preview: true,
    };
  }
  if (previewParam === "newyear" || previewParam === "tahunbaru") {
    return {
      mode: "newyear",
      isEveOrDay: false,
      isNewYearReached: false,
      year,
      nextYear: upcomingYear,
      targetTimestamp,
      preview: true,
    };
  }
  if (previewParam === "eve") {
    return {
      mode: "newyear",
      isEveOrDay: true,
      isNewYearReached: false,
      year,
      nextYear: upcomingYear,
      targetTimestamp,
      preview: true,
    };
  }
  if (previewParam === "newyear-day" || previewParam === "2027") {
    return {
      mode: "newyear",
      isEveOrDay: true,
      isNewYearReached: true,
      year: upcomingYear,
      nextYear: upcomingYear,
      targetTimestamp,
      preview: true,
    };
  }
  if (previewParam === "off") {
    return {
      mode: "off",
      isEveOrDay: false,
      isNewYearReached: false,
      year,
      nextYear: upcomingYear,
      targetTimestamp,
      preview: true,
    };
  }

  // Christmas vibes: Dec 20 – Dec 26 (WIB)
  if (month === 12 && day >= 20 && day <= 26) {
    return {
      mode: "christmas",
      isEveOrDay: false,
      isNewYearReached: false,
      year,
      nextYear: year + 1,
      targetTimestamp,
      preview: false,
    };
  }

  // New Year countdown & celebration: Dec 27 – Dec 31 & Jan 1 – Jan 3 (WIB)
  if (month === 12 && day >= 27) {
    return {
      mode: "newyear",
      isEveOrDay: day === 31,
      isNewYearReached: false,
      year,
      nextYear: year + 1,
      targetTimestamp,
      preview: false,
    };
  }
  if (month === 1 && day <= 3) {
    return {
      mode: "newyear",
      isEveOrDay: day === 1,
      isNewYearReached: true,
      year,
      nextYear: year,
      targetTimestamp,
      preview: false,
    };
  }

  return {
    mode: "off",
    isEveOrDay: false,
    isNewYearReached: false,
    year,
    nextYear: upcomingYear,
    targetTimestamp,
    preview: false,
  };
}

function readUserPreference(): boolean {
  try {
    return window.localStorage.getItem(PREF_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

function writeUserPreference(enabled: boolean) {
  try {
    window.localStorage.setItem(PREF_STORAGE_KEY, enabled ? "on" : "off");
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function triggerSeasonalCelebrate() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CELEBRATE_EVENT));
}

export function useSeasonalState() {
  const [mounted, setMounted] = useState(false);
  const [info, setInfo] = useState<SeasonScheduleInfo>({
    mode: "off",
    isEveOrDay: false,
    isNewYearReached: false,
    year: 2026,
    nextYear: 2027,
    targetTimestamp: 0,
    preview: false,
  });
  const [userEnabled, setUserEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setMounted(true);
    setInfo(resolveSeasonInfo());
    setUserEnabled(readUserPreference());

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(Boolean(mq?.matches));
    updateMotion();
    mq?.addEventListener?.("change", updateMotion);

    const onSync = () => setUserEnabled(readUserPreference());
    window.addEventListener(SYNC_EVENT, onSync);

    const interval = window.setInterval(() => {
      setInfo(resolveSeasonInfo());
    }, 60_000);

    return () => {
      mq?.removeEventListener?.("change", updateMotion);
      window.removeEventListener(SYNC_EVENT, onSync);
      window.clearInterval(interval);
    };
  }, []);

  const toggle = useCallback(() => {
    const next = !readUserPreference();
    setUserEnabled(next);
    writeUserPreference(next);
  }, []);

  const isSeasonActive = mounted && info.mode !== "off";
  const enabled = isSeasonActive && userEnabled;

  return {
    mounted,
    mode: mounted ? info.mode : "off",
    isSeasonActive,
    enabled,
    userEnabled,
    reducedMotion,
    isEveOrDay: info.isEveOrDay,
    isNewYearReached: info.isNewYearReached,
    year: info.year,
    nextYear: info.nextYear,
    targetTimestamp: info.targetTimestamp,
    toggle,
    celebrate: triggerSeasonalCelebrate,
  };
}
