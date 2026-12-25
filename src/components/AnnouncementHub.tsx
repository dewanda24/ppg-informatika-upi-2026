"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Megaphone,
  Play,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import {
  formatCountdownLabel,
  formatIndonesianDateTime,
  getAnnouncementDismissKey,
  getAnnouncementDisplayMode,
  getAnnouncementMediaType,
  getAnnouncementPopupStyle,
  getAnnouncementTargetRombel,
  isAnnouncementLiveHighlight,
  isExternalHref,
  isSafeHref,
  matchesPreferredRombel,
  parseVideoUrl,
} from "@/lib/announcements";
import { useExplicitRombelPreference } from "@/lib/rombel-pref";
import type { AcademicAnnouncement } from "@/types/database";

const DISMISS_STORAGE_KEY = "syntax26_dismissed_notices_v1";
const OPEN_EVENT = "syntax26-open-notices";
const DISMISS_SYNC_EVENT = "syntax26-notices-dismissed";

function readDismissedKeys(): Set<string> {
  try {
    const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((x): x is string => typeof x === "string"));
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

function persistDismissedKeys(keys: Set<string>) {
  try {
    const trimmed = Array.from(keys).slice(-100);
    localStorage.setItem(DISMISS_STORAGE_KEY, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent(DISMISS_SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function triggerOpenNotices(focusId?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ focusId?: string }>(OPEN_EVENT, { detail: { focusId } })
  );
}

function useActiveNoticesState(notices: AcademicAnnouncement[]) {
  const preferredRombel = useExplicitRombelPreference();
  const [mounted, setMounted] = useState(false);
  const [nowMs, setNowMs] = useState<number>(0);
  const [dismissed, setDismissed] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setMounted(true);
    setNowMs(Date.now());
    setDismissed(readDismissedKeys());

    const onSync = () => setDismissed(readDismissedKeys());
    window.addEventListener(DISMISS_SYNC_EVENT, onSync);
    const interval = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => {
      window.removeEventListener(DISMISS_SYNC_EVENT, onSync);
      window.clearInterval(interval);
    };
  }, []);

  const liveAll = useMemo(() => {
    if (!mounted) return [];
    return notices.filter(
      (n) =>
        isAnnouncementLiveHighlight(n, nowMs) &&
        (preferredRombel === null || matchesPreferredRombel(n, preferredRombel))
    );
  }, [mounted, notices, nowMs, preferredRombel]);

  const activePopups = useMemo(
    () => liveAll.filter((n) => getAnnouncementDisplayMode(n) === "popup"),
    [liveAll]
  );

  const activeBanners = useMemo(
    () => liveAll.filter((n) => getAnnouncementDisplayMode(n) === "banner"),
    [liveAll]
  );

  const unseenCount = useMemo(
    () =>
      liveAll.filter((n) => !dismissed.has(getAnnouncementDismissKey(n))).length,
    [liveAll, dismissed]
  );

  const dismissOne = useCallback((notice: AcademicAnnouncement) => {
    const next = readDismissedKeys();
    next.add(getAnnouncementDismissKey(notice));
    setDismissed(next);
    persistDismissedKeys(next);
  }, []);

  const dismissMany = useCallback((items: AcademicAnnouncement[]) => {
    const next = readDismissedKeys();
    for (const item of items) {
      next.add(getAnnouncementDismissKey(item));
    }
    setDismissed(next);
    persistDismissedKeys(next);
  }, []);

  return {
    mounted,
    nowMs,
    preferredRombel,
    dismissed,
    liveAll,
    activePopups,
    activeBanners,
    unseenCount,
    dismissOne,
    dismissMany,
  };
}

export function NoticeBellButton({
  notices,
}: {
  notices: AcademicAnnouncement[];
}) {
  const { mounted, liveAll, unseenCount } = useActiveNoticesState(notices);
  const totalLive = liveAll.length;

  return (
    <button
      type="button"
      onClick={() => triggerOpenNotices()}
      aria-label={
        totalLive > 0
          ? `Pemberitahuan aktif (${totalLive})`
          : "Pemberitahuan"
      }
      title={
        totalLive > 0
          ? `${totalLive} info aktif${unseenCount > 0 ? ` (${unseenCount} baru)` : ""}`
          : "Tidak ada pengumuman pop-up aktif"
      }
      className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
    >
      <Bell className="w-4 h-4" />
      {mounted && unseenCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-upi-600 text-white text-[10px] font-bold leading-4 text-center shadow-sm">
          {unseenCount > 9 ? "9+" : unseenCount}
        </span>
      )}
      {mounted && unseenCount === 0 && totalLive > 0 && (
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-950" />
      )}
    </button>
  );
}

