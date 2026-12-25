"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  MapPin,
  School,
  Users,
  Compass,
  GraduationCap,
  Navigation,
  Search,
} from "lucide-react";
import { FadeIn, PageHeader, UpcomingBanner } from "./MotionPrimitives";
import type { Member, PplSchool, SchoolLevel } from "@/types/database";

const PplLeafletMap = dynamic(() => import("./PplLeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[420px] sm:h-[500px] rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 animate-pulse flex items-center justify-center text-sm font-mono text-slate-500">
      Memuat peta interaktif Bandung &amp; UPI...
    </div>
  ),
});

export function PplMapClient({
  schools,
  members,
}: {
  schools: PplSchool[];
  members: Member[];
}) {
  const [focusedSchoolId, setFocusedSchoolId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<"ALL" | SchoolLevel>("ALL");
  const [dplFilter, setDplFilter] = useState<string>("ALL");
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const dplOptions = useMemo(() => {
    const names = Array.from(
      new Set(
        schools
          .map((s) => s.dpl_name?.trim())
          .filter((name): name is string => Boolean(name))
      )
    );
    return names.sort((a, b) => a.localeCompare(b, "id"));
  }, [schools]);

  const handleFocusSchool = (schoolId: string) => {
    setFocusedSchoolId(schoolId);
    mapContainerRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const filteredSchools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return schools.filter((school) => {
      if (levelFilter !== "ALL" && school.level !== levelFilter) return false;
      if (dplFilter !== "ALL" && (school.dpl_name || "").trim() !== dplFilter) {
        return false;
      }
      if (!q) return true;
      const assigned = members.filter((m) => m.ppl_school_id === school.id);
      return (
        school.name.toLowerCase().includes(q) ||
        school.address.toLowerCase().includes(q) ||
        (school.dpl_name || "").toLowerCase().includes(q) ||
        assigned.some((m) => m.full_name.toLowerCase().includes(q))
      );
    });
  }, [schools, members, searchQuery, levelFilter, dplFilter]);

  return (
    <div>
      <PageHeader
        badge="Peta Interaktif • OpenStreetMap"
        title="Peta Sebaran Sekolah Mitra PPL"
        description="Memetakan penempatan Praktik Pengalaman Lapangan (PPL 1 & PPL 2) mahasiswa PPG Calon Guru Informatika dan PPLG UPI."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {schools.length === 0 && (
          <UpcomingBanner
            stageLabel="Menuju Fase PPL 1 (Semester 1)"
            title="Penempatan Sekolah Mitra PPL Akan Segera Diumumkan"
            description="Saat ini peta berpusat di Kampus UPI Bumi Siliwangi sebagai titik awal perjalanan kita. Begitu sekolah mitra PPL ditetapkan dan diinput melalui Panel Admin, seluruh pin sekolah beserta daftar mahasiswa penempatan akan tampil interaktif di peta ini."
          />
        )}

        {/* Map Legend + Interactive Map */}
        <FadeIn>
          <div ref={mapContainerRef} className="glass-card rounded-3xl p-4 sm:p-5 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Compass className="w-4 h-4 text-upi-600" />
                <span>Peta Sebaran LPTK UPI &amp; Sekolah Mitra</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-upi-600 inline-block" />
                  Kampus UPI (Bumi Siliwangi)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-tech-600 inline-block" />
                  Sekolah Mitra PPL (
                  {filteredSchools.length === schools.length
                    ? schools.length
                    : `${filteredSchools.length}/${schools.length}`}
                  )
                </span>
              </div>
            </div>

            <PplLeafletMap
              schools={filteredSchools}
              members={members}
              focusedSchoolId={focusedSchoolId}
            />
          </div>
        </FadeIn>

        {/* School Cards List with Search & Level Filter */}
        {schools.length > 0 && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <School className="w-5 h-5 text-tech-600" />
                <span>
                  Daftar Sekolah Mitra ({filteredSchools.length}/{schools.length})
                </span>
              </h2>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari sekolah, mahasiswa, DPL..."
                    className="w-full sm:w-64 pl-8 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-upi-500"
                  />
                </div>
                <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 self-start">
                  {(["ALL", "SMK", "SMA", "SMP"] as const).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setLevelFilter(lv)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                        levelFilter === lv
                          ? "bg-upi-600 text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {lv === "ALL" ? "Semua" : lv}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {dplOptions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 mr-1">
                  <GraduationCap className="w-3.5 h-3.5 text-tech-600 dark:text-tech-400" />
                  Filter DPL:
                </span>
                <button
                  type="button"
                  onClick={() => setDplFilter("ALL")}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    dplFilter === "ALL"
                      ? "bg-tech-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  Semua DPL
                </button>
                {dplOptions.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setDplFilter(name)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                      dplFilter === name
                        ? "bg-tech-600 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}

            {filteredSchools.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-500">
                Tidak ada sekolah atau mahasiswa yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSchools.map((school) => {
                  const assigned = members.filter(
                    (m) => m.ppl_school_id === school.id
                  );
                  const isFocused = focusedSchoolId === school.id;
                  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${school.latitude},${school.longitude}`;
                  return (
                    <div
                      key={school.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleFocusSchool(school.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleFocusSchool(school.id);
                        }
                      }}
                      className={`cursor-pointer text-left glass-card rounded-2xl p-5 flex flex-col justify-between gap-3 transition-all hover:shadow-md ${
                        isFocused
                          ? "ring-2 ring-upi-500 border-upi-400"
                          : "hover:border-tech-300 dark:hover:border-tech-700"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-tech-50 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300">
                            {school.level}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                            <Users className="w-3.5 h-3.5" />
                            {assigned.length} Mahasiswa
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-bold text-base text-slate-900 dark:text-white">
                          {school.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-upi-500" />
                          <span>{school.address}</span>
                        </p>
                        {school.dpl_name && (
                          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                            <GraduationCap className="w-3.5 h-3.5 shrink-0 text-tech-600 dark:text-tech-400" />
                            <span className="truncate">DPL: {school.dpl_name}</span>
                          </p>
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-mono text-[11px]">
                          Klik untuk fokus peta
                        </span>
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-bold text-upi-600 dark:text-upi-400 hover:underline"
                        >
                          <Navigation className="w-3 h-3" />
                          <span>Rute Maps</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
