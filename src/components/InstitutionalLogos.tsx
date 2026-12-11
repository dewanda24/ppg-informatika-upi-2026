"use client";

import React from "react";
import { motion } from "framer-motion";

interface LogoItem {
  src: string;
  alt: string;
  rounded?: boolean;
  stripImgClass: string;
  footerImgClass: string;
}

const LOGOS: LogoItem[] = [
  {
    src: "/logos/kemendikdasmen.webp",
    alt: "Kementerian Pendidikan Dasar dan Menengah (Kemendikdasmen)",
    stripImgClass: "h-9 sm:h-10 max-w-[140px]",
    footerImgClass: "h-8 sm:h-9 max-w-[125px]",
  },
  {
    src: "/logos/diktisaintek.png",
    alt: "Diktisaintek Berdampak",
    stripImgClass: "h-8 sm:h-9 max-w-[140px]",
    footerImgClass: "h-7 sm:h-8 max-w-[125px]",
  },
  {
    src: "/logos/upi-sps.png",
    alt: "Universitas Pendidikan Indonesia — Sekolah Pascasarjana",
    stripImgClass: "h-9 sm:h-10 max-w-[145px]",
    footerImgClass: "h-8 sm:h-9 max-w-[130px]",
  },
  {
    src: "/logos/ppg.jpg",
    alt: "PPG — Pendidikan Profesi Guru",
    rounded: true,
    stripImgClass: "h-11 sm:h-12 max-w-[120px] scale-105",
    footerImgClass: "h-9 sm:h-10 max-w-[105px] scale-105",
  },
];

export function InstitutionalLogos({
  variant = "strip",
}: {
  variant?: "strip" | "footer";
}) {
  if (variant === "footer") {
    return (
      <div className="mb-8 pb-8 border-b border-slate-200/80 dark:border-slate-800/80">
        <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4 text-center sm:text-left">
          Afiliasi &amp; Penyelenggara Program
        </p>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
          {LOGOS.map((logo) => (
            <div
              key={logo.src}
              className="h-14 sm:h-16 sm:min-w-[142px] px-4 py-2 rounded-xl bg-white dark:bg-white/95 border border-slate-200/85 dark:border-slate-700/60 shadow-xs flex items-center justify-center overflow-hidden"
            >
              <img
                src={logo.src}
                alt={logo.alt}
                title={logo.alt}
                className={`${logo.footerImgClass} w-auto object-contain ${
                  logo.rounded ? "rounded-md" : ""
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="bg-white dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80 py-7 sm:py-9">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-slate-600 dark:text-slate-400 mb-5">
          Afiliasi &amp; Penyelenggara Program • Sekolah Pascasarjana UPI
        </p>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-3 sm:gap-5">
          {LOGOS.map((logo) => (
            <motion.div
              key={logo.src}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className="h-16 sm:h-[72px] sm:min-w-[158px] px-5 py-2.5 rounded-2xl bg-white dark:bg-white/95 border border-slate-200/90 dark:border-slate-700/60 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] flex items-center justify-center overflow-hidden"
            >
              <img
                src={logo.src}
                alt={logo.alt}
                title={logo.alt}
                className={`${logo.stripImgClass} w-auto object-contain ${
                  logo.rounded ? "rounded-lg" : ""
                }`}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
