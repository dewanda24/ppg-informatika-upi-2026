"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles, Clock, Search, PenTool, Rocket, BarChart3, Send } from "lucide-react";
import Link from "next/link";

export function FadeIn({
  children,
  delay = 0,
  direction = "up",
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  className?: string;
}) {
  const offset = 22;
  const initial = {
    opacity: 0,
    x: direction === "left" ? offset : direction === "right" ? -offset : 0,
    y: direction === "up" ? offset : direction === "down" ? -offset : 0,
  };

  return (
    <motion.div
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = "",
  staggerDelay = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
  duration = 1.1,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (value === 0) {
      setDisplay(0);
      return;
    }
    let startTime: number | null = null;
    let frameId = 0;

    const animate = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [inView, value, duration]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export function PageHeader({
  badge,
  title,
  description,
}: {
  badge: string;
  title: string;
  description: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-950 pt-28 pb-12">
      <div className="absolute inset-0 bg-tech-grid opacity-80 pointer-events-none" />
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-upi-500/8 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-amber-500/8 blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold bg-upi-50 text-upi-700 border border-upi-200/90 dark:bg-upi-950/60 dark:text-upi-300 dark:border-upi-800/60 mb-4"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{badge}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="mt-3.5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed"
        >
          {description}
        </motion.p>
      </div>
    </section>
  );
}

export function UpcomingBanner({
  stageLabel = "Tahapan Akan Ditempuh",
  title,
  description,
  ctaHref,
  ctaLabel,
}: {
  stageLabel?: string;
  title: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className="relative overflow-hidden rounded-3xl border border-dashed border-upi-300 dark:border-upi-800/80 bg-gradient-to-br from-upi-50/70 via-white to-amber-50/50 dark:from-upi-950/30 dark:via-slate-900 dark:to-slate-900 p-6 sm:p-8 text-center"
    >
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-upi-200 dark:border-upi-800 text-xs font-mono font-semibold text-upi-700 dark:text-upi-300 mb-4 shadow-sm">
        <Clock className="w-3.5 h-3.5 animate-pulse" />
        <span>{stageLabel}</span>
      </div>
      <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
        {description}
      </p>
      {ctaHref && ctaLabel && (
        <div className="mt-6">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-upi-600 text-white hover:bg-upi-700 transition-colors shadow-sm"
          >
            {ctaLabel}
          </Link>
        </div>
      )}
    </motion.div>
  );
}

/**
 * Variasi Upcoming State informatif khusus untuk Proyek Kepemimpinan (Semester 2)
 */
export function LeadershipRoadmapCard({ showSubmitCta = true }: { showSubmitCta?: boolean }) {
  const steps = [
    {
      num: "01",
      title: "Identifikasi",
      desc: "Memetakan kebutuhan literasi digital & Informatika di sekolah atau komunitas sasaran.",
      icon: Search,
      color: "bg-upi-50 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300",
    },
    {
      num: "02",
      title: "Perancangan",
      desc: "Menyusun proposal, modul pelatihan, tim pelaksana Kelas A & B, serta mitra kolaborasi.",
      icon: PenTool,
      color: "bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300",
    },
    {
      num: "03",
      title: "Implementasi",
      desc: "Pelaksanaan aksi nyata berupa workshop, pelatihan AI/coding, atau media edukasi digital.",
      icon: Rocket,
      color: "bg-tech-50 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300",
    },
    {
      num: "04",
      title: "Evaluasi & Dampak",
      desc: "Refleksi kebermanfaatan program dan publikasi dokumentasi karya di etalase ini.",
      icon: BarChart3,
      color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className="bento-card p-6 sm:p-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
            <Clock className="w-3.5 h-3.5" />
            Agenda Semester 2 • Sedang Dipersiapkan
          </span>
          <h3 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Alur Proyek Kepemimpinan Kelas A &amp; Kelas B
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Karena angkatan masih berada di awal Semester 1, berikut 4 tahapan yang akan
            kami tempuh sebelum dokumentasi proyek unggulan tampil di sini.
          </p>
        </div>

        {showSubmitCta && (
          <Link
            href="/submit?tab=work"
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors self-start md:self-auto"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim Karya Awal</span>
          </Link>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.num}
              className="rounded-2xl p-4 bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="font-mono text-xs font-extrabold text-slate-400">
                  {s.num}
                </span>
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                {s.title}
              </h4>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {s.desc}
              </p>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
