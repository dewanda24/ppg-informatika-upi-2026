"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  CalendarDays,
  Clock,
  MapPin,
  User,
  Megaphone,
  ExternalLink,
  Lock,
  Unlock,
  ArrowRight,
  BookOpen,
  BookCheck,
  FolderLock,
  Loader2,
  Shuffle,
  ChevronDown,
} from "lucide-react";
import { FadeIn, PageHeader } from "./MotionPrimitives";
import { GroupedQuickLinks } from "./ImportantLinksDirectory";
import { LmsTaskTracker, LMS_COURSES, RUANG_GTK_URL } from "./LmsTaskTracker";
import {
  AcademicCalendarWidget,
  WEEK_RANGES,
  toIsoDate,
} from "./AcademicCalendarWidget";
import { ClassSpinnerTool } from "./ClassSpinnerTool";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { usePreferredRombel } from "@/lib/rombel-pref";
import type {
  AcademicAnnouncement,
  AcademicSchedule,
  DayOfWeek,
  Member,
  PplSchool,
  Rombel,
} from "@/types/database";

const DAYS_ORDER: DayOfWeek[] = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

type AcademicTab = "jadwal" | "lms" | "kalender" | "spinner";

function resolveTab(raw?: string): AcademicTab {
  if (raw === "lms" || raw === "kalender" || raw === "spinner") return raw;
  return "jadwal";
}

