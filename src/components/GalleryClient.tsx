"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Layers,
  Newspaper,
  X,
  ZoomIn,
} from "lucide-react";
import { PageHeader, UpcomingBanner } from "./MotionPrimitives";
import { getGalleryImages } from "@/lib/gallery";
import type { GalleryCategory, GalleryItem, GalleryRombel } from "@/types/database";

const CATEGORIES: ("Semua" | GalleryCategory)[] = [
  "Semua",
  "Orientasi",
  "Perkuliahan",
  "Kebersamaan",
  "PPL",
  "Proyek Kepemimpinan",
];

const ROMBEL_FILTERS: { id: "Semua" | GalleryRombel; label: string }[] = [
  { id: "Semua", label: "Semua Kelas" },
  { id: "Angkatan", label: "Angkatan" },
  { id: "A", label: "Kelas A" },
  { id: "B", label: "Kelas B" },
];

export function GalleryClient({ items }: { items: GalleryItem[] }) {
  const [category, setCategory] = useState<"Semua" | GalleryCategory>("Semua");
  const [rombelFilter, setRombelFilter] = useState<"Semua" | GalleryRombel>("Semua");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchCat = category === "Semua" || item.category === category;
      const itemRombel = item.rombel || "Angkatan";
      const matchRombel = rombelFilter === "Semua" || itemRombel === rombelFilter;
      return matchCat && matchRombel;
    });
  }, [items, category, rombelFilter]);

  const openMoment = (item: GalleryItem) => {
    setLightbox(item);
    setPhotoIndex(0);
  };

  // Dukung tautan langsung dari Beranda (/gallery?id=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("id");
    if (!targetId) return;
    const found = items.find((i) => i.id === targetId);
    if (found) {
      setLightbox(found);
      setPhotoIndex(0);
    }
  }, [items]);

  const activeImages = useMemo(
    () => (lightbox ? getGalleryImages(lightbox) : []),
    [lightbox]
  );

  const lightboxIndex = lightbox
    ? filtered.findIndex((i) => i.id === lightbox.id)
    : -1;

  const showPrevPhoto = () => {
    if (activeImages.length > 1) {
      setPhotoIndex(
        (prev) => (prev - 1 + activeImages.length) % activeImages.length
      );
      return;
    }
    if (filtered.length <= 1 || lightboxIndex === -1) return;
    const prevItem = filtered[(lightboxIndex - 1 + filtered.length) % filtered.length];
    setLightbox(prevItem);
    setPhotoIndex(0);
  };

  const showNextPhoto = () => {
    if (activeImages.length > 1) {
      setPhotoIndex((prev) => (prev + 1) % activeImages.length);
      return;
    }
    if (filtered.length <= 1 || lightboxIndex === -1) return;
    const nextItem = filtered[(lightboxIndex + 1) % filtered.length];
    setLightbox(nextItem);
    setPhotoIndex(0);
  };

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowLeft") showPrevPhoto();
      if (e.key === "ArrowRight") showNextPhoto();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  const currentImage = activeImages[photoIndex] || lightbox?.image_url || "";

  return (
    <div>
      <PageHeader
        badge="Dokumentasi &amp; Liputan • 2026–2027"
        title="Galeri &amp; Liputan Momen"
        description="Album dokumentasi dan liputan kegiatan angkatan—mulai dari masa orientasi, perkuliahan di Bumi Siliwangi, hingga PPL dan Proyek Kepemimpinan."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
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

          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 self-start">
            {ROMBEL_FILTERS.map((rf) => (
              <button
                key={rf.id}
                type="button"
                onClick={() => setRombelFilter(rf.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  rombelFilter === rf.id
                    ? "bg-tech-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {rf.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <UpcomingBanner
            stageLabel={
              category === "PPL" || category === "Proyek Kepemimpinan"
                ? `Tahapan ${category} Akan Ditempuh`
                : "Galeri Sedang Diisi"
            }
            title={`Dokumentasi ${category} Segera Hadir`}
            description="Begitu momen kegiatan ini berlangsung, Admin akan mengunggah album foto &amp; liputan terbaik angkatan kita di sini."
          />
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            {filtered.map((item) => {
              const images = getGalleryImages(item);
              const coverUrl = images[0] || item.image_url;
              const isAlbum = images.length > 1;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ y: -4 }}
                  className="relative group"
                >
                  {/* Efek tumpukan kartu di belakang jika album berisi >1 foto */}
                  {isAlbum && (
                    <>
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-3 -top-2 h-full rounded-2xl bg-slate-200/80 dark:bg-slate-800/70 border border-slate-300/60 dark:border-slate-700/60 -z-10 transition-transform duration-300 group-hover:-translate-y-1"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-6 -top-3.5 h-full rounded-2xl bg-slate-100/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/40 -z-20 transition-transform duration-300 group-hover:-translate-y-1.5"
                      />
                    </>
                  )}

                  <figure
                    role="button"
                    tabIndex={0}
                    onClick={() => openMoment(item)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openMoment(item);
                      }
                    }}
                    className="cursor-pointer glass-card rounded-2xl overflow-hidden h-full flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-upi-500"
                  >
                    <div>
                      <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                        <img
                          src={coverUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {item.rombel && (
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-upi-600/90 text-white backdrop-blur-md shadow-sm">
                            {item.rombel === "Angkatan" ? "Angkatan" : `Kelas ${item.rombel}`}
                          </span>
                        )}
                        {isAlbum && (
                          <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-slate-950/75 text-white backdrop-blur-md border border-white/15 shadow-sm">
                            <Layers className="w-3.5 h-3.5 text-amber-300" />
                            <span>{images.length} Foto</span>
                          </span>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                          <span className="text-xs font-mono text-white bg-black/40 px-2.5 py-1 rounded-full backdrop-blur-sm">
                            {item.category}
                          </span>
                          <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center">
                            <ZoomIn className="w-4 h-4" />
                          </span>
                        </div>
                      </div>

                      <figcaption className="p-5">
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
                        <h3 className="mt-1.5 font-bold text-base text-slate-900 dark:text-white leading-snug">
                          {item.title}
                        </h3>
                        {item.caption && (
                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                            {item.caption}
                          </p>
                        )}
                      </figcaption>
                    </div>

                    <div className="px-5 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-upi-600 dark:text-upi-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Newspaper className="w-3.5 h-3.5" />
                        <span>
                          {item.caption && item.caption.length > 140
                            ? "Baca Liputan Lengkap"
                            : isAlbum
                            ? "Lihat Album Foto"
                            : "Lihat Detail"}
                        </span>
                      </span>
                      <span className="transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    </div>
                  </figure>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </section>

      {/* Modal Detail Liputan & Album Foto */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={lightbox.title}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-6xl w-full max-h-[92vh] lg:h-[84vh] overflow-y-auto lg:overflow-hidden no-scrollbar grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-slate-900 border border-white/10 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Tutup lightbox"
                className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black/85 flex items-center justify-center transition-colors border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Kolom Kiri: Slider Foto & Thumbnail */}
              <div className="lg:col-span-7 bg-black flex flex-col min-h-0">
                <div className="relative flex-1 flex items-center justify-center min-h-[260px] lg:min-h-0 overflow-hidden">
                  <img
                    src={currentImage}
                    alt={`${lightbox.title} - foto ${photoIndex + 1}`}
                    className="w-full h-full max-h-[45vh] lg:max-h-full object-contain"
                  />

                  {(activeImages.length > 1 || filtered.length > 1) && (
                    <>
                      <button
                        type="button"
                        onClick={showPrevPhoto}
                        aria-label="Foto sebelumnya"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/85 flex items-center justify-center transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={showNextPhoto}
                        aria-label="Foto berikutnya"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/85 flex items-center justify-center transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  {activeImages.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/65 text-white text-[11px] font-mono backdrop-blur-sm border border-white/10">
                      Foto {photoIndex + 1} / {activeImages.length}
                    </div>
                  )}
                </div>

                {/* Thumbnail Strip jika album punya >1 foto */}
                {activeImages.length > 1 && (
                  <div className="bg-slate-950/95 px-4 py-2.5 border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                    {activeImages.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setPhotoIndex(idx)}
                        className={`relative w-16 h-11 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                          idx === photoIndex
                            ? "border-upi-400 scale-105"
                            : "border-transparent opacity-60 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Kolom Kanan: Panel Berita / Liputan */}
              <div className="lg:col-span-5 flex flex-col min-h-0 bg-slate-900 border-t lg:border-t-0 lg:border-l border-white/10">
                <div className="p-6 sm:p-7 lg:overflow-y-auto no-scrollbar flex-1">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-upi-300 pr-10">
                    <span className="px-2.5 py-0.5 rounded-full bg-upi-500/20 border border-upi-400/30 text-upi-200 font-bold">
                      {lightbox.category}
                    </span>
                    {lightbox.event_date && (
                      <span className="inline-flex items-center gap-1 text-slate-300">
                        <Calendar className="w-3.5 h-3.5" />
                        {lightbox.event_date}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-xl sm:text-2xl font-extrabold leading-snug text-white">
                    {lightbox.title}
                  </h3>

                  <div className="my-4 h-px bg-white/10" />

                  {lightbox.caption ? (
                    <div className="space-y-4">
                      {lightbox.caption
                        .split(/\n\s*\n/)
                        .map((p) => p.trim())
                        .filter(Boolean)
                        .map((paragraph, idx) => (
                          <p
                            key={idx}
                            className="text-sm sm:text-[15px] text-slate-200/95 leading-7 whitespace-pre-line"
                          >
                            {paragraph}
                          </p>
                        ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">
                      Belum ada narasi liputan untuk momen ini.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
