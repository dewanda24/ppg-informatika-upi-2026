"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Info,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  getAnnouncementDisplayMode,
  getAnnouncementTargetRombel,
} from "@/lib/announcements";
import type { AcademicAnnouncement } from "@/types/database";

export type DayCategory =
  | "kampus"
  | "ppl"
  | "uts"
  | "uas"
  | "libur_nasional"
  | "input_nilai"
  | "minggu"
  | "kosong";

export interface DateOverride {
  category: DayCategory;
  label?: string;
  note?: string;
}

interface MonthDef {
  key: string;
  shortLabel: string;
  title: string;
  year: number;
  monthIndex: number;
}

const MONTHS: MonthDef[] = [
  { key: "2026-12", shortLabel: "Des", title: "Desember 2026", year: 2026, monthIndex: 11 },
  { key: "2027-01", shortLabel: "Jan", title: "Januari 2027", year: 2027, monthIndex: 0 },
  { key: "2027-02", shortLabel: "Feb", title: "Februari 2027", year: 2027, monthIndex: 1 },
  { key: "2027-03", shortLabel: "Mar", title: "Maret 2027", year: 2027, monthIndex: 2 },
  { key: "2027-04", shortLabel: "Apr", title: "April 2027", year: 2027, monthIndex: 3 },
];

export const WEEK_RANGES: { week: number; start: string; end: string; summary: string }[] = [
  { week: 1, start: "2026-12-14", end: "2026-12-18", summary: "Perkuliahan di Kampus" },
  { week: 2, start: "2026-12-21", end: "2026-12-25", summary: "Perkuliahan di Kampus & Libur Nasional (24–25 Des)" },
  { week: 3, start: "2026-12-28", end: "2027-01-01", summary: "Perkuliahan di Kampus & Tahun Baru (1 Jan)" },
  { week: 4, start: "2027-01-04", end: "2027-01-08", summary: "PPL 1 di Sekolah (Libur Nasional 5 Jan)" },
  { week: 5, start: "2027-01-11", end: "2027-01-15", summary: "PPL 1 di Sekolah" },
  { week: 6, start: "2027-01-18", end: "2027-01-22", summary: "PPL 1 di Sekolah" },
  { week: 7, start: "2027-01-25", end: "2027-01-29", summary: "Perkuliahan di Kampus" },
  { week: 8, start: "2027-02-08", end: "2027-02-12", summary: "Pekan Ujian Tengah Semester (UTS)" },
  { week: 9, start: "2027-02-15", end: "2027-02-19", summary: "PPL 1 di Sekolah" },
  { week: 10, start: "2027-02-22", end: "2027-02-26", summary: "PPL 1 di Sekolah" },
  { week: 11, start: "2027-03-01", end: "2027-03-05", summary: "Perkuliahan di Kampus (Libur Nasional 5 Mar)" },
  { week: 12, start: "2027-03-15", end: "2027-03-19", summary: "PPL 1 di Sekolah" },
  { week: 13, start: "2027-03-22", end: "2027-03-26", summary: "PPL 1 di Sekolah (Libur Nasional 25–26 Mar)" },
  { week: 14, start: "2027-03-29", end: "2027-04-02", summary: "PPL 1 di Sekolah" },
  { week: 15, start: "2027-04-05", end: "2027-04-09", summary: "Perkuliahan di Kampus" },
  { week: 16, start: "2027-04-12", end: "2027-04-16", summary: "Pekan Ujian Akhir Semester (UAS)" },
];

export const SEMESTER_MILESTONES = [
  { date: "2027-01-04", dateLabel: "4 Jan 2027", label: "Mulai PPL 1 di Sekolah" },
  { date: "2027-02-08", dateLabel: "8–12 Feb 2027", label: "Pekan UTS Semester 1" },
  { date: "2027-04-12", dateLabel: "12–16 Apr 2027", label: "Pekan UAS Semester 1" },
  { date: "2027-04-19", dateLabel: "19–30 Apr 2027", label: "Masa Input Nilai Semester 1" },
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function buildDateMap(): Record<string, DateOverride> {
  const map: Record<string, DateOverride> = {};

  const markRange = (startIso: string, endIso: string, info: DateOverride) => {
    const start = new Date(`${startIso}T00:00:00`);
    const end = new Date(`${endIso}T00:00:00`);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dow = d.getDay();
      if (dow === 0 || dow === 6) continue;
      const iso = toIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
      map[iso] = info;
    }
  };

  markRange("2026-12-14", "2026-12-23", { category: "kampus", label: "Kuliah" });
  markRange("2026-12-28", "2026-12-31", { category: "kampus", label: "Kuliah" });
  markRange("2027-01-25", "2027-01-29", { category: "kampus", label: "Kuliah" });
  markRange("2027-03-01", "2027-03-04", { category: "kampus", label: "Kuliah" });
  markRange("2027-04-05", "2027-04-09", { category: "kampus", label: "Kuliah" });

  markRange("2027-01-04", "2027-01-22", { category: "ppl", label: "PPL 1" });
  markRange("2027-02-15", "2027-02-26", { category: "ppl", label: "PPL 1" });
  markRange("2027-03-15", "2027-04-02", { category: "ppl", label: "PPL 1" });

  markRange("2027-02-08", "2027-02-12", { category: "uts", label: "UTS" });
  markRange("2027-04-12", "2027-04-16", { category: "uas", label: "UAS" });

  markRange("2027-04-19", "2027-04-30", { category: "input_nilai", label: "Nilai" });

  markRange("2026-12-24", "2026-12-25", { category: "libur_nasional", label: "Libur" });
  markRange("2027-01-01", "2027-01-01", { category: "libur_nasional", label: "Libur" });
  markRange("2027-01-05", "2027-01-05", { category: "libur_nasional", label: "Libur" });
  markRange("2027-02-05", "2027-02-05", { category: "libur_nasional", label: "Libur" });
  markRange("2027-03-05", "2027-03-05", { category: "libur_nasional", label: "Libur" });
  markRange("2027-03-08", "2027-03-12", { category: "libur_nasional", label: "Libur" });
  markRange("2027-03-25", "2027-03-26", { category: "libur_nasional", label: "Libur" });

  return map;
}

