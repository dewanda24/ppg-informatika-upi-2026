"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Megaphone,
  ExternalLink,
  Lock,
  Unlock,
  CheckCircle2,
  CircleDashed,
  ArrowRight,
  BookOpen,
  FolderLock,
  Loader2,
} from "lucide-react";
import { FadeIn, PageHeader } from "./MotionPrimitives";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  AcademicAnnouncement,
  AcademicSchedule,
  DayOfWeek,
  Rombel,
  TimelineEvent,
} from "@/types/database";

const DAYS_ORDER: DayOfWeek[] = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function AcademicClient({
  schedules,
  announcements,
  timeline,
}: {
  schedules: AcademicSchedule[];
  announcements: AcademicAnnouncement[];
  timeline: TimelineEvent[];
}) {
  const [selectedRombel, setSelectedRombel] = useState<Rombel>("A");
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [internalLinks, setInternalLinks] = useState<AcademicAnnouncement[]>(() =>
    announcements.filter((a) => a.is_internal)
  );
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");

  const rombelSchedules = schedules.filter((s) => s.rombel === selectedRombel);
  const groupedByDay = DAYS_ORDER.map((day) => ({
    day,
    items: rombelSchedules.filter((s) => s.day_of_week === day),
  })).filter((g) => g.items.length > 0);

  const infoList = announcements.filter(
    (a) => a.category === "Pengumuman" && !a.is_internal
  );
  const publicQuickLinks = announcements.filter(
    (a) => a.category === "Tautan Penting" && !a.is_internal
  );

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError("");
    setUnlocking(true);

    try {
      if (!isSupabaseConfigured()) {
        if (codeInput.trim().toLowerCase() === "ppg-upi-g2") {
          setUnlocked(true);
        } else {
          setCodeError(
            "Kode akses tidak cocok. Silakan cek kode angkatan di grup kelas."
          );
        }
        return;
      }

      const supabase = createClient()!;
      const { data, error } = await supabase.rpc("get_internal_announcements", {
        p_code: codeInput.trim(),
      });

      if (error) {
        setCodeError(
          "Kode akses tidak cocok. Silakan cek kode angkatan di grup kelas."
        );
        return;
      }

      setInternalLinks((data as AcademicAnnouncement[]) || []);
      setUnlocked(true);
    } catch {
      setCodeError("Gagal memverifikasi kode akses. Coba lagi.");
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div>
      <PageHeader
        badge="Hub Informasi Semester 1 • Kelas A & B"
        title="Info Akademik & Jadwal Kuliah"
        description="Pusat rujukan cepat jadwal perkuliahan Kelas A & Kelas B, tahapan akademik 2 semester, papan pengumuman, serta tautan resmi PPG UPI."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* ============================================================
            1. JADWAL KULIAH ROMBEL A & B
        ============================================================ */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                Jadwal Mingguan
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Jadwal Perkuliahan Semester 1
              </h2>
            </div>

            {/* Animated Sliding Pill Switcher */}
            <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 self-start">
              {(["A", "B"] as Rombel[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedRombel(r)}
                  className={`relative px-5 py-2 rounded-lg text-sm font-bold transition-colors ${
                    selectedRombel === r
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {selectedRombel === r && (
                    <motion.span
                      layoutId="academic-rombel-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-upi-600 shadow-sm -z-0"
                    />
                  )}
                  <span className="relative z-10">Kelas {r}</span>
                </button>
              ))}
            </div>
          </div>

          {groupedByDay.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Jadwal Kelas {selectedRombel} belum diinput.
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Admin dapat menambahkan jadwal kuliah dengan mudah melalui panel /admin.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {groupedByDay.map(({ day, items }) => (
                <FadeIn key={`${selectedRombel}-${day}`}>
                  <div className="glass-card rounded-2xl overflow-hidden h-full">
                    <div className="px-5 py-3.5 bg-gradient-to-r from-upi-600 to-tech-600 text-white flex items-center justify-between">
                      <span className="font-bold text-sm flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {day}
                      </span>
                      <span className="text-xs font-mono bg-white/15 px-2.5 py-0.5 rounded-full">
                        Kelas {selectedRombel} • {items.length} Matkul
                      </span>
                    </div>
                    <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                      {items.map((item) => (
                        <div key={item.id} className="p-5">
                          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-upi-600 dark:text-upi-400 mb-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {item.start_time} – {item.end_time} WIB
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900 dark:text-white text-base">
                            {item.course_name}
                          </h3>
                          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-tech-500" />
                              {item.lecturer}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-upi-500" />
                              {item.room}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          )}
        </div>

        {/* ============================================================
            2. PENGUMUMAN & TAUTAN PENTING (DENGAN KUNCI INTERNAL)
        ============================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Pengumuman */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                Informasi Terkini
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Papan Pengumuman
              </h2>
            </div>

            {infoList.length === 0 ? (
              <div className="glass-card rounded-2xl p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Belum ada pengumuman terbaru saat ini.
              </div>
            ) : (
              infoList.map((info) => {
                const cleanUrl = info.url?.trim() || "";
                const showLink =
                  cleanUrl.length > 0 && cleanUrl !== "/academic";
                const isExternal = /^https?:\/\//i.test(cleanUrl);

                return (
                  <div
                    key={info.id}
                    className="glass-card rounded-2xl p-5 hover:border-upi-300 dark:hover:border-upi-700 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-upi-50 text-upi-700 dark:bg-upi-950/60 dark:text-upi-300">
                        <Megaphone className="w-3 h-3" />
                        {info.is_pinned ? "Penting" : "Pengumuman"}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white">
                      {info.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {info.content}
                    </p>
                    {showLink &&
                      (isExternal ? (
                        <a
                          href={cleanUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-upi-600 dark:text-upi-400 hover:underline"
                        >
                          <span>Selengkapnya</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link
                          href={cleanUrl}
                          className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-upi-600 dark:text-upi-400 hover:underline"
                        >
                          <span>Selengkapnya</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ))}
                  </div>
                );
              })
            )}
          </div>

          {/* Tautan Penting */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-tech-600 dark:text-tech-400">
                Akses Cepat
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Tautan Penting
              </h2>
            </div>

            <div className="space-y-3">
              {publicQuickLinks.length === 0 ? (
                <div className="glass-card rounded-2xl p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                  Tautan penting akan segera ditambahkan.
                </div>
              ) : (
                publicQuickLinks.map((linkItem) => (
                  <div
                    key={linkItem.id}
                    className="glass-card rounded-2xl p-4 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                        {linkItem.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {linkItem.content}
                      </p>
                    </div>

                    {linkItem.url && (
                      <a
                        href={linkItem.url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-tech-50 text-tech-600 hover:bg-tech-100 dark:bg-tech-950/70 dark:text-tech-300 transition-colors"
                        title="Buka tautan"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Internal Drive Links Section (Terproteksi Server-Side RLS + RPC) */}
            {!unlocked ? (
              <form
                onSubmit={handleUnlock}
                className="rounded-2xl border border-dashed border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20 p-5"
              >
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 dark:text-amber-200">
                  <FolderLock className="w-4 h-4 text-amber-600" />
                  <span>Drive Dokumentasi &amp; Arsip Internal Kelas</span>
                </div>
                <p className="mt-1.5 text-xs text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
                  Tautan Google Drive kelas disembunyikan dari publik demi menjaga privasi
                  materi &amp; dokumentasi. Masukkan <strong>Kode Akses Angkatan</strong>{" "}
                  untuk membukanya.
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    type="password"
                    required
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Kode akses angkatan..."
                    className="flex-1 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="submit"
                    disabled={unlocking}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white transition-colors"
                  >
                    {unlocking ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    <span>Buka</span>
                  </button>
                </div>
                {codeError && (
                  <p className="mt-2 text-[11px] text-red-600 dark:text-red-400">
                    {codeError}
                  </p>
                )}
              </form>
            ) : (
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                    <Unlock className="w-3.5 h-3.5" />
                    Tautan Internal Terbuka ({internalLinks.length})
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                    Khusus Anggota • Jangan disebar
                  </span>
                </div>

                <div className="space-y-2.5">
                  {internalLinks.map((linkItem) => (
                    <div
                      key={linkItem.id}
                      className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                          {linkItem.title}
                        </h4>
                        <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                          {linkItem.content}
                        </p>
                      </div>
                      {linkItem.url && (
                        <a
                          href={linkItem.url}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 transition-colors"
                          title="Buka folder Drive"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-800/50 text-[11px] text-emerald-900/80 dark:text-emerald-300/80 leading-relaxed">
                  <strong>Aturan singkat Drive:</strong> Upload sesuai folder • 1 acara = 1
                  folder diawali tanggal (misal <code>2026-12-10 - Tahura</code>) • Jangan
                  hapus/pindahkan file orang lain • Folder 01, 05, 06 bersifat private
                  (minta akses ke tim dokumentasi).
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================
            3. RINGKASAN KALENDER & TAHAPAN AKADEMIK
        ============================================================ */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-tech-600 dark:text-tech-400">
                Kalender Program
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Ringkasan Tahapan Akademik (2026–2027)
              </h2>
            </div>
            <Link
              href="/journey"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-upi-600 dark:text-upi-400 hover:underline"
            >
              <span>Lihat Timeline Visual</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {timeline.map((ev) => {
              const isOngoing = ev.status === "ongoing";
              const isCompleted = ev.status === "completed";
              return (
                <div
                  key={ev.id}
                  className={`rounded-2xl p-4 border ${
                    isOngoing
                      ? "bg-upi-50/60 dark:bg-upi-950/30 border-upi-300 dark:border-upi-700"
                      : "glass-card"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-slate-500 dark:text-slate-400">
                      {ev.event_date}
                    </span>
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : isOngoing ? (
                      <Clock className="w-4 h-4 text-upi-600 animate-pulse" />
                    ) : (
                      <CircleDashed className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <h3 className="mt-2 font-bold text-sm text-slate-900 dark:text-white">
                    {ev.title}
                  </h3>
                  <p className="mt-1 text-[11px] font-mono text-tech-600 dark:text-tech-400">
                    {ev.phase} •{" "}
                    {isCompleted
                      ? "Selesai"
                      : isOngoing
                      ? "Berlangsung"
                      : "Akan Ditempuh"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