function NoticeMediaBlock({
  notice,
  reduceMotion,
}: {
  notice: AcademicAnnouncement;
  reduceMotion: boolean | null;
}) {
  const [ytPlaying, setYtPlaying] = useState(false);
  const mediaType = getAnnouncementMediaType(notice);
  const rawUrl = notice.media_url?.trim() || "";

  useEffect(() => {
    setYtPlaying(false);
  }, [notice.id, rawUrl]);

  if (mediaType === "none" || !rawUrl || !isSafeHref(rawUrl)) return null;

  if (mediaType === "image") {
    return (
      <div className="relative w-full max-h-60 overflow-hidden bg-slate-100 dark:bg-slate-950">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={rawUrl}
          alt={notice.title}
          className="w-full max-h-60 object-cover"
          loading="eager"
        />
      </div>
    );
  }

  const parsed = parseVideoUrl(rawUrl);
  if (!parsed) return null;

  if (parsed.kind === "youtube") {
    if (ytPlaying) {
      return (
        <div className="relative w-full aspect-video bg-slate-950">
          <iframe
            src={parsed.embedUrl}
            title={notice.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setYtPlaying(true)}
        className="group relative w-full aspect-video bg-slate-950 overflow-hidden block text-left"
        aria-label={`Putar video: ${notice.title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={parsed.thumbUrl}
          alt={`Thumbnail video ${notice.title}`}
          className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent flex items-center justify-center">
          <span className="w-14 h-14 rounded-full bg-upi-600/95 text-white shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Play className="w-6 h-6 ml-0.5 fill-current" />
          </span>
        </div>
        <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-950/75 text-white">
          VIDEO • KLIK UNTUK PUTAR
        </span>
      </button>
    );
  }

  return (
    <div className="relative w-full max-h-64 bg-slate-950 overflow-hidden">
      <video
        src={parsed.src}
        muted
        loop
        playsInline
        controls
        autoPlay={!reduceMotion}
        className="w-full max-h-64 object-cover"
      />
    </div>
  );
}

export function AnnouncementHub({
  notices,
}: {
  notices: AcademicAnnouncement[];
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const {
    mounted,
    nowMs,
    liveAll,
    activePopups,
    activeBanners,
    dismissed,
    dismissOne,
  } = useActiveNoticesState(notices);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalSlides, setModalSlides] = useState<AcademicAnnouncement[]>([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoOpenedOnce, setAutoOpenedOnce] = useState(false);

  const isExcludedRoute = Boolean(
    pathname?.startsWith("/admin") || pathname?.startsWith("/submit")
  );

  // Auto-open pop-up once per visit if there is an unseen active popup
  useEffect(() => {
    if (!mounted || isExcludedRoute || autoOpenedOnce) return;
    const unseenPopups = activePopups.filter(
      (p) => !dismissed.has(getAnnouncementDismissKey(p))
    );
    if (unseenPopups.length === 0) return;

    const timer = window.setTimeout(() => {
      setModalSlides(unseenPopups);
      setSlideIdx(0);
      setModalOpen(true);
      setAutoOpenedOnce(true);
    }, 550);

    return () => window.clearTimeout(timer);
  }, [mounted, isExcludedRoute, autoOpenedOnce, activePopups, dismissed]);

  // Listen to Bell button & Banner click
  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ focusId?: string }>).detail;
      const pool = liveAll.length > 0 ? liveAll : [];
      setModalSlides(pool);
      if (detail?.focusId) {
        const idx = pool.findIndex((item) => item.id === detail.focusId);
        setSlideIdx(idx >= 0 ? idx : 0);
      } else {
        setSlideIdx(0);
      }
      setModalOpen(true);
    };

    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [liveAll]);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const handleDismissCurrentSlide = useCallback(() => {
    const current = modalSlides[slideIdx];
    if (!current) {
      setModalOpen(false);
      return;
    }
    dismissOne(current);
    const remaining = modalSlides.filter((_, idx) => idx !== slideIdx);
    if (remaining.length === 0) {
      setModalOpen(false);
      setModalSlides([]);
      setSlideIdx(0);
    } else {
      setModalSlides(remaining);
      setSlideIdx((i) => Math.min(i, remaining.length - 1));
    }
  }, [dismissOne, modalSlides, slideIdx]);

  // Keyboard navigation
  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseModal();
      } else if (e.key === "ArrowRight" && modalSlides.length > 1) {
        setSlideIdx((i) => Math.min(modalSlides.length - 1, i + 1));
      } else if (e.key === "ArrowLeft" && modalSlides.length > 1) {
        setSlideIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, modalSlides.length, handleCloseModal]);

  if (!mounted || isExcludedRoute) return null;

  const visibleBanner = activeBanners.find(
    (b) => !dismissed.has(getAnnouncementDismissKey(b))
  );
  const currentSlide = modalSlides[slideIdx] || modalSlides[0] || null;
  const totalSlides = modalSlides.length;

  return (
    <>
      {/* 1. Floating Slim Banner (mis. pergeseran jam matkul) */}
      <AnimatePresence>
        {visibleBanner && !modalOpen && (
          <motion.div
            key={visibleBanner.id}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
            transition={{ duration: 0.22 }}
            className="fixed top-[72px] inset-x-0 z-40 px-3 sm:px-6 pointer-events-none"
          >
            <div className="max-w-3xl mx-auto pointer-events-auto rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-amber-300/80 dark:border-amber-700/70 shadow-lg px-3.5 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Megaphone className="w-4 h-4" />
              </div>

              <button
                type="button"
                onClick={() => triggerOpenNotices(visibleBanner.id)}
                className="flex-1 min-w-0 text-left group"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    {visibleBanner.badge_label?.trim() || "INFO PENTING"}
                  </span>
                  {getAnnouncementTargetRombel(visibleBanner) !== "ALL" && (
                    <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-tech-50 text-tech-700 dark:bg-tech-950/80 dark:text-tech-300">
                      Kelas {getAnnouncementTargetRombel(visibleBanner)}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-upi-600 dark:group-hover:text-upi-400 transition-colors mt-0.5">
                  {visibleBanner.title}
                </p>
              </button>

              <button
                type="button"
                onClick={() => triggerOpenNotices(visibleBanner.id)}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-upi-600 dark:text-upi-400 hover:underline shrink-0"
              >
                <span>Detail</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => dismissOne(visibleBanner)}
                aria-label="Tutup pemberitahuan"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Pop-Up Event Modal / Story Carousel */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModal}
            className="fixed inset-0 z-[70] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Pemberitahuan Penting"
          >
            <motion.div
              initial={
                reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }
              }
              animate={
                reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
              }
              exit={
                reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }
              }
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] flex flex-col rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
            >
              {!currentSlide ? (
                <div className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 mx-auto flex items-center justify-center">
                    <Bell className="w-6 h-6" />
                  </div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Belum Ada Pemberitahuan Aktif
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Saat ada event besar, libur nasional, atau pergeseran jadwal
                    mendadak, informasinya akan muncul di sini.
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <Link
                      href="/academic"
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
                    >
                      Buka Hub Akademik
                    </Link>
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Story Progress Bar (if > 1 slide) */}
                  {totalSlides > 1 && (
                    <div className="px-4 pt-3 pb-2 bg-slate-50/90 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800 space-y-1.5">
                      <div
                        className="grid gap-1.5"
                        style={{
                          gridTemplateColumns: `repeat(${totalSlides}, minmax(0, 1fr))`,
                        }}
                      >
                        {modalSlides.map((s, i) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSlideIdx(i)}
                            aria-label={`Lihat info ${i + 1}: ${s.title}`}
                            className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
                          >
                            <span
                              className={`block h-full rounded-full transition-all duration-300 ${
                                i <= slideIdx
                                  ? "w-full bg-upi-600"
                                  : "w-0 bg-transparent"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span>
                          Info {slideIdx + 1} dari {totalSlides}
                        </span>
                        <span className="uppercase">
                          {getAnnouncementDisplayMode(currentSlide)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Scrollable Body */}
                  <div className="overflow-y-auto flex-1">
                    {getAnnouncementPopupStyle(currentSlide) === "terminal" ? (
                      /* Style B: Status Mode (Khas Informatika) */
                      <div>
                        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                            <span className="ml-1 inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              <Terminal className="w-3 h-3" />
                              syntax26-notice.json
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCloseModal}
                            aria-label="Tutup pop-up"
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/80 dark:hover:bg-slate-800"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <NoticeMediaBlock
                          notice={currentSlide}
                          reduceMotion={reduceMotion}
                        />

                        <div className="p-5 space-y-4">
                          <div className="font-mono text-xs p-3.5 rounded-2xl bg-slate-900 dark:bg-slate-950 text-slate-200 border border-slate-800 space-y-1">
                            <div>
                              <span className="text-slate-400">status: </span>
                              <span className="text-amber-300 font-bold">
                                &quot;
                                {currentSlide.badge_label?.trim() ||
                                  "SYSTEM_NOTICE"}
                                &quot;
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400">target: </span>
                              <span className="text-emerald-300">
                                &quot;
                                {getAnnouncementTargetRombel(currentSlide) ===
                                "ALL"
                                  ? "KELAS_A_DAN_B"
                                  : `KELAS_${getAnnouncementTargetRombel(currentSlide)}`}
                                &quot;
                              </span>
                            </div>
                            {currentSlide.ends_at && (
                              <div>
                                <span className="text-slate-400">until: </span>
                                <span className="text-sky-300">
                                  &quot;
                                  {formatIndonesianDateTime(
                                    currentSlide.ends_at
                                  )}
                                  &quot;
                                </span>
                              </div>
                            )}
                          </div>

                          <div>
                            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                              {currentSlide.title}
                            </h3>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                              {currentSlide.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Style A: Event Pass (Default) */
                      <div>
                        {getAnnouncementMediaType(currentSlide) !== "none" &&
                        currentSlide.media_url &&
                        isSafeHref(currentSlide.media_url) ? (
                          <div className="relative">
                            <NoticeMediaBlock
                              notice={currentSlide}
                              reduceMotion={reduceMotion}
                            />
                            <button
                              type="button"
                              onClick={handleCloseModal}
                              aria-label="Tutup pop-up"
                              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-950/65 text-white backdrop-blur flex items-center justify-center hover:bg-slate-950/85"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="relative px-5 pt-5 pb-4 bg-gradient-to-br from-upi-600/12 via-tech-600/10 to-amber-500/10 dark:from-upi-900/40 dark:via-tech-950/50 dark:to-slate-900 border-b border-dashed border-slate-200 dark:border-slate-700/80">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-white/90 dark:bg-slate-900/90 text-upi-700 dark:text-upi-300 border border-upi-200/80 dark:border-upi-800/80">
                                  <Sparkles className="w-3 h-3" />
                                  {currentSlide.badge_label?.trim() ||
                                    "INFO PENTING"}
                                </span>
                                {getAnnouncementTargetRombel(currentSlide) !==
                                  "ALL" && (
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-[11px] font-mono font-bold bg-tech-600 text-white">
                                    Kelas{" "}
                                    {getAnnouncementTargetRombel(currentSlide)}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={handleCloseModal}
                                aria-label="Tutup pop-up"
                                className="w-8 h-8 rounded-full bg-white/80 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center shrink-0"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                            <h3 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                              {currentSlide.title}
                            </h3>
                          </div>
                        )}

                        <div className="p-5 space-y-4">
                          {getAnnouncementMediaType(currentSlide) !== "none" &&
                            currentSlide.media_url &&
                            isSafeHref(currentSlide.media_url) && (
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-upi-50 text-upi-700 dark:bg-upi-950/80 dark:text-upi-300">
                                    <Sparkles className="w-3 h-3" />
                                    {currentSlide.badge_label?.trim() ||
                                      "INFO PENTING"}
                                  </span>
                                  {getAnnouncementTargetRombel(currentSlide) !==
                                    "ALL" && (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-tech-600 text-white">
                                      Kelas{" "}
                                      {getAnnouncementTargetRombel(currentSlide)}
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                                  {currentSlide.title}
                                </h3>
                              </div>
                            )}

                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                            {currentSlide.content}
                          </p>

                          {currentSlide.ends_at && (
                            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 text-xs">
                              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                <CalendarClock className="w-4 h-4 text-upi-600 dark:text-upi-400 shrink-0" />
                                <span>
                                  Hingga{" "}
                                  <strong className="text-slate-800 dark:text-slate-100">
                                    {formatIndonesianDateTime(
                                      currentSlide.ends_at
                                    )}
                                  </strong>
                                </span>
                              </span>
                              {formatCountdownLabel(
                                currentSlide.ends_at,
                                nowMs
                              ) && (
                                <span className="font-mono font-bold text-upi-600 dark:text-upi-400 shrink-0">
                                  {formatCountdownLabel(
                                    currentSlide.ends_at,
                                    nowMs
                                  )}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer Controls */}
                  <div className="px-5 py-3.5 bg-slate-50/90 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {totalSlides > 1 && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={slideIdx === 0}
                            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                            aria-label="Info sebelumnya"
                            className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={slideIdx === totalSlides - 1}
                            onClick={() =>
                              setSlideIdx((i) => Math.min(totalSlides - 1, i + 1))
                            }
                            aria-label="Info berikutnya"
                            className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleDismissCurrentSlide}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline-offset-2 hover:underline"
                      >
                        Jangan tampilkan lagi
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {isSafeHref(currentSlide.url) &&
                        (isExternalHref(currentSlide.url!) ? (
                          <a
                            href={currentSlide.url!}
                            target="_blank"
                            rel="noreferrer"
                            onClick={handleCloseModal}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-upi-200 dark:border-upi-800 text-upi-700 dark:text-upi-300 hover:bg-upi-50 dark:hover:bg-upi-950/60"
                          >
                            <span>Buka</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <Link
                            href={currentSlide.url!}
                            onClick={handleCloseModal}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-upi-200 dark:border-upi-800 text-upi-700 dark:text-upi-300 hover:bg-upi-50 dark:hover:bg-upi-950/60"
                          >
                            <span>Selengkapnya</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        ))}

                      {slideIdx < totalSlides - 1 ? (
                        <button
                          type="button"
                          onClick={() => setSlideIdx((i) => i + 1)}
                          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
                        >
                          <span>Lanjut</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleCloseModal}
                          className="px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
                        >
                          Tutup
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
