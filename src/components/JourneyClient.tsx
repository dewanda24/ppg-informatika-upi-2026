"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { CheckCircle2, Clock, CircleDashed, Calendar, Sparkles } from "lucide-react";
import { PageHeader } from "./MotionPrimitives";
import type { TimelineEvent } from "@/types/database";

export function JourneyClient({ events }: { events: TimelineEvent[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 85%"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
  });

  const completedCount = events.filter((e) => e.status === "completed").length;
  const ongoingEvent = events.find((e) => e.status === "ongoing");

  return (
    <div>
      <PageHeader
        badge="Peta Jalan 2 Semester • 2026–2027"
        title="Perjalanan PPG Calon Guru"
        description="Rekam jejak langkah demi langkah mahasiswa PPG Informatika & PPLG UPI—mulai dari Lapor Diri hingga Pengukuhan Guru Profesional."
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Progress Summary Banner */}
        <div className="glass-card rounded-2xl p-5 sm:p-6 mb-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-upi-600 dark:text-upi-400 font-bold">
              Progres Angkatan Saat Ini
            </p>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {ongoingEvent
                ? `Sedang Menjalani: ${ongoingEvent.title}`
                : "Awal Semester 1 — Perjalanan Baru Dimulai"}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {completedCount} dari {events.length} tahapan utama telah dilalui. Tahapan
              berikutnya akan otomatis diperbarui saat angkatan memasukinya.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-3">
            <div className="text-right">
              <span className="font-mono text-2xl font-extrabold text-upi-600 dark:text-upi-400">
                {Math.round(((completedCount + (ongoingEvent ? 0.5 : 0)) / Math.max(events.length, 1)) * 100)}%
              </span>
              <span className="block text-[11px] text-slate-500">Perjalanan</span>
            </div>
          </div>
        </div>

        {/* Interactive Scroll-Linked Timeline */}
        <div ref={containerRef} className="relative">
          {/* Base line */}
          <div className="absolute left-5 md:left-1/2 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800 -translate-x-1/2" />
          {/* Animated progress line */}
          <motion.div
            style={{ scaleY }}
            className="absolute left-5 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500 via-upi-500 to-tech-500 origin-top -translate-x-1/2"
          />

          <div className="space-y-8 md:space-y-12">
            {events.map((ev, index) => {
              const isLeft = index % 2 === 0;
              const statusMeta = {
                completed: {
                  label: "Selesai",
                  icon: CheckCircle2,
                  dotClass:
                    "bg-emerald-500 text-white ring-4 ring-emerald-100 dark:ring-emerald-950",
                  badgeClass:
                    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800",
                },
                ongoing: {
                  label: "Sedang Berlangsung",
                  icon: Clock,
                  dotClass:
                    "bg-upi-600 text-white ring-4 ring-upi-200 dark:ring-upi-950 animate-pulse",
                  badgeClass:
                    "bg-upi-50 text-upi-700 border-upi-200 dark:bg-upi-950/70 dark:text-upi-300 dark:border-upi-800",
                },
                upcoming: {
                  label: "Akan Ditempuh",
                  icon: CircleDashed,
                  dotClass:
                    "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400 ring-4 ring-slate-100 dark:ring-slate-900",
                  badgeClass:
                    "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
                },
              }[ev.status];

              const Icon = statusMeta.icon;

              return (
                <motion.div
                  key={ev.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: 0.05 }}
                  className={`relative flex flex-col md:flex-row items-start ${
                    isLeft ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
                >
                  {/* Node dot */}
                  <div
                    className={`absolute left-5 md:left-1/2 -translate-x-1/2 w-10 h-10 rounded-full flex items-center justify-center z-10 ${statusMeta.dotClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Spacer for desktop zigzag */}
                  <div className="hidden md:block md:w-1/2" />

                  {/* Card */}
                  <div
                    className={`w-full md:w-1/2 pl-14 md:pl-0 ${
                      isLeft ? "md:pr-12" : "md:pl-12"
                    }`}
                  >
                    <div
                      className={`rounded-2xl p-5 sm:p-6 border transition-all ${
                        ev.status === "ongoing"
                          ? "bg-white dark:bg-slate-900 border-upi-400 dark:border-upi-600 shadow-lg ring-1 ring-upi-500/20"
                          : ev.status === "upcoming"
                          ? "bg-slate-50/80 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-700"
                          : "glass-card"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {ev.event_date}
                        </span>
                      </div>

                      <p className="text-[11px] font-mono uppercase tracking-wider text-tech-600 dark:text-tech-400 font-bold">
                        {ev.phase}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                        {ev.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {ev.description}
                      </p>

                      {ev.status === "upcoming" && (
                        <div className="mt-3 pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <Sparkles className="w-3.5 h-3.5 text-upi-500" />
                          <span>Nantikan cerita &amp; dokumentasi kami di tahap ini</span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
