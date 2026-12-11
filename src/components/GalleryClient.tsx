"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { PageHeader, UpcomingBanner } from "./MotionPrimitives";
import type { GalleryCategory, GalleryItem } from "@/types/database";

const CATEGORIES: ("Semua" | GalleryCategory)[] = [
  "Semua",
  "Orientasi",
  "Perkuliahan",
  "Kebersamaan",
  "PPL",
  "Proyek Kepemimpinan",
];

export function GalleryClient({ items }: { items: GalleryItem[] }) {
  const [category, setCategory] = useState<"Semua" | GalleryCategory>("Semua");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const filtered = useMemo(() => {
    if (category === "Semua") return items;
    return items.filter((item) => item.category === category);
  }, [items, category]);

  const lightboxIndex = lightbox
    ? filtered.findIndex((i) => i.id === lightbox.id)
    : -1;

  const showPrev = () => {
    if (filtered.length <= 1 || lightboxIndex === -1) return;
    const prevIdx = (lightboxIndex - 1 + filtered.length) % filtered.length;
    setLightbox(filtered[prevIdx]);
  };

  const showNext = () => {
    if (filtered.length <= 1 || lightboxIndex === -1) return;
    const nextIdx = (lightboxIndex + 1) % filtered.length;
    setLightbox(filtered[nextIdx]);
  };

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowLeft") {
        setLightbox((curr) => {
          if (!curr || filtered.length <= 1) return curr;
          const idx = filtered.findIndex((i) => i.id === curr.id);
          if (idx === -1) return curr;
          return filtered[(idx - 1 + filtered.length) % filtered.length];
        });
      }
      if (e.key === "ArrowRight") {
        setLightbox((curr) => {
          if (!curr || filtered.length <= 1) return curr;
          const idx = filtered.findIndex((i) => i.id === curr.id);
          if (idx === -1) return curr;
          return filtered[(idx + 1) % filtered.length];
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightbox, filtered]);

  return (
    <div>
      <PageHeader
        badge="Dokumentasi Visual • 2026–2027"
        title="Galeri Momen Angkatan"
        description="Potret kebersamaan Kelas A & Kelas B dari masa orientasi, perkuliahan di Bumi Siliwangi, hingga PPL dan Proyek Kepemimpinan."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
                  layoutId="gallery-cat-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-upi-600 shadow-sm"
                />
              )}
              <span className="relative z-10">{cat}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <UpcomingBanner
            stageLabel={
              category === "PPL" || category === "Proyek Kepemimpinan"
                ? `Tahapan ${category} Akan Ditempuh`
                : "Galeri Sedang Diisi"
            }
            title={`Dokumentasi ${category} Segera Hadir`}
            description="Begitu momen kegiatan ini berlangsung, Admin akan mengunggah album foto terbaik angkatan kita di sini."
          />
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filtered.map((item) => (
              <motion.figure
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -4 }}
                role="button"
                tabIndex={0}
                onClick={() => setLightbox(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setLightbox(item);
                  }
                }}
                className="cursor-pointer glass-card rounded-2xl overflow-hidden group focus:outline-none focus:ring-2 focus:ring-upi-500"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                    <span className="text-xs font-mono text-white bg-black/40 px-2.5 py-1 rounded-full backdrop-blur-sm">
                      {item.category}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center">
                      <ZoomIn className="w-4 h-4" />
                    </span>
                  </div>
                </div>
                <figcaption className="p-4">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                    <span className="text-upi-600 dark:text-upi-400 font-bold">
                      {item.category}
                    </span>
                    {item.event_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.event_date}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-bold text-base text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {item.caption}
                    </p>
                  )}
                </figcaption>
              </motion.figure>
            ))}
          </motion.div>
        )}
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={lightbox.title}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full rounded-3xl overflow-hidden bg-slate-900 border border-white/10 shadow-2xl"
            >
              <div className="relative bg-black">
                <img
                  src={lightbox.image_url}
                  alt={lightbox.title}
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
                {filtered.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrev}
                      aria-label="Foto sebelumnya"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label="Foto berikutnya"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Tutup lightbox"
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 text-white hover:bg-black/80 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 sm:p-6 text-white">
                <div className="flex items-center gap-3 text-xs font-mono text-upi-300">
                  <span>{lightbox.category}</span>
                  {lightbox.event_date && <span>• {lightbox.event_date}</span>}
                </div>
                <h3 className="mt-1 text-lg sm:text-xl font-bold">{lightbox.title}</h3>
                {lightbox.caption && (
                  <p className="mt-1.5 text-sm text-slate-300">{lightbox.caption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