export const DATE_MAP = buildDateMap();

export function getCalendarDayInfo(iso: string): DateOverride | undefined {
  return DATE_MAP[iso];
}

const CATEGORY_STYLE: Record<DayCategory, string> = {
  kampus:
    "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800/80",
  ppl:
    "bg-amber-50 text-amber-950 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800/80",
  uts:
    "bg-teal-100 text-teal-950 border-teal-400 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-700",
  uas:
    "bg-indigo-100 text-indigo-950 border-indigo-400 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700",
  libur_nasional:
    "bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800/80",
  input_nilai:
    "bg-violet-50 text-violet-900 border-violet-200 dark:bg-violet-950/40 dark:text-violet-200 dark:border-violet-800/80",
  minggu:
    "bg-rose-50/60 text-rose-500 border-rose-200/50 dark:bg-rose-950/20 dark:text-rose-300 dark:border-rose-900/40",
  kosong:
    "bg-white/60 text-slate-400 border-slate-200/60 dark:bg-slate-900/30 dark:text-slate-500 dark:border-slate-800/70",
};

function getMonthGrid(year: number, monthIndex: number) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return rows;
}

export function AcademicCalendarWidget({
  announcements = [],
}: {
  announcements?: AcademicAnnouncement[];
}) {
  const [todayIso, setTodayIso] = useState<string>("");
  const [monthIdx, setMonthIdx] = useState<number>(0);

  useEffect(() => {
    const now = new Date();
    const iso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
    setTodayIso(iso);
    const ym = iso.slice(0, 7);
    const idx = MONTHS.findIndex((m) => m.key === ym);
    if (idx >= 0) setMonthIdx(idx);
  }, []);

  const currentMonth = MONTHS[monthIdx];
  const rows = useMemo(
    () => getMonthGrid(currentMonth.year, currentMonth.monthIndex),
    [currentMonth]
  );

  const activeWeek = useMemo(
    () =>
      todayIso
        ? WEEK_RANGES.find((w) => todayIso >= w.start && todayIso <= w.end)
        : undefined,
    [todayIso]
  );

  const monthNotes = useMemo(() => {
    const monthStartMs = Date.parse(`${currentMonth.key}-01T00:00:00+07:00`);
    const lastDay = new Date(currentMonth.year, currentMonth.monthIndex + 1, 0).getDate();
    const monthEndMs = Date.parse(
      `${currentMonth.key}-${pad2(lastDay)}T23:59:59+07:00`
    );

    return announcements.filter((a) => {
      if (a.category !== "Pengumuman" || a.is_internal) return false;
      const mode = getAnnouncementDisplayMode(a);
      if (mode === "normal" && !a.is_pinned) return false;

      if (a.starts_at || a.ends_at) {
        const startMs = a.starts_at ? Date.parse(a.starts_at) : -Infinity;
        const endMs = a.ends_at ? Date.parse(a.ends_at) : Infinity;
        return startMs <= monthEndMs && endMs >= monthStartMs;
      }

      const pubMs = Date.parse(a.published_at);
      if (Number.isNaN(pubMs)) return false;
      return pubMs >= monthStartMs && pubMs <= monthEndMs;
    }).slice(0, 3);
  }, [announcements, currentMonth]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Single-Month Calendar (Clean & Spacious) */}
      <div className="lg:col-span-8 glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-tech-600 dark:text-tech-400">
              Kalender Semester 1 • Pekan 1–16
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {currentMonth.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={monthIdx === 0}
              onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {MONTHS.map((m, idx) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMonthIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                    idx === monthIdx
                      ? "bg-upi-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {m.shortLabel}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={monthIdx === MONTHS.length - 1}
              onClick={() => setMonthIdx((i) => Math.min(MONTHS.length - 1, i + 1))}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 transition-colors"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-8 gap-1.5 text-[11px] font-mono font-bold text-center text-slate-500 dark:text-slate-400 mb-2">
          <span className="text-rose-500">Min</span>
          <span>Sen</span>
          <span>Sel</span>
          <span>Rab</span>
          <span>Kam</span>
          <span>Jum</span>
          <span>Sab</span>
          <span className="text-tech-600 dark:text-tech-400">Pekan</span>
        </div>

        {/* Rows */}
        <div className="space-y-1.5">
          {rows.map((row, rowIdx) => {
            const sampleDay = row[1] ?? row[4] ?? row[5];
            const sampleIso = sampleDay
              ? toIsoDate(currentMonth.year, currentMonth.monthIndex, sampleDay)
              : "";
            const weekInfo = sampleIso
              ? WEEK_RANGES.find((w) => sampleIso >= w.start && sampleIso <= w.end)
              : undefined;

            return (
              <div key={rowIdx} className="grid grid-cols-8 gap-1.5 items-stretch">
                {row.map((day, colIdx) => {
                  if (!day) {
                    return (
                      <div
                        key={colIdx}
                        className="h-12 sm:h-14 rounded-xl bg-slate-100/40 dark:bg-slate-900/20"
                      />
                    );
                  }
                  const iso = toIsoDate(currentMonth.year, currentMonth.monthIndex, day);
                  const info = DATE_MAP[iso];
                  const category: DayCategory =
                    colIdx === 0 ? "minggu" : info?.category ?? "kosong";
                  const isToday = iso === todayIso;

                  return (
                    <div
                      key={colIdx}
                      title={info?.note || info?.label || iso}
                      className={`h-12 sm:h-14 rounded-xl border px-1 py-1 flex flex-col justify-between text-center transition-all ${
                        CATEGORY_STYLE[category]
                      } ${
                        isToday
                          ? "ring-2 ring-upi-600 dark:ring-upi-400 font-extrabold"
                          : ""
                      }`}
                    >
                      <span className="text-xs font-bold leading-none mt-0.5">{day}</span>
                      {info?.label && (
                        <span className="text-[9px] font-mono leading-none truncate">
                          {info.label}
                        </span>
                      )}
                    </div>
                  );
                })}
                <div className="h-12 sm:h-14 rounded-xl flex items-center justify-center text-[11px] font-mono font-bold text-tech-700 dark:text-tech-300 bg-tech-50/70 dark:bg-tech-950/30">
                  {weekInfo ? `P${weekInfo.week}` : "—"}
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact Legend */}
        <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-slate-600 dark:text-slate-400">
          {[
            { label: "Kuliah Kampus", cls: "bg-emerald-300 dark:bg-emerald-700" },
            { label: "PPL 1", cls: "bg-amber-300 dark:bg-amber-700" },
            { label: "UTS", cls: "bg-teal-400 dark:bg-teal-600" },
            { label: "UAS", cls: "bg-indigo-400 dark:bg-indigo-600" },
            { label: "Libur Nasional", cls: "bg-sky-300 dark:bg-sky-700" },
            { label: "Input Nilai", cls: "bg-violet-300 dark:bg-violet-700" },
          ].map((leg) => (
            <span key={leg.label} className="inline-flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-sm ${leg.cls} inline-block`} />
              {leg.label}
            </span>
          ))}
        </div>
      </div>

      {/* Right: Clean Sidebar (Active Week, Milestones, Note) */}
      <div className="lg:col-span-4 space-y-4">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pekan Berjalan</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {activeWeek
              ? `Pekan ${activeWeek.week} — ${activeWeek.summary}`
              : "Di luar rentang pekan aktif perkuliahan"}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Flag className="w-3.5 h-3.5" />
              <span>Agenda Penting</span>
            </span>
            <Link
              href="/journey"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-upi-600 dark:text-upi-400 hover:underline"
            >
              <span>2 Semester</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {SEMESTER_MILESTONES.map((m) => (
              <li key={m.date} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{m.label}</p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  {m.dateLabel}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {monthNotes.length > 0 && (
          <div className="rounded-2xl border border-upi-200 dark:border-upi-800/70 bg-upi-50/50 dark:bg-upi-950/20 p-4 space-y-2.5 text-left">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-upi-700 dark:text-upi-300">
              <Info className="w-4 h-4 shrink-0" />
              <span>Catatan Bulan Ini</span>
            </div>
            <ul className="divide-y divide-upi-200/60 dark:divide-upi-800/50">
              {monthNotes.map((note) => {
                const rombel = getAnnouncementTargetRombel(note);
                return (
                  <li key={note.id} className="py-2 first:pt-0 last:pb-0 text-xs space-y-1">
                    {(note.badge_label?.trim() || rombel !== "ALL") && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {note.badge_label?.trim() && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-upi-100 text-upi-700 dark:bg-upi-950 dark:text-upi-300">
                            {note.badge_label.trim()}
                          </span>
                        )}
                        {rombel !== "ALL" && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-tech-50 text-tech-700 dark:bg-tech-950 dark:text-tech-300">
                            Kelas {rombel}
                          </span>
                        )}
                      </div>
                    )}
                    <p className="font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                      {note.title}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
