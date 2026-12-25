"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Users,
  BookOpen,
  Sparkles,
  Award,
  CheckCircle2,
  Clock,
  CircleDashed,
  GraduationCap,
  User,
  Layers,
  Newspaper,
  Puzzle,
  Download,
} from "lucide-react";
import { getGalleryImages } from "@/lib/gallery";
import {
  AnimatedCounter,
  FadeIn,
  LeadershipRoadmapCard,
  StaggerContainer,
  StaggerItem,
} from "./MotionPrimitives";
import { InstitutionalLogos } from "./InstitutionalLogos";
import { AnnouncementCard } from "./AnnouncementCard";
import { SeasonalHeroBanner } from "./SeasonalOverlay";
import { WEEK_RANGES, getCalendarDayInfo, toIsoDate } from "./AcademicCalendarWidget";
import { usePreferredRombel } from "@/lib/rombel-pref";
import { getAnnouncementScheduleState, isSafeHref } from "@/lib/announcements";
import { PETA_TUGAS_LMS_DOWNLOAD } from "@/lib/downloads";
import type {
  AcademicAnnouncement,
  AcademicSchedule,
  DayOfWeek,
  GalleryItem,
  Member,
  Mentor,
  PplSchool,
  Rombel,
  SiteSettings,
  TimelineEvent,
  WorkItem,
} from "@/types/database";

interface HomeClientProps {
  settings: SiteSettings;
  members: Member[];
  schools: PplSchool[];
  works: WorkItem[];
  timeline: TimelineEvent[];
  announcements: AcademicAnnouncement[];
  schedules: AcademicSchedule[];
  mentors: Mentor[];
  gallery: GalleryItem[];
}

