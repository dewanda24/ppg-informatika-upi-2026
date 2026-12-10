"use client";

import React from "react";
import { motion } from "framer-motion";

interface LogoItem {
  src: string;
  alt: string;
  rounded?: boolean;
  heightClass: string;
}

const LOGOS: LogoItem[] = [
  {
    src: "/logos/kemendikdasmen.webp",
    alt: "Kementerian Pendidikan Dasar dan Menengah (Kemendikdasmen)",
    heightClass: "h-9 sm:h-11",
  },
  {
    src: "/logos/diktisaintek.png",
    alt: "Diktisaintek Berdampak",
    heightClass: "h-8 sm:h-10",
  },
  {
    src: "/logos/upi-sps.png",
    alt: "Universitas Pendidikan Indonesia — Sekolah Pascasarjana",
    heightClass: "h-9 sm:h-11",
  },
  {
    src: "/logos/ppg.jpg",
    alt: "PPG — Pendidikan Profesi Guru",
    rounded: true,
    heightClass: "h-9 sm:h-11",
  },
  {
    src: "/logos/pendidikan-bermutu.png",
    alt: "#PendidikanBermutuUntukSemua",
    heightClass: "h-8 sm:h-10",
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
        <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-4 text-center sm:text-left">
          Afiliasi &amp; Penyelenggara Program
        </p>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
          {LOGOS.map((logo) => (
            <div
              key={logo.src}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center"
            >
              <img
                src={logo.src}
                alt={logo.alt}
                title={logo.alt}
                className={`h-7 sm:h-8 w-auto object-contain ${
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
        <p className="text-center text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 mb-5">
          Bagian Dari Ekosistem Pendidikan Profesi Guru • Sekolah Pascasarjana UPI
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          {LOGOS.map((logo, idx) => (
            <motion.div
              key={logo.src}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -2 }}
              className="px-4 py-2.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] flex items-center justify-center"
            >
              <img
                src={logo.src}
                alt={logo.alt}
                title={logo.alt}
                className={`${logo.heightClass} w-auto object-contain ${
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
