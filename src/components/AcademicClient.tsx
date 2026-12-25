"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  CalendarDays,
  Clock,
  MapPin,
  User,
  ExternalLink,
  Lock,
  Unlock,
  BookOpen,
  FolderLock,
  Loader2,
  ChevronDown,
  Download,
  HelpCircle,
} from "lucide-react";
import { FadeIn, PageHeader } from "./MotionPrimitives";
import { GroupedQuickLinks } from "./ImportantLinksDirectory";
import { AnnouncementCard } from "./AnnouncementCard";
import {
  AcademicCalendarWidget,
  SEMESTER_MILESTONES,
  WEEK_RANGES,
  toIsoDate,
} from "./AcademicCalendarWidget";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { usePreferredRombel } from "@/lib/rombel-pref";
import { getAnnouncementScheduleState, isSafeHref } from "@/lib/announcements";
import { buildSemesterScheduleIcs, downloadIcsFile } from "@/lib/ics";
import type {
  AcademicAnnouncement,
  AcademicSchedule,
  DayOfWeek,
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

const RUANG_GTK_URL = "https://guru.kemendikdasmen.go.id/";

const SUPPORT_COURSES: {
  code: string;
  name: string;
  periodRange: string;
  lmsUrlA?: string;
  lmsUrlShared?: string;
}[] = [
  {
    code: "LKM",
    name: "Literasi Kesehatan Mental",
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/121354",
  },
  {
    code: "PPKPT",
    name: "Pencegahan & Penanganan Kekerasan di PT",
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/121356",
  },
  {
    code: "INKLUSIF",
    name: "Pendidikan Inklusif Tingkat Dasar",
    periodRange: "09 Des 2026 – 16 Apr 2027",
    lmsUrlShared: "https://lms-lti.guru.kemendikdasmen.go.id/diklat-diikuti/36099",
  },
];

type AcademicTab = "jadwal" | "kalender";

function resolveTab(raw?: string): AcademicTab {
  if (raw === "kalender") return raw;
  return "jadwal";
}

export function AcademicClient({
  schedules,
  announcements,
  initialTab,
}: {
  schedules: AcademicSchedule[];
  announcements: AcademicAnnouncement[];
  initialTab?: string;
}) {
  const [activeTab, setActiveTab] = useState<AcademicTab>(() =>
    resolveTab(initialTab)
  );
  const [selectedRombel, setSelectedRombel] = usePreferredRombel("A");
  const [showOlderAnnouncements, setShowOlderAnnouncements] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [internalLinks, setInternalLinks] = useState<AcademicAnnouncement[]>(() =>
    announcements.filter((a) => a.is_internal)
  );
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");

  const [activeWeekLabel, setActiveWeekLabel] = useState("Hub Informasi Semester 1");

  useEffect(() => {
    const now = new Date();
    const iso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
    const found = WEEK_RANGES.find((w) => iso >= w.start && iso <= w.end);
    if (found) {
      setActiveWeekLabel(`Pekan ${found.week} • ${found.summary}`);
    }
  }, []);

  const availableSemesters = useMemo(() => {
    const set = new Set<1 | 2>();
    schedules.forEach((s) => set.add(s.semester === 2 ? 2 : 1));
    const list = Array.from(set).sort((a, b) => a - b);
    return list.length > 0 ? list : ([1] as (1 | 2)[]);
  }, [schedules]);

  const [selectedSemester, setSelectedSemester] = useState<1 | 2>(
    () => availableSemesters[availableSemesters.length - 1]
  );

  const rombelSchedules = schedules.filter(
    (s) =>
      s.rombel === selectedRombel &&
      (availableSemesters.length > 1
        ? (s.semester === 2 ? 2 : 1) === selectedSemester
        : true)
  );
  const coreCourseCount = useMemo(
    () => new Set(rombelSchedules.map((s) => s.course_name.trim().toLowerCase())).size,
    [rombelSchedules]
  );
  const groupedByDay = DAYS_ORDER.map((day) => ({
    day,
    items: rombelSchedules.filter((s) => s.day_of_week === day),
  })).filter((g) => g.items.length > 0);

  const infoList = useMemo(
    () =>
      announcements.filter((a) => a.category === "Pengumuman" && !a.is_internal),
    [announcements]
  );
  const { primaryAnnouncements, archivedAnnouncements } = useMemo(() => {
    const active: AcademicAnnouncement[] = [];
    const expired: AcademicAnnouncement[] = [];
    for (const item of infoList) {
      if (
        nowMs !== null &&
        getAnnouncementScheduleState(item, nowMs) === "expired"
      ) {
        expired.push(item);
      } else {
        active.push(item);
      }
    }
    return {
      primaryAnnouncements: active.slice(0, 3),
      archivedAnnouncements: [...active.slice(3), ...expired],
    };
  }, [infoList, nowMs]);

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
            "Kode akses Drive internal tidak cocok. Cek kode khusus Drive di grup kelas."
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
          "Kode akses Drive internal tidak cocok. Cek kode khusus Drive di grup kelas."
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

  const renderAnnouncementCard = (info: AcademicAnnouncement) => (
    <AnnouncementCard
      key={info.id}
      item={info}
      variant="glass"
      hideSelfHref="/academic"
    />
  );

  const tabs: {
    id: AcademicTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "jadwal", label: "Jadwal & Info", icon: Calendar },
    { id: "kalender", label: "Kalender", icon: CalendarDays },
  ];

  return (
    <div>
      <PageHeader
        badge={activeWeekLabel}
        title="Info Akademik & Jadwal Kuliah"
        description="Pusat rujukan jadwal mingguan, kalender Semester 1, dan pengumuman PPG UPI."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Tab Navigation */}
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
                    Jadwal Perkuliahan Semester {selectedSemester}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {availableSemesters.length > 1 && (
                    <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80">
                      {availableSemesters.map((sem) => (
                        <button
                          key={sem}
                          type="button"
                          onClick={() => setSelectedSemester(sem)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                            selectedSemester === sem
                              ? "bg-tech-600 text-white shadow-sm"
                              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                          }`}
                        >
                          Sem {sem}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80">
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

                  <button
                    type="button"
                    disabled={rombelSchedules.length === 0}
                    onClick={() => {
                      const ics = buildSemesterScheduleIcs({
                        schedules: rombelSchedules,
                        rombel: selectedRombel,
                        milestones: selectedSemester === 1 ? SEMESTER_MILESTONES : [],
                      });
                      downloadIcsFile(
                        `SYNTAX26-Jadwal-Kelas-${selectedRombel}-Sem${selectedSemester}.ics`,
                        ics
                      );
                    }}
                    title={`Impor jadwal Kelas ${selectedRombel} & agenda semester ke Google/Apple Calendar`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-upi-400 hover:text-upi-600 dark:hover:text-upi-400 disabled:opacity-40 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ekspor .ics</span>
                  </button>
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
                      {coreCourseCount > 0
                        ? `Selain ${coreCourseCount} mata kuliah inti terjadwal di atas, terdapat 3 mata kuliah pendukung yang dikerjakan mandiri melalui LMS Ruang GTK.`
                        : "Selain mata kuliah inti terjadwal di atas, terdapat 3 mata kuliah pendukung yang dikerjakan mandiri melalui LMS Ruang GTK."}
                    </p>
                  </div>
                  <a
                    href={RUANG_GTK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white transition-colors self-start sm:self-center"
                  >
                    <span>Portal Ruang GTK</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {SUPPORT_COURSES.map((course) => {
                    const directUrl = course.lmsUrlShared
                      ? course.lmsUrlShared
                      : selectedRombel === "A" && course.lmsUrlA
                      ? course.lmsUrlA
                      : RUANG_GTK_URL;
                    const isGenericFallback =
                      directUrl === RUANG_GTK_URL && selectedRombel === "B" && Boolean(course.lmsUrlA);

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
                            {isGenericFallback && (
                              <span className="text-[10px] text-slate-400">
                                Link Kelas B via portal
                              </span>
                            )}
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
                          <span>
                            {directUrl === RUANG_GTK_URL ? "Buka Ruang GTK" : "Buka LMS"}
                          </span>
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
                    <p className="mt-1.5 text-xs text-amber-800/90 dark:text-amber-300/80 leading-relaxed text-left">
                      Tautan Google Drive kelas disembunyikan dari publik demi menjaga privasi
                      materi &amp; dokumentasi. Masukkan <strong>Kode Akses Drive Internal</strong>{" "}
                      untuk membukanya.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <input
                        type="password"
                        required
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value)}
                        placeholder="Kode akses Drive internal..."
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
                          {isSafeHref(linkItem.url) && (
                            <a
                              href={linkItem.url!}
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
                      <strong>Aturan singkat Drive:</strong> Upload sesuai folder masing-masing •
                      1 acara = 1 folder diawali tanggal • Jangan hapus atau pindahkan file orang
                      lain.
                    </div>
                  </div>
                )}

                <Link
                  href="/faq"
                  className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-upi-300 dark:hover:border-upi-700 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-upi-50 dark:bg-upi-950/70 text-upi-600 dark:text-upi-400 flex items-center justify-center shrink-0">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-upi-600 dark:group-hover:text-upi-400 transition-colors">
                        Pusat Bantuan &amp; FAQ
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        Bingung soal kode, LMS, .ics, atau PPL?
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-upi-600 dark:text-upi-400 shrink-0">
                    Buka →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 2: KALENDER SEMESTER 1
        ============================================================ */}
        {activeTab === "kalender" && (
          <AcademicCalendarWidget announcements={infoList} />
        )}
      </section>
    </div>
  );
}