export function AcademicClient({
  schedules,
  announcements,
  members,
  schools,
  initialTab,
}: {
  schedules: AcademicSchedule[];
  announcements: AcademicAnnouncement[];
  members: Member[];
  schools: PplSchool[];
  initialTab?: string;
}) {
  const [activeTab, setActiveTab] = useState<AcademicTab>(() =>
    resolveTab(initialTab)
  );
  const [selectedRombel, setSelectedRombel] = usePreferredRombel("A");
  const [showOlderAnnouncements, setShowOlderAnnouncements] = useState(false);

  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [internalLinks, setInternalLinks] = useState<AcademicAnnouncement[]>(() =>
    announcements.filter((a) => a.is_internal)
  );
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");

  const activeWeekLabel = useMemo(() => {
    const now = new Date();
    const iso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
    const found = WEEK_RANGES.find((w) => iso >= w.start && iso <= w.end);
    return found
      ? `Pekan ${found.week} • ${found.summary}`
      : "Hub Informasi Semester 1";
  }, []);

  const rombelSchedules = schedules.filter((s) => s.rombel === selectedRombel);
  const groupedByDay = DAYS_ORDER.map((day) => ({
    day,
    items: rombelSchedules.filter((s) => s.day_of_week === day),
  })).filter((g) => g.items.length > 0);

  const infoList = announcements.filter(
    (a) => a.category === "Pengumuman" && !a.is_internal
  );
  const primaryAnnouncements = infoList.slice(0, 3);
  const archivedAnnouncements = infoList.slice(3);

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

  const renderAnnouncementCard = (info: AcademicAnnouncement) => {
    const cleanUrl = info.url?.trim() || "";
    const showLink = cleanUrl.length > 0 && cleanUrl !== "/academic";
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
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line text-justify">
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
  };

  const tabs: {
    id: AcademicTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "jadwal", label: "Jadwal & Info", icon: Calendar },
    { id: "lms", label: "Tugas LMS", icon: BookCheck },
    { id: "kalender", label: "Kalender", icon: CalendarDays },
    { id: "spinner", label: "Spinner Kelas", icon: Shuffle },
  ];

  return (
    <div>
      <PageHeader
        badge={activeWeekLabel}
        title="Info Akademik & Jadwal Kuliah"
        description="Pusat rujukan jadwal mingguan, tracker tugas LMS, kalender Semester 1, pengumuman, dan utilitas kelas PPG UPI."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Clean 4-Tab Navigation */}
        <div className="flex justify-center">
          <div className="inline-flex flex-wrap justify-center gap-1 p-1.5 rounded-2xl bg-slate-200/75 dark:bg-slate-800/80">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="academic-main-tab"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-upi-600 shadow-sm"
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================
            TAB 1: JADWAL & INFO
        ============================================================ */}
        {activeTab === "jadwal" && (
          <div className="space-y-14">
            {/* Jadwal Mingguan */}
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

              {/* Info Kuliah Pendukung (3 MK Asinkron di LMS) */}
              <div className="mt-8 glass-card rounded-2xl p-5 sm:p-6 border border-teal-200/70 dark:border-teal-800/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300">
                        Asinkron LMS • Kelas A &amp; B
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        Tanpa jadwal tatap muka
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
                      3 Mata Kuliah Pendukung Semester 1
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Selain 5 mata kuliah inti di atas, terdapat 3 mata kuliah pendukung yang dikerjakan mandiri melalui LMS Ruang GTK.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("lms")}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white transition-colors self-start sm:self-center"
                  >
                    <span>Pantau di Tracker LMS</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {LMS_COURSES.filter((c) => c.isSupport).map((course) => {
                    const directUrl = course.lmsUrlShared
                      ? course.lmsUrlShared
                      : selectedRombel === "A" && course.lmsUrlA
                      ? course.lmsUrlA
                      : RUANG_GTK_URL;

                    return (
                      <div
                        key={course.code}
                        className="rounded-xl p-4 bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="font-bold text-teal-700 dark:text-teal-400">
                              {course.code}
                            </span>
                            <span className="text-slate-400">
                              {course.items.length} item
                            </span>
                          </div>
                          <h4 className="mt-1 font-bold text-sm text-slate-900 dark:text-white leading-snug">
                            {course.name}
                          </h4>
                          {course.periodRange && (
                            <p className="mt-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              {course.periodRange}
                            </p>
                          )}
                        </div>
                        <a
                          href={directUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 dark:bg-slate-800 dark:hover:bg-teal-950/60 dark:text-slate-200 dark:hover:text-teal-300 transition-colors"
                        >
                          <span>Buka LMS</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Pengumuman & Tautan Penting */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                    Informasi Terkini
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                    Papan Pengumuman
                  </h2>
                </div>

                {primaryAnnouncements.length === 0 ? (
                  <div className="glass-card rounded-2xl p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    Belum ada pengumuman terbaru saat ini.
                  </div>
                ) : (
                  <>
                    {primaryAnnouncements.map(renderAnnouncementCard)}
                    {archivedAnnouncements.length > 0 && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setShowOlderAnnouncements((v) => !v)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-upi-600 dark:text-slate-400 dark:hover:text-upi-400 transition-colors"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              showOlderAnnouncements ? "rotate-180" : ""
                            }`}
                          />
                          <span>
                            {showOlderAnnouncements
                              ? "Sembunyikan arsip pengumuman"
                              : `Lihat arsip pengumuman (${archivedAnnouncements.length})`}
                          </span>
                        </button>
                        {showOlderAnnouncements && (
                          <div className="mt-3 space-y-4">
                            {archivedAnnouncements.map(renderAnnouncementCard)}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-tech-600 dark:text-tech-400">
                    Akses Cepat
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                    Tautan Penting
                  </h2>
                </div>

                <GroupedQuickLinks links={publicQuickLinks} />

                {!unlocked ? (
                  <form
                    onSubmit={handleUnlock}
                    className="rounded-2xl border border-dashed border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20 p-5"
                  >
                    <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 dark:text-amber-200">
                      <FolderLock className="w-4 h-4 text-amber-600" />
                      <span>Drive Dokumentasi &amp; Arsip Internal Kelas</span>
                    </div>
                    <p className="mt-1.5 text-xs text-amber-800/90 dark:text-amber-300/80 leading-relaxed text-justify">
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
          </div>
        )}

        {/* ============================================================
            TAB 2: TUGAS LMS
        ============================================================ */}
        {activeTab === "lms" && <LmsTaskTracker />}

        {/* ============================================================
            TAB 3: KALENDER SEMESTER 1
        ============================================================ */}
        {activeTab === "kalender" && <AcademicCalendarWidget />}

        {/* ============================================================
            TAB 4: SPINNER KELAS
        ============================================================ */}
        {activeTab === "spinner" && (
          <ClassSpinnerTool members={members} schools={schools} />
        )}
      </section>
    </div>
  );
}