const JS_DAY_TO_INDO: Record<number, DayOfWeek | "Minggu"> = {
  0: "Minggu",
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

function getMentorInitials(fullName: string): string {
  const cleaned = fullName
    .replace(/\b(Prof|Drs?|Dra|Ir|Hj?)\.\s*/gi, "")
    .split(",")[0]
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const DAY_ORDER_INDEX: Record<DayOfWeek, number> = {
  Senin: 1,
  Selasa: 2,
  Rabu: 3,
  Kamis: 4,
  Jumat: 5,
  Sabtu: 6,
};

function HeroNextClassWidget({
  schedules,
}: {
  schedules: AcademicSchedule[];
}) {
  const [selectedRombel, setSelectedRombel] = usePreferredRombel("A");
  const [showCampusAnyway, setShowCampusAnyway] = useState(false);
  const [nowInfo, setNowInfo] = useState<{
    dayIdx: number;
    hhmm: string;
    iso: string;
  } | null>(null);

  useEffect(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    setNowInfo({
      dayIdx: now.getDay(),
      hhmm: `${hh}:${mm}`,
      iso: toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()),
    });
  }, []);

  const activePplWeek = useMemo(() => {
    if (!nowInfo) return null;
    const found = WEEK_RANGES.find(
      (w) => nowInfo.iso >= w.start && nowInfo.iso <= w.end
    );
    if (!found || !/PPL/i.test(found.summary)) return null;
    return found;
  }, [nowInfo]);

  const todayCategory = useMemo(
    () => (nowInfo ? getCalendarDayInfo(nowInfo.iso)?.category : undefined),
    [nowInfo]
  );

  const nextClass = useMemo(() => {
    const list = schedules.filter((s) => s.rombel === selectedRombel);
    if (list.length === 0) return null;

    const currentDay = nowInfo?.dayIdx ?? 1; // 0=Sun..6=Sat
    const currentTime = nowInfo?.hhmm ?? "00:00";

    const scored = list.map((item) => {
      const targetDay = DAY_ORDER_INDEX[item.day_of_week] ?? 1;
      let dayDiff = (targetDay - currentDay + 7) % 7;
      if (dayDiff === 0 && (item.end_time <= currentTime || todayCategory === "libur_nasional")) {
        dayDiff = 7;
      }
      return {
        item,
        dayDiff,
        isToday: dayDiff === 0 && todayCategory !== "libur_nasional",
      };
    });

    scored.sort((a, b) => {
      if (a.dayDiff !== b.dayDiff) return a.dayDiff - b.dayDiff;
      return a.item.start_time.localeCompare(b.item.start_time);
    });

    return scored[0];
  }, [schedules, selectedRombel, nowInfo, todayCategory]);

  if (!nextClass && !activePplWeek) return null;

  if (activePplWeek && !showCampusAnyway) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="mt-6 sm:mt-8 w-full max-w-2xl mx-auto px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl bg-slate-950/80 backdrop-blur-xl border border-amber-400/35 shadow-2xl text-left"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-200 truncate">
              Mode PPL Aktif • Pekan {activePplWeek.week}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowCampusAnyway(true)}
            className="self-start sm:self-auto text-[11px] font-bold text-slate-300 hover:text-white underline-offset-2 hover:underline whitespace-nowrap"
          >
            Lihat jadwal kampus →
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm sm:text-base font-bold text-white leading-snug">
              {activePplWeek.summary}
            </p>
            <p className="text-xs text-slate-300 mt-1">
              Periode pekan ini: {activePplWeek.start} s.d. {activePplWeek.end}
            </p>
          </div>
          <Link
            href="/ppl-map"
            className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Peta Sekolah PPL</span>
          </Link>
        </div>
      </motion.div>
    );
  }

  if (!nextClass) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35 }}
      className="mt-6 sm:mt-8 w-full max-w-2xl mx-auto px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl bg-slate-950/80 backdrop-blur-xl border border-white/20 shadow-2xl text-left"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 mb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <Clock className="w-3.5 h-3.5 text-upi-300 shrink-0" />
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-200 truncate">
            {nextClass.isToday ? "Agenda Kuliah Hari Ini" : "Agenda Kuliah Terdekat"}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5">
          <div className="inline-flex p-0.5 rounded-lg bg-white/10">
            {(["A", "B"] as Rombel[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRombel(r)}
                className={`px-2.5 py-1 sm:py-0.5 rounded-md text-[11px] font-bold transition-colors ${
                  selectedRombel === r
                    ? "bg-upi-600 text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Kelas {r}
              </button>
            ))}
          </div>
          <Link
            href="/academic"
            className="text-[11px] font-bold text-tech-300 hover:text-tech-200 hover:underline whitespace-nowrap"
          >
            Info Akademik →
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-2 sm:truncate">
            {nextClass.item.course_name}
          </p>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed break-words">
            {nextClass.item.day_of_week} • {nextClass.item.start_time}–{nextClass.item.end_time} WIB • {nextClass.item.room}
          </p>
        </div>
        <span className="shrink-0 self-start sm:self-center max-w-full truncate text-[11px] font-mono px-2.5 py-1 rounded-lg bg-white/10 text-slate-200">
          {nextClass.item.lecturer}
        </span>
      </div>
    </motion.div>
  );
}

function TodayScheduleWidget({ schedules }: { schedules: AcademicSchedule[] }) {
  const [selectedKelas, setSelectedKelas] = usePreferredRombel("A");
  const [todayName, setTodayName] = useState<DayOfWeek | "Minggu">("Senin");
  const [todayIso, setTodayIso] = useState<string>("");

  useEffect(() => {
    const now = new Date();
    setTodayName(JS_DAY_TO_INDO[now.getDay()] || "Senin");
    setTodayIso(toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const dayInfo = todayIso ? getCalendarDayInfo(todayIso) : undefined;
  const activeWeek = todayIso
    ? WEEK_RANGES.find((w) => todayIso >= w.start && todayIso <= w.end)
    : undefined;
  const isHoliday = dayInfo?.category === "libur_nasional";
  const isPplDay = dayInfo?.category === "ppl";
  const isExamDay = dayInfo?.category === "uts" || dayInfo?.category === "uas";

  const displayDay: DayOfWeek = todayName === "Minggu" ? "Senin" : todayName;

  const todayItems = useMemo(
    () =>
      schedules.filter(
        (s) => s.rombel === selectedKelas && s.day_of_week === displayDay
      ),
    [schedules, selectedKelas, displayDay]
  );

  const anyForKelas = useMemo(
    () => schedules.filter((s) => s.rombel === selectedKelas),
    [schedules, selectedKelas]
  );

  return (
    <div className="bento-card p-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
              <Calendar className="w-3.5 h-3.5" />
              {isHoliday
                ? `Libur Nasional • ${todayName}`
                : isPplDay
                ? `PPL 1 di Sekolah • ${todayName}`
                : isExamDay
                ? `Pekan ${dayInfo?.label} • ${todayName}`
                : todayName === "Minggu"
                ? "Hari Minggu • Pratinjau Senin"
                : `Jadwal Hari Ini • ${todayName}`}
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              Perkuliahan Kelas {selectedKelas}
            </h2>
          </div>

          {/* Kelas A / B Switcher */}
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {(["A", "B"] as Rombel[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedKelas(k)}
                className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedKelas === k
                    ? "text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                }`}
              >
                {selectedKelas === k && (
                  <motion.span
                    layoutId="home-today-kelas-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-upi-600 shadow-sm"
                  />
                )}
                <span className="relative z-10">Kelas {k}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Schedule List */}
        <div className="mt-4 space-y-3">
          {isHoliday ? (
            <div className="p-6 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/60 text-center">
              <p className="text-sm font-bold text-sky-900 dark:text-sky-200">
                Hari ini Libur Nasional — tidak ada perkuliahan di kampus.
              </p>
              <p className="mt-1 text-xs text-sky-800/80 dark:text-sky-300/80">
                {activeWeek
                  ? `Pekan ${activeWeek.week}: ${activeWeek.summary}.`
                  : "Selamat beristirahat bersama keluarga!"}
              </p>
            </div>
          ) : isPplDay ? (
            <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-center">
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                Sedang berada pada masa PPL 1 di sekolah mitra.
              </p>
              <p className="mt-1 text-xs text-amber-800/85 dark:text-amber-300/80">
                Cek daftar sekolah mitra &amp; DPL di halaman{" "}
                <Link href="/ppl-map" className="underline font-bold">
                  Peta Sebaran PPL
                </Link>
                .
              </p>
            </div>
          ) : isExamDay ? (
            <div className="p-6 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 text-center">
              <p className="text-sm font-bold text-indigo-900 dark:text-indigo-200">
                Hari ini termasuk Pekan {dayInfo?.label} Semester 1.
              </p>
              <p className="mt-1 text-xs text-indigo-800/80 dark:text-indigo-300/80">
                Pantau pengumuman resmi di papan informasi atau Kalender Semester 1.
              </p>
            </div>
          ) : todayItems.length > 0 ? (
            todayItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-upi-600 dark:text-upi-400">
                    <Clock className="w-3 h-3" />
                    {item.start_time} – {item.end_time} WIB
                  </span>
                  <h3 className="mt-1 font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    {item.course_name}
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    {item.lecturer && (
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3 h-3 text-tech-500" />
                        {item.lecturer}
                      </span>
                    )}
                    {item.room && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-upi-500" />
                        {item.room}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : anyForKelas.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 text-center">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Jadwal Kuliah Kelas {selectedKelas} Belum Diinput
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Begitu Admin menginput jadwal Semester 1 di <code>/admin</code>, mata
                kuliah hari ini akan otomatis muncul di sini setiap hari!
              </p>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 text-center">
              <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                Tidak ada jadwal kuliah Kelas {selectedKelas} di hari {displayDay}.
              </p>
              <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-400/80">
                Waktunya mengerjakan tugas LMS, menyusun perangkat ajar, atau istirahat!
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-500">
          Total {anyForKelas.length} sesi terjadwal minggu ini
        </span>
        <Link
          href="/academic"
          className="inline-flex items-center gap-1 font-bold text-upi-600 dark:text-upi-400 hover:underline"
        >
          <span>Jadwal Lengkap</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function HomeClient({
  settings,
  members,
  schools,
  works,
  timeline,
  announcements,
  schedules,
  mentors,
  gallery,
}: HomeClientProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.14]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  const kelasACount = members.filter((m) => m.rombel === "A").length;
  const kelasBCount = members.filter((m) => m.rombel === "B").length;
  const featuredWorks = works.filter(
    (w) => w.is_featured || w.category === "Proyek Kepemimpinan"
  );
  const dosenList = mentors.filter((m) => m.role === "Dosen UPI").slice(0, 3);
  const previewTimeline = timeline.slice(0, 4);

  const activeSchedules = useMemo(() => {
    const hasSem2 = schedules.some((s) => s.semester === 2);
    const activeSem: 1 | 2 = hasSem2 ? 2 : 1;
    return schedules.filter((s) => (s.semester === 2 ? 2 : 1) === activeSem);
  }, [schedules]);

  const marqueeItems = useMemo(
    () => [
      settings.site_name.toUpperCase(),
      "PPG CALON GURU INFORMATIKA DAN PPLG",
      settings.university.toUpperCase(),
      `${members.length} MAHASISWA • KELAS A & B`,
      `${schools.length} SEKOLAH MITRA PPL`,
      "GELOMBANG 2 • 2026/2027",
      "BUMI SILIWANGI, BANDUNG",
    ],
    [settings.site_name, settings.university, members.length, schools.length]
  );

  const [nowMs, setNowMs] = useState<number | null>(null);
  const [livePhaseLabel, setLivePhaseLabel] = useState(
    settings.current_phase.trim()
  );
  useEffect(() => {
    const now = new Date();
    setNowMs(now.getTime());
    if (!settings.current_phase.trim()) {
      const iso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
      const activeWeek = WEEK_RANGES.find((w) => iso >= w.start && iso <= w.end);
      if (activeWeek) {
        setLivePhaseLabel(
          `Semester 1 • Pekan ${activeWeek.week} (${activeWeek.summary})`
        );
      }
    } else {
      setLivePhaseLabel(settings.current_phase.trim());
    }
  }, [settings.current_phase]);

  const latestAnnouncements = useMemo(
    () =>
      announcements
        .filter((a) => {
          if (a.category !== "Pengumuman" || a.is_internal) return false;
          if (nowMs !== null) {
            return getAnnouncementScheduleState(a, nowMs) === "active";
          }
          return true;
        })
        .slice(0, 2),
    [announcements, nowMs]
  );

  return (
    <div className="overflow-x-hidden">
      {/* ================================================================
          1. HERO SECTION — FULL-BLEED FOTO KELAS + MOTION GRAPHIC (CENTERED)
      ================================================================ */}
      <section
        ref={heroRef}
        data-seasonal-dark-hero="true"
        className="relative min-h-[85svh] sm:min-h-[90vh] flex items-center justify-center pt-20 pb-14 sm:pt-24 sm:pb-20 overflow-hidden bg-slate-950"
      >
        {/* Background Class Photo with Parallax */}
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          className="absolute inset-0 z-0"
        >
          <img
            src={settings.hero_image_url || "/images/hero-class.svg"}
            alt={`Foto Kelas ${settings.site_name}`}
            className="w-full h-full object-cover object-center brightness-[0.86] saturate-[0.82] contrast-[1.04]"
          />
          {/* Top-to-bottom fade agar spanduk atas & tepi bawah meredup halus */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/45 to-slate-950/92" />
          {/* Soft radial vignette di tengah agar mata langsung fokus ke teks Hero */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_52%_at_50%_45%,rgba(2,6,23,0.78)_0%,rgba(2,6,23,0.28)_62%,rgba(2,6,23,0.72)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-tr from-upi-950/45 via-transparent to-tech-950/40" />
        </motion.div>

        {/* Subtle Animated Ambient Orbs */}
        <motion.div
          animate={{ x: [0, 25, 0], y: [0, -20, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-4 sm:top-24 sm:left-10 w-40 h-40 sm:w-64 sm:h-64 rounded-full bg-upi-500/20 blur-3xl pointer-events-none z-0"
        />
        <motion.div
          animate={{ x: [0, -25, 0], y: [0, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-16 right-4 sm:bottom-20 sm:right-10 w-44 h-44 sm:w-72 sm:h-72 rounded-full bg-tech-500/20 blur-3xl pointer-events-none z-0"
        />

        {/* Hero Centered Content */}
        <motion.div
          style={{ opacity: contentOpacity }}
          className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          {/* Seasonal Christmas / New Year Pill */}
          <SeasonalHeroBanner />

          {/* Active Phase Pill */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 max-w-full px-3.5 py-1.5 sm:px-4 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/25 text-[11px] sm:text-xs font-medium text-white shadow-lg mb-4 sm:mb-6"
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-upi-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-upi-500" />
            </span>
            <span className="font-mono truncate">{livePhaseLabel}</span>
          </motion.div>

          {/* Cohort Label */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="text-[11px] sm:text-sm font-mono uppercase tracking-[0.12em] sm:tracking-[0.2em] leading-relaxed text-upi-200 font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] px-2"
          >
            {settings.cohort_label} • Kelas&nbsp;A&nbsp;&amp;&nbsp;B
          </motion.p>

          {/* Main Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14 }}
            className="mt-2.5 sm:mt-3 text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.65)]"
          >
            {settings.site_name}
            <span className="block mt-1.5 sm:mt-2 text-lg sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-upi-200 via-white to-tech-200 bg-clip-text text-transparent">
              {settings.university}
            </span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            className="mt-3.5 sm:mt-5 text-sm sm:text-base md:text-lg text-slate-100 max-w-2xl mx-auto leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
          >
            {settings.tagline}
          </motion.p>

          {/* CTA Buttons (Focused 2 Primary + Secondary CTAs) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 max-w-sm sm:max-w-none mx-auto"
          >
            <Link
              href="/members"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-500 text-white shadow-lg shadow-upi-950/50 transition-all hover:-translate-y-0.5"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Kenali Anggota Angkatan</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
            <Link
              href="/academic"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-sm font-bold bg-slate-950/65 hover:bg-slate-950/85 text-white backdrop-blur-md border border-white/30 shadow-lg transition-all hover:-translate-y-0.5"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Jadwal &amp; Info Akademik</span>
            </Link>
          </motion.div>

          {/* Next Class Agenda Widget */}
          <HeroNextClassWidget schedules={activeSchedules} />
        </motion.div>
      </section>

      {/* ================================================================
          2. SMOOTH RUNNING TECH & EDU MARQUEE
      ================================================================ */}
      <div className="bg-upi-700 dark:bg-upi-950 text-white py-3 overflow-hidden border-y border-upi-800">
        <div className="animate-marquee flex items-center gap-8 text-xs font-mono font-bold tracking-widest uppercase">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
            </span>
          ))}
        </div>
      </div>

      {/* ================================================================
          2.5 OFFICIAL INSTITUTIONAL LOGOS BAR
      ================================================================ */}
      <InstitutionalLogos variant="strip" />

      {/* ================================================================
          3. BENTO GRID HUB — JADWAL HARI INI + COUNTDOWN + STATISTIK
      ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Bento: Today's Schedule (Kelas A & B) */}
          <FadeIn className="lg:col-span-7">
            <TodayScheduleWidget schedules={activeSchedules} />
          </FadeIn>

          {/* Right Bento: 2x2 Stats Grid */}
          <FadeIn delay={0.08} className="lg:col-span-5 flex flex-col">
            <div className="grid grid-cols-2 gap-4 h-full">
              {[
                {
                  icon: Users,
                  label: "Mahasiswa",
                  value: members.length,
                  sub: `Kelas A: ${kelasACount} • Kelas B: ${kelasBCount}`,
                  color: "text-upi-600 bg-upi-50 dark:bg-upi-950/70 dark:text-upi-300",
                },
                {
                  icon: MapPin,
                  label: "Sekolah PPL",
                  value: schools.length,
                  sub: schools.length > 0 ? "Mitra Bandung & Jabar" : "Segera hadir",
                  color: "text-tech-600 bg-tech-50 dark:bg-tech-950/70 dark:text-tech-300",
                },
                {
                  icon: BookOpen,
                  label: "Karya & Modul",
                  value: works.length,
                  sub: works.length > 0 ? "Siap diakses" : "Mulai Semester 1",
                  color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/70 dark:text-emerald-300",
                },
                {
                  icon: Sparkles,
                  label: "Momen Galeri",
                  value: gallery.length,
                  sub: "Dokumentasi kelas",
                  color: "text-amber-600 bg-amber-50 dark:bg-amber-950/70 dark:text-amber-300",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="bento-card p-5 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-3xl font-extrabold text-slate-900 dark:text-white">
                        <AnimatedCounter value={stat.value} />
                      </span>
                    </div>
                    <div className="mt-4">
                      <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                        {stat.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {stat.sub}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ================================================================
          3.5 BANNER EKSTENSI CHROME — PETA TUGAS LMS
      ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <FadeIn>
          <div className="relative overflow-hidden rounded-3xl border border-upi-200/80 dark:border-upi-800/60 bg-gradient-to-br from-upi-50/80 via-white to-tech-50/70 dark:from-upi-950/40 dark:via-slate-900 dark:to-tech-950/35 p-6 sm:p-8 shadow-sm">
            <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-upi-500/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-tech-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-2xl">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-upi-600 to-tech-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Puzzle className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-upi-100 text-upi-800 dark:bg-upi-950/80 dark:text-upi-300 border border-upi-200/70 dark:border-upi-800/60">
                      Update Terbaru · {PETA_TUGAS_LMS_DOWNLOAD.versionLabel}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Gratis · Chrome/Edge Desktop
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                    Peta Tugas LMS — Ruang GTK Study Copilot
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Lacak semua deadline LMS, lihat keterkaitan materi/PDF dengan
                    LK, hingga download massal per topik dalam satu dashboard lokal
                    di browser.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <a
                  href={PETA_TUGAS_LMS_DOWNLOAD.url}
                  download={PETA_TUGAS_LMS_DOWNLOAD.fileName}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 text-white shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download ({PETA_TUGAS_LMS_DOWNLOAD.sizeLabel})</span>
                </a>
                <Link
                  href="/peta-tugas-lms"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-white hover:bg-slate-50 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  <span>Panduan &amp; Fitur</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ================================================================
          4. PENGUMUMAN AKADEMIK
      ================================================================ */}
      {latestAnnouncements.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <FadeIn>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                  Papan Informasi
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Pengumuman Terbaru
                </h2>
              </div>
              <Link
                href="/academic"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-upi-600 dark:text-upi-400 hover:underline"
              >
                <span>Buka Hub Akademik</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {latestAnnouncements.map((item, idx) => (
              <FadeIn key={item.id} delay={idx * 0.08}>
                <AnnouncementCard item={item} variant="bento" />
              </FadeIn>
            ))}
          </div>
        </section>
      )}

      {/* ================================================================
          5. CUPLIKAN PERJALANAN PPG (2 SEMESTER)
      ================================================================ */}
      <section className="bg-white dark:bg-slate-900/50 border-y border-slate-200/90 dark:border-slate-800/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-tech-600 dark:text-tech-400">
                  Peta Jalan 2026–2027
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Tahapan Perjalanan PPG
                </h2>
              </div>
              <Link
                href="/journey"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-tech-600 dark:text-tech-400 hover:underline"
              >
                <span>Lihat Seluruh Timeline</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {previewTimeline.map((ev) => {
              const statusMap = {
                completed: {
                  label: "Selesai",
                  icon: CheckCircle2,
                  cls: "text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800",
                },
                ongoing: {
                  label: "Sedang Berlangsung",
                  icon: Clock,
                  cls: "text-upi-700 bg-upi-50 border-upi-200 dark:text-upi-300 dark:bg-upi-950/60 dark:border-upi-800",
                },
                upcoming: {
                  label: "Akan Ditempuh",
                  icon: CircleDashed,
                  cls: "text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-800/70 dark:border-slate-700",
                },
              }[ev.status];

              const StatusIcon = statusMap.icon;
              return (
                <StaggerItem key={ev.id}>
                  <div
                    className={`rounded-2xl p-5 h-full border transition-all ${
                      ev.status === "ongoing"
                        ? "bg-upi-50/40 dark:bg-upi-950/20 border-upi-400 dark:border-upi-600 shadow-md ring-1 ring-upi-500/20"
                        : "bg-[#F7F7F5] dark:bg-slate-900 border-slate-200/90 dark:border-slate-800"
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${statusMap.cls}`}
                    >
                      <StatusIcon
                        className={`w-3 h-3 ${
                          ev.status === "ongoing" ? "animate-pulse" : ""
                        }`}
                      />
                      {statusMap.label}
                    </span>
                    <p className="mt-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                      {ev.event_date}
                    </p>
                    <h3 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                      {ev.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* ================================================================
          6. SOROTAN PROYEK KEPEMIMPINAN & KARYA
      ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <FadeIn>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                Showcase &amp; Kontribusi Nyata
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Sorotan Proyek Kepemimpinan &amp; Karya
              </h2>
            </div>
            <Link
              href="/works"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-upi-600 dark:text-upi-400 hover:underline"
            >
              <span>Jelajahi Etalase Karya</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeIn>

        {featuredWorks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredWorks.slice(0, 3).map((work, i) => (
              <FadeIn key={work.id} delay={i * 0.08}>
                <div className="bento-card p-6 h-full flex flex-col justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-tech-50 text-tech-700 dark:bg-tech-950/60 dark:text-tech-300">
                      <Award className="w-3 h-3" />
                      {work.category}
                    </span>
                    <h3 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
                      {work.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                      {work.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">
                      {work.author_name} •{" "}
                      {work.rombel === "Kolaborasi"
                        ? "Kolaborasi"
                        : `Kelas ${work.rombel}`}
                    </span>
                    {isSafeHref(work.external_url) && (
                      <a
                        href={work.external_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-upi-600 dark:text-upi-400 hover:underline"
                      >
                        Lihat →
                      </a>
                    )}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        ) : (
          <LeadershipRoadmapCard />
        )}
      </section>

      {/* ================================================================
          6B. LIPUTAN & MOMEN TERBARU (GALERI ANGKATAN)
      ================================================================ */}
      {gallery.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <FadeIn>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                  Dokumentasi &amp; Berita Kegiatan
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Liputan &amp; Momen Terbaru
                </h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-upi-600 dark:text-upi-400 hover:underline"
              >
                <span>Buka Semua Galeri</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {gallery.slice(0, 3).map((item, i) => {
              const images = getGalleryImages(item);
              const coverUrl = images[0] || item.image_url;
              const isAlbum = images.length > 1;

              return (
                <FadeIn key={item.id} delay={i * 0.08}>
                  <Link
                    href={`/gallery?id=${encodeURIComponent(item.id)}`}
                    className="relative group block h-full"
                  >
                    {isAlbum && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-3 -top-2 h-full rounded-2xl bg-slate-200/80 dark:bg-slate-800/70 border border-slate-300/60 dark:border-slate-700/60 -z-10 transition-transform duration-300 group-hover:-translate-y-1"
                      />
                    )}
                    <article className="bento-card overflow-hidden h-full flex flex-col justify-between p-0">
                      <div>
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                          <img
                            src={coverUrl}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          {isAlbum && (
                            <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-slate-950/75 text-white backdrop-blur-md border border-white/15">
                              <Layers className="w-3.5 h-3.5 text-amber-300" />
                              <span>{images.length} Foto</span>
                            </span>
                          )}
                        </div>
                        <div className="p-5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            <span className="font-bold text-upi-600 dark:text-upi-400">
                              {item.category}
                            </span>
                            {item.event_date && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {item.event_date}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                            {item.title}
                          </h3>
                          {item.caption && (
                            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                              {item.caption}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="px-5 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-upi-600 dark:text-upi-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Newspaper className="w-3.5 h-3.5" />
                          <span>Baca Liputan</span>
                        </span>
                        <span className="transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </div>
                    </article>
                  </Link>
                </FadeIn>
              );
            })}
          </div>
        </section>
      )}

      {/* ================================================================
          7. APRESIASI DOSEN UPI & GURU PAMONG
      ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <FadeIn>
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-upi-950 to-slate-950 text-white p-8 sm:p-12 relative overflow-hidden shadow-xl">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-upi-500/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-mono text-amber-200 mb-4">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Apresiasi Pembimbing</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  Terima Kasih kepada Dosen UPI &amp; Guru Pamong
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Perjalanan mahasiswa PPG Calon Guru Informatika dan PPLG menjadi guru profesional
                  tidak lepas dari bimbingan Bapak/Ibu Dosen di Bumi Siliwangi serta para
                  Guru Pamong di sekolah mitra.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/mentors"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-white text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    <span>Lihat Dosen &amp; Guru Pamong</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/ppl-map"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Peta Sebaran PPL</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                {dosenList.length > 0 ? (
                  dosenList.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10"
                    >
                      {d.photo_url ? (
                        <img
                          src={d.photo_url}
                          alt={d.full_name}
                          className="w-11 h-11 rounded-xl object-cover shrink-0 border border-white/20"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-upi-500 to-amber-500 flex items-center justify-center font-bold text-sm text-white shrink-0">
                          {getMentorInitials(d.full_name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-white truncate">
                          {d.full_name}
                        </p>
                        <p className="text-xs text-slate-300 truncate">
                          {d.institution}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                    <p className="text-xs font-mono uppercase tracking-wider text-amber-200 font-bold">
                      Hall of Mentors • UPI
                    </p>
                    <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                      Daftar Dosen Pengampu Semester 1 &amp; Guru Pamong sekolah mitra
                      akan tampil di sini begitu ditambahkan melalui Panel Admin.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
