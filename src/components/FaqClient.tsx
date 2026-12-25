"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  HelpCircle,
  Link2,
  MapPin,
  MessageSquareHeart,
  Pin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { PageHeader, UpcomingBanner } from "./MotionPrimitives";
import { isExternalHref, isSafeHref } from "@/lib/announcements";
import type { FaqCategory, FaqItem } from "@/types/database";

const CATEGORIES: ("Semua" | FaqCategory)[] = [
  "Semua",
  "PPG Umum",
  "Perkuliahan",
  "Administrasi UPI",
  "LMS & Tugas",
  "PPL 1 & 2",
];

const CATEGORY_BADGE_CLS: Record<FaqCategory, string> = {
  "PPG Umum":
    "bg-upi-50 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300 border-upi-200/80 dark:border-upi-800/70",
  Perkuliahan:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/70",
  "Administrasi UPI":
    "bg-tech-50 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300 border-tech-200/80 dark:border-tech-800/70",
  "LMS & Tugas":
    "bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300 border-teal-200/80 dark:border-teal-800/70",
  "PPL 1 & 2":
    "bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70",
};

export function FaqClient({
  items,
  initialQuery = "",
  initialOpenId,
}: {
  items: FaqItem[];
  initialQuery?: string;
  initialOpenId?: string;
}) {
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState<"Semua" | FaqCategory>("Semua");
  const [openId, setOpenId] = useState<string | null>(() => {
    if (initialOpenId && items.some((i) => i.id === initialOpenId)) {
      return initialOpenId;
    }
    return items[0]?.id ?? null;
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = { Semua: items.length };
    for (const item of items) {
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== "Semua" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, search, category]);

  const handleCopyShareLink = async (item: FaqItem) => {
    const url = `${window.location.origin}/faq?id=${encodeURIComponent(item.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div>
      <PageHeader
        badge="Pusat Bantuan • Knowledge Base"
        title="Pusat Bantuan & FAQ"
        description="Jawaban cepat untuk pertanyaan yang paling sering muncul seputar PPG, jadwal kuliah, administrasi UPI, LMS, hingga persiapan PPL 1 & 2."
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Search & Category Filters */}
        <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pertanyaan, kata kunci (mis. Drive, HEIC, PPL, SPOT, .ics, LMS)..."
              className="w-full pl-10 pr-10 py-3 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-upi-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 dark:hover:text-white dark:hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const count = countsByCategory[cat] || 0;
              if (cat !== "Semua" && count === 0) return null;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    active
                      ? "text-white"
                      : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="faq-category-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-upi-600 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                  <span
                    className={`relative z-10 font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* FAQ Accordion List */}
        {items.length === 0 ? (
          <UpcomingBanner
            stageLabel="Pusat Bantuan Sedang Disusun"
            title="Daftar FAQ Belum Tersedia"
            description="Admin dapat menambahkan panduan & pertanyaan umum melalui Panel Admin → FAQ & Bantuan."
          />
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center space-y-3">
            <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-bold text-slate-900 dark:text-white">
              Tidak ada pertanyaan yang cocok dengan pencarianmu.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Coba kata kunci yang lebih singkat atau reset filter kategori.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("Semua");
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
            >
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const isOpen = openId === item.id;
              const safeUrl = isSafeHref(item.helpful_url)
                ? item.helpful_url!
                : null;
              const isExt = safeUrl ? isExternalHref(safeUrl) : false;

              return (
                <div
                  key={item.id}
                  id={`faq-${item.id}`}
                  className={`glass-card rounded-2xl overflow-hidden transition-colors scroll-mt-24 ${
                    isOpen ? "border-upi-300 dark:border-upi-700 shadow-md" : ""
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full px-5 py-4 flex items-start justify-between gap-4 text-left"
                  >
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                            CATEGORY_BADGE_CLS[item.category]
                          }`}
                        >
                          {item.category}
                        </span>
                        {item.is_pinned && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                            <Pin className="w-2.5 h-2.5" />
                            Sering Ditanyakan
                          </span>
                        )}
                      </div>
                      <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
                        {item.question}
                      </h2>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 mt-1 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-upi-600 dark:text-upi-400" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-4">
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                            {item.answer}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => void handleCopyShareLink(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                              title="Salin link langsung ke pertanyaan ini untuk dibagikan ke WA"
                            >
                              {copiedId === item.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  <span className="text-emerald-700 dark:text-emerald-400">
                                    Link Tersalin!
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Link2 className="w-3.5 h-3.5" />
                                  <span>Salin Link untuk WA</span>
                                </>
                              )}
                            </button>

                            {safeUrl &&
                              (isExt ? (
                                <a
                                  href={safeUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-upi-50 text-upi-700 hover:bg-upi-100 dark:bg-upi-950/70 dark:text-upi-300 transition-colors"
                                >
                                  <span>Buka Tautan Terkait</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              ) : (
                                <Link
                                  href={safeUrl}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-upi-50 text-upi-700 hover:bg-upi-100 dark:bg-upi-950/70 dark:text-upi-300 transition-colors"
                                >
                                  <span>Buka Halaman Terkait</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}

        {/* Helpful Quick Links Footer Card */}
        <div className="rounded-3xl bg-gradient-to-br from-upi-50/80 via-white to-tech-50/70 dark:from-upi-950/35 dark:via-slate-900 dark:to-tech-950/30 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
              <Sparkles className="w-3.5 h-3.5" />
              Butuh Bantuan Lainnya?
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              Pertanyaanmu Belum Ada di Daftar?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Cek direktori layanan resmi &amp; hotline Satgas SPPIK UPI di Info
              Akademik, atau sampaikan pertanyaan lewat koordinator kelas A/B
              agar bisa ditambahkan ke halaman ini.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/academic"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
            >
              <span>Tautan Penting &amp; SPPIK</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/ppl-map"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-upi-300 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-tech-600" />
              <span>Peta PPL</span>
            </Link>
            <Link
              href="/submit?tab=guestbook"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-upi-300 transition-colors"
            >
              <MessageSquareHeart className="w-3.5 h-3.5 text-upi-600" />
              <span>Kesan &amp; Pesan</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
