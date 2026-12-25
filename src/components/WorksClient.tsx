"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Award, ExternalLink, Send, Layers, Sparkles } from "lucide-react";
import { LeadershipRoadmapCard, PageHeader, UpcomingBanner } from "./MotionPrimitives";
import { isSafeHref } from "@/lib/announcements";
import type { WorkCategory, WorkItem } from "@/types/database";

const CATEGORIES: ("Semua" | WorkCategory)[] = [
  "Semua",
  "Proyek Kepemimpinan",
  "Modul Ajar",
  "Media Pembelajaran",
  "Aplikasi & Web",
];

export function WorksClient({ works }: { works: WorkItem[] }) {
  const [category, setCategory] = useState<"Semua" | WorkCategory>("Semua");

  const featuredLeadership = useMemo(
    () =>
      works.filter(
        (w) => w.is_featured || w.category === "Proyek Kepemimpinan"
      ),
    [works]
  );

  const filtered = useMemo(() => {
    if (category === "Semua") return works;
    return works.filter((w) => w.category === category);
  }, [works, category]);

  return (
    <div>
      <PageHeader
        badge="Showcase Portofolio Angkatan"
        title="Etalase Karya & Proyek Kepemimpinan"
        description="Kumpulan Modul Ajar Kurikulum Merdeka, Media Pembelajaran interaktif, Aplikasi Edukasi, serta dokumentasi Proyek Kepemimpinan calon guru Informatika UPI."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Featured Proyek Kepemimpinan Section */}
        <div>
          <div className="flex items-center gap-2 mb-5">
            <Award className="w-5 h-5 text-upi-600" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Sorotan Proyek Kepemimpinan
            </h2>
          </div>

          {featuredLeadership.length === 0 ? (
            <LeadershipRoadmapCard showSubmitCta={false} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredLeadership.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl p-6 bg-gradient-to-br from-upi-50 via-white to-tech-50 dark:from-upi-950/40 dark:via-slate-900 dark:to-tech-950/40 border border-upi-200/80 dark:border-upi-800/60 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-upi-600 text-white">
                      <Sparkles className="w-3 h-3" />
                      Featured • {item.category}
                    </span>
                    <h3 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-upi-200/60 dark:border-upi-800/50 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Oleh: {item.author_name} ({item.rombel === "Kolaborasi" ? "Kolaborasi" : `Kelas ${item.rombel}`})
                    </span>
                    {isSafeHref(item.external_url) && (
                      <a
                        href={item.external_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
                      >
                        <span>Buka Karya</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* All Works Catalog */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-tech-600" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                Katalog Karya &amp; Perangkat Ajar
              </h2>
            </div>

            <Link
              href="/submit?tab=work"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 hover:bg-upi-700 text-white self-start sm:self-auto transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Karya / Modul</span>
            </Link>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-8">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  category === cat
                    ? "text-white"
                    : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {category === cat && (
                  <motion.span
                    layoutId="works-category-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-tech-600 shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <UpcomingBanner
              stageLabel="Awal Semester 1 • Siap Diisi"
              title="Belum Ada Karya di Kategori Ini"
              description="Mulai dari tugas perangkat ajar Semester 1, LKPD interaktif, hingga proyek aplikasi edukasi—teman-teman angkatan sudah bisa mengirimkan karya pertamanya kapan saja!"
              ctaHref="/submit?tab=work"
              ctaLabel="Kirim Karya Pertamamu"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((work) => (
                <motion.article
                  key={work.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    {work.thumbnail_url && (
                      <div className="h-44 overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={work.thumbnail_url}
                          alt={work.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-tech-50 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300">
                        {work.category}
                      </span>
                      <h3 className="mt-2.5 font-bold text-lg text-slate-900 dark:text-white leading-snug">
                        {work.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                        {work.description}
                      </p>
                      {work.tags?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {work.tags.map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 truncate">
                      {work.author_name} • {work.rombel === "Kolaborasi" ? "Kolaborasi" : `Kelas ${work.rombel}`}
                    </span>
                    {isSafeHref(work.external_url) && (
                      <a
                        href={work.external_url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 font-bold text-upi-600 dark:text-upi-400 hover:underline"
                      >
                        <span>Buka</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
