"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckSquare,
  Square,
  RotateCcw,
  ExternalLink,
  ChevronDown,
  FileText,
  Copy,
  Check,
  Calendar,
} from "lucide-react";
import { usePreferredRombel } from "@/lib/rombel-pref";

type TaskPeriod = "uts" | "uas" | "pendukung";

interface LmsTaskItem {
  id: string;
  label: string;
  period: TaskPeriod;
}

export interface LmsCourse {
  code: string;
  name: string;
  isSupport?: boolean;
  periodRange?: string;
  lmsUrlA?: string;
  lmsUrlShared?: string;
  items: LmsTaskItem[];
}

function makeTopicTasks(
  courseCode: string,
  period: TaskPeriod,
  topics: { topic: number; count: number; prefix?: string }[]
): LmsTaskItem[] {
  const result: LmsTaskItem[] = [];
  for (const t of topics) {
    const prefix = t.prefix ?? "Tugas";
    for (let i = 1; i <= t.count; i += 1) {
      result.push({
        id: `${courseCode}-${period}-t${t.topic}-${i}`,
        label: `${prefix} ${t.topic}.${i}`,
        period,
      });
    }
  }
  return result;
}

export const LMS_COURSES: LmsCourse[] = [
  {
    code: "PPDP",
    name: "Pemahaman tentang Peserta Didik dan Pembelajaran",
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/121520",
    items: [
      ...makeTopicTasks("PPDP", "uts", [
        { topic: 1, count: 3 },
        { topic: 2, count: 3 },
      ]),
      ...makeTopicTasks("PPDP", "uas", [
        { topic: 3, count: 3 },
        { topic: 4, count: 3 },
      ]),
    ],
  },
  {
    code: "FPPN",
    name: "Filosofi Pendidikan dan Pendidikan Nilai",
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/121518",
    items: [
      ...makeTopicTasks("FPPN", "uts", [
        { topic: 1, count: 2 },
        { topic: 2, count: 4 },
      ]),
      ...makeTopicTasks("FPPN", "uas", [
        { topic: 3, count: 3 },
        { topic: 4, count: 3 },
      ]),
    ],
  },
  {
    code: "PMA",
    name: "Pembelajaran Mendalam dan Asesmen (Dasar)",
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/121352",
    items: [
      ...makeTopicTasks("PMA", "uts", [
        { topic: 1, count: 2 },
        { topic: 2, count: 2 },
      ]),
      ...makeTopicTasks("PMA", "uas", [
        { topic: 3, count: 2 },
        { topic: 4, count: 2 },
      ]),
    ],
  },
  {
    code: "PPB",
    name: "Pola Pikir Bertumbuh (Growth Mindset)",
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/121519",
    items: [
      ...makeTopicTasks("PPB", "uts", [
        { topic: 1, count: 3, prefix: "LK" },
        { topic: 2, count: 4, prefix: "LK" },
      ]),
      ...makeTopicTasks("PPB", "uas", [
        { topic: 3, count: 3, prefix: "LK" },
        { topic: 4, count: 3, prefix: "LK" },
      ]),
    ],
  },
  {
    code: "PPK",
    name: "Perencanaan dan Perancangan Kurikulum",
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/124093",
    items: [
      ...makeTopicTasks("PPK", "uts", [
        { topic: 1, count: 3 },
        { topic: 2, count: 3 },
        { topic: 3, count: 3 },
      ]),
      ...makeTopicTasks("PPK", "uas", [
        { topic: 4, count: 3 },
        { topic: 5, count: 3 },
      ]),
    ],
  },
  {
    code: "LKM",
    name: "Literasi Kesehatan Mental",
    isSupport: true,
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/121354",
    items: [
      { id: "LKM-1", label: "LK 1.1", period: "pendukung" },
      { id: "LKM-2", label: "LK 1.2", period: "pendukung" },
      { id: "LKM-3", label: "LK 1.3", period: "pendukung" },
      { id: "LKM-tes", label: "Tes Akhir", period: "pendukung" },
    ],
  },
  {
    code: "PPKPT",
    name: "Pencegahan & Penanganan Kekerasan di PT",
    isSupport: true,
    periodRange: "26 Nov 2026 – 23 Apr 2027",
    lmsUrlA: "https://lms.guru.kemendikdasmen.go.id/courses/121356",
    items: Array.from({ length: 9 }, (_, idx) => ({
      id: `PPKPT-m${idx + 1}`,
      label: `Latihan Modul ${idx + 1}`,
      period: "pendukung" as const,
    })),
  },
  {
    code: "INKLUSIF",
    name: "Pendidikan Inklusif Tingkat Dasar",
    isSupport: true,
    periodRange: "09 Des 2026 – 16 Apr 2027",
    lmsUrlShared: "https://lms-lti.guru.kemendikdasmen.go.id/diklat-diikuti/36099",
    items: [
      {
        id: "INKLUSIF-selesai",
        label: "Selesaikan Diklat & Evaluasi",
        period: "pendukung",
      },
    ],
  },
];

export const LMS_STORAGE_KEY = "syntax26_lms_task_progress_v1";
const NAME_STORAGE_KEY = "syntax26_lms_filename_prefs_v1";
export const RUANG_GTK_URL = "https://guru.kemendikdasmen.go.id/";
const MATRIKULASI_URL_A = "https://lms-lti.guru.kemendikdasmen.go.id/diklat-diikuti/35715";

type FilterTab = "all" | "uts" | "uas" | "pendukung";

export function LmsTaskTracker() {
  const [preferredRombel] = usePreferredRombel("A");
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [expandedCode, setExpandedCode] = useState<string | null>(null);

  // Collapsible Filename Helper state
  const [showHelper, setShowHelper] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [studentRombel, setStudentRombel] = useState<"A" | "B">("A");
  const [helperCourse, setHelperCourse] = useState("PPB");
  const [helperTask, setHelperTask] = useState("LK 1.1");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LMS_STORAGE_KEY);
      if (raw) setCheckedMap(JSON.parse(raw) as Record<string, boolean>);
      const rawPrefs = localStorage.getItem(NAME_STORAGE_KEY);
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs) as { name?: string; rombel?: "A" | "B" };
        if (parsed.name) setStudentName(parsed.name);
        if (parsed.rombel === "A" || parsed.rombel === "B") setStudentRombel(parsed.rombel);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LMS_STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // ignore
    }
  }, [checkedMap, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        NAME_STORAGE_KEY,
        JSON.stringify({ name: studentName, rombel: studentRombel })
      );
    } catch {
      // ignore
    }
  }, [studentName, studentRombel, hydrated]);

  const toggleItem = (id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totals = useMemo(() => {
    let total = 0;
    let done = 0;
    for (const c of LMS_COURSES) {
      for (const item of c.items) {
        total += 1;
        if (checkedMap[item.id]) done += 1;
      }
    }
    return {
      total,
      done,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [checkedMap]);

  const visibleCourses = useMemo(() => {
    return LMS_COURSES.map((course) => ({
      ...course,
      filteredItems:
        filter === "all"
          ? course.items
          : course.items.filter((it) => it.period === filter),
    })).filter((c) => c.filteredItems.length > 0);
  }, [filter]);

  const selectedHelperCourseObj =
    LMS_COURSES.find((c) => c.code === helperCourse) ?? LMS_COURSES[0];

  const generatedFilename = useMemo(() => {
    const cleanName = (studentName.trim() || "NamaLengkap")
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, "_");
    const cleanTask = helperTask.replace(/\s+/g, "");
    return `Kelas${studentRombel}_${cleanName}_${helperCourse}_${cleanTask}`;
  }, [studentName, studentRombel, helperCourse, helperTask]);

  const handleCopyFilename = async () => {
    try {
      await navigator.clipboard.writeText(generatedFilename);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Header & Progress */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Tracker Tugas &amp; LK LMS
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              5 MK Inti (tatap muka + LMS) &amp; 3 MK Pendukung (asinkron LMS). Progres tersimpan otomatis di browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHelper((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                showHelper
                  ? "bg-tech-50 dark:bg-tech-950/50 border-tech-300 dark:border-tech-700 text-tech-700 dark:text-tech-300"
                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Format Nama File</span>
            </button>
            <a
              href={RUANG_GTK_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
            >
              <span>Ruang GTK</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Single Clean Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-600 dark:text-slate-400">
              Progres Pribadi: <strong className="text-slate-900 dark:text-white">{totals.done} / {totals.total}</strong> item
            </span>
            <div className="flex items-center gap-3">
              <span className="font-bold text-upi-600 dark:text-upi-400">{totals.pct}%</span>
              {totals.done > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedMap({})}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-upi-600 to-tech-500 transition-all duration-300"
              style={{ width: `${totals.pct}%` }}
            />
          </div>
        </div>

        {/* Collapsible Filename Helper */}
        {showHelper && (
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Nama Anda..."
                className="sm:col-span-2 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-upi-500"
              />
              <select
                value={studentRombel}
                onChange={(e) => setStudentRombel(e.target.value as "A" | "B")}
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-upi-500"
              >
                <option value="A">Kelas A</option>
                <option value="B">Kelas B</option>
              </select>
              <select
                value={helperCourse}
                onChange={(e) => {
                  const code = e.target.value;
                  setHelperCourse(code);
                  const found = LMS_COURSES.find((c) => c.code === code);
                  if (found && found.items[0]) setHelperTask(found.items[0].label);
                }}
                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-upi-500"
              >
                {LMS_COURSES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <select
                value={helperTask}
                onChange={(e) => setHelperTask(e.target.value)}
                className="sm:w-44 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-upi-500"
              >
                {selectedHelperCourseObj.items.map((it) => (
                  <option key={it.id} value={it.label}>
                    {it.label}
                  </option>
                ))}
              </select>
              <div className="flex-1 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
                <code className="text-xs font-mono text-slate-800 dark:text-slate-200 truncate">
                  {generatedFilename}
                </code>
                <button
                  type="button"
                  onClick={handleCopyFilename}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Disalin" : "Salin"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {(
            [
              { id: "all", label: "Semua (8)" },
              { id: "uts", label: "Sebelum UTS" },
              { id: "uas", label: "Sebelum UAS" },
              { id: "pendukung", label: "MK Pendukung (3)" },
            ] as { id: FilterTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion Course List (Spacious, Uncluttered) */}
      <div className="space-y-3">
        {visibleCourses.map((course) => {
          const courseDone = course.filteredItems.filter((i) => checkedMap[i.id]).length;
          const courseTotal = course.filteredItems.length;
          const coursePct = courseTotal > 0 ? Math.round((courseDone / courseTotal) * 100) : 0;
          const isOpen = expandedCode === course.code;

          return (
            <div
              key={course.code}
              className="glass-card rounded-2xl overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => setExpandedCode(isOpen ? null : course.code)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-upi-600 dark:text-upi-400">
                      {course.code}
                    </span>
                    {course.isSupport && (
                      <span className="text-[10px] font-mono text-teal-700 dark:text-teal-400">
                        • MK Pendukung (Asinkron)
                      </span>
                    )}
                    {course.periodRange && (
                      <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
                        • {course.periodRange}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                    {course.name}
                  </h3>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="hidden sm:flex items-center gap-2.5 w-32">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          coursePct === 100 ? "bg-emerald-500" : "bg-upi-600"
                        }`}
                        style={{ width: `${coursePct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 w-10 text-right">
                      {courseDone}/{courseTotal}
                    </span>
                  </div>
                  <span className="sm:hidden text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {courseDone}/{courseTotal}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-upi-600" : ""
                    }`}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-3 border-t border-slate-200/70 dark:border-slate-800/70 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{course.periodRange || "Semester 1 (2026/2027)"}</span>
                    </span>
                    {(() => {
                      const directUrl = course.lmsUrlShared
                        ? course.lmsUrlShared
                        : preferredRombel === "A" && course.lmsUrlA
                        ? course.lmsUrlA
                        : RUANG_GTK_URL;
                      return (
                        <a
                          href={directUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold bg-upi-50 hover:bg-upi-100 text-upi-700 dark:bg-upi-950/60 dark:hover:bg-upi-900/60 dark:text-upi-300 border border-upi-200/70 dark:border-upi-800/60 transition-colors"
                        >
                          <span>Buka LMS</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      );
                    })()}
                  </div>

                  {(["uts", "uas", "pendukung"] as TaskPeriod[]).map((period) => {
                    const periodItems = course.filteredItems.filter(
                      (it) => it.period === period
                    );
                    if (periodItems.length === 0) return null;

                    const periodLabel =
                      period === "uts"
                        ? "Sebelum UTS"
                        : period === "uas"
                        ? "Sebelum UAS"
                        : "MK Pendukung (Asinkron)";

                    return (
                      <div key={period}>
                        {!course.isSupport && (
                          <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                            {periodLabel} ({periodItems.filter((i) => checkedMap[i.id]).length}/{periodItems.length})
                          </p>
                        )}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {periodItems.map((item) => {
                            const checked = Boolean(checkedMap[item.id]);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleItem(item.id)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-left transition-all border ${
                                  checked
                                    ? "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 line-through decoration-emerald-500/60"
                                    : "bg-white/80 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-upi-300 dark:hover:border-upi-700"
                                }`}
                              >
                                {checked ? (
                                  <CheckSquare className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Square className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                                )}
                                <span className="truncate">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Arsip Ringkas Diklat Pra-Perkuliahan */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-200/70 dark:border-slate-800/70">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
              PRA-PERKULIAHAN • SELESAI
            </span>
            <span className="text-slate-500 dark:text-slate-400">22 Nov – 06 Des 2026</span>
          </div>
          <p className="mt-1 font-bold text-sm text-slate-900 dark:text-white">
            Matrikulasi Umum PPG Calon Guru Gelombang 2 (UPI)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Diklat pengantar sebelum orientasi; tidak dihitung dalam progres tugas aktif Semester 1.
          </p>
        </div>
        <a
          href={preferredRombel === "A" ? MATRIKULASI_URL_A : RUANG_GTK_URL}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span>Arsip LMS</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
