"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import {
  Menu,
  X,
  Sun,
  Moon,
  Send,
  ShieldCheck,
  Terminal,
  ChevronDown,
  Home,
  Calendar,
  Users,
  Layers,
  GraduationCap,
  MapPin,
  Clock,
  Image as ImageIcon,
  MessageSquareHeart,
  Puzzle,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { NoticeBellButton } from "./AnnouncementHub";
import {
  SeasonalFairyLights,
  SeasonalLogoAccent,
  SeasonalToggleButton,
} from "./SeasonalOverlay";
import { useSeasonalState } from "@/lib/seasonal";
import type { AcademicAnnouncement } from "@/types/database";

interface SubItem {
  href: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ANGKATAN_MENU: SubItem[] = [
  {
    href: "/members",
    label: "Direktori Anggota",
    desc: "Profil, keahlian & portofolio anggota",
    icon: Users,
  },
  {
    href: "/mentors",
    label: "Dosen UPI & Guru Pamong",
    desc: "Apresiasi para pembimbing PPG",
    icon: GraduationCap,
  },
  {
    href: "/guestbook",
    label: "Kesan & Pesan",
    desc: "Dinding ucapan & semangat angkatan",
    icon: MessageSquareHeart,
  },
];

const PERJALANAN_MENU: SubItem[] = [
  {
    href: "/journey",
    label: "Timeline PPG (2 Semester)",
    desc: "Tahapan dari Lapor Diri hingga Yudisium",
    icon: Clock,
  },
  {
    href: "/ppl-map",
    label: "Peta Sebaran PPL",
    desc: "Peta interaktif sekolah mitra Bandung & Jabar",
    icon: MapPin,
  },
  {
    href: "/gallery",
    label: "Galeri Momen",
    desc: "Dokumentasi kegiatan angkatan",
    icon: ImageIcon,
  },
];

const TOOLS_MENU: SubItem[] = [
  {
    href: "/peta-tugas-lms",
    label: "Peta Tugas LMS",
    desc: "Ekstensi Chrome/Edge untuk LMS Ruang GTK",
    icon: Puzzle,
  },
];

export function Navbar({
  siteName = "SYNTAX '26",
  notices = [],
}: {
  siteName?: string;
  notices?: AcademicAnnouncement[];
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { enabled: seasonEnabled, mode: seasonMode } = useSeasonalState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<
    "angkatan" | "perjalanan" | "tools" | null
  >(null);
  const navRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isAngkatanActive = ANGKATAN_MENU.some((i) => pathname?.startsWith(i.href));
  const isPerjalananActive = PERJALANAN_MENU.some((i) => pathname?.startsWith(i.href));
  const isToolsActive = TOOLS_MENU.some((i) => pathname?.startsWith(i.href));

  const progressBarGradient =
    seasonEnabled && seasonMode === "christmas"
      ? "from-upi-600 via-emerald-600 to-amber-400"
      : seasonEnabled && seasonMode === "newyear"
      ? "from-tech-500 via-amber-400 to-upi-400"
      : "from-upi-600 via-upi-500 to-amber-500";

  return (
    <>
      <header ref={navRef} className="fixed top-0 inset-x-0 z-50">
        {/* Scroll progress bar */}
        <motion.div
          style={{ scaleX }}
          className={`h-[3px] bg-gradient-to-r ${progressBarGradient} origin-left`}
        />

        <div className="bg-white/90 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-upi-600 to-upi-800 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                <Terminal className="w-4 h-4" />
                <SeasonalLogoAccent />
              </div>
              <div className="leading-tight min-w-0">
                <span className="block font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white">
                  {siteName}
                </span>
                <span className="block text-[9.5px] sm:text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-[195px] sm:max-w-none">
                  PPG Calon Guru Informatika dan PPLG UPI
                </span>
              </div>
            </Link>

            {/* Desktop 5-Item Navigation (Visible from lg:1024px) */}
            <nav className="hidden lg:flex items-center gap-1">
              <Link
                href="/"
                className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  pathname === "/"
                    ? "text-upi-700 bg-upi-50 dark:text-upi-300 dark:bg-upi-950/60"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900"
                }`}
              >
                Beranda
              </Link>

              <Link
                href="/academic"
                className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  pathname?.startsWith("/academic")
                    ? "text-upi-700 bg-upi-50 dark:text-upi-300 dark:bg-upi-950/60"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900"
                }`}
              >
                Akademik
              </Link>

              {/* Dropdown: Angkatan */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown("angkatan")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  aria-expanded={openDropdown === "angkatan"}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenDropdown((v) => (v === "angkatan" ? null : "angkatan"))
                  }
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isAngkatanActive
                      ? "text-upi-700 bg-upi-50 dark:text-upi-300 dark:bg-upi-950/60"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900"
                  }`}
                >
                  <span>Angkatan</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      openDropdown === "angkatan" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {openDropdown === "angkatan" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full pt-2 w-72"
                    >
                      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 space-y-1">
                        {ANGKATAN_MENU.map((item) => {
                          const Icon = item.icon;
                          const active = pathname?.startsWith(item.href);
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                                active
                                  ? "bg-upi-50 dark:bg-upi-950/60"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/70"
                              }`}
                            >
                              <div className="w-8 h-8 rounded-lg bg-upi-50 dark:bg-upi-950/70 text-upi-600 dark:text-upi-400 flex items-center justify-center shrink-0 mt-0.5">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                  {item.label}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {item.desc}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Dropdown: Perjalanan */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown("perjalanan")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  aria-expanded={openDropdown === "perjalanan"}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenDropdown((v) => (v === "perjalanan" ? null : "perjalanan"))
                  }
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isPerjalananActive
                      ? "text-upi-700 bg-upi-50 dark:text-upi-300 dark:bg-upi-950/60"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900"
                  }`}
                >
                  <span>Perjalanan</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      openDropdown === "perjalanan" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {openDropdown === "perjalanan" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full pt-2 w-72"
                    >
                      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 space-y-1">
                        {PERJALANAN_MENU.map((item) => {
                          const Icon = item.icon;
                          const active = pathname?.startsWith(item.href);
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                                active
                                  ? "bg-upi-50 dark:bg-upi-950/60"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/70"
                              }`}
                            >
                              <div className="w-8 h-8 rounded-lg bg-tech-50 dark:bg-tech-950/70 text-tech-600 dark:text-tech-400 flex items-center justify-center shrink-0 mt-0.5">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                  {item.label}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {item.desc}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Dropdown: Tools (siap menampung tools angkatan berikutnya) */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown("tools")}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  aria-expanded={openDropdown === "tools"}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenDropdown((v) => (v === "tools" ? null : "tools"))
                  }
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isToolsActive
                      ? "text-upi-700 bg-upi-50 dark:text-upi-300 dark:bg-upi-950/60"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900"
                  }`}
                >
                  <span>Tools</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      openDropdown === "tools" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {openDropdown === "tools" && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full pt-2 w-72"
                    >
                      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 space-y-1">
                        {TOOLS_MENU.map((item) => {
                          const Icon = item.icon;
                          const active = pathname?.startsWith(item.href);
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                                active
                                  ? "bg-upi-50 dark:bg-upi-950/60"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/70"
                              }`}
                            >
                              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                  {item.label}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {item.desc}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                        <p className="px-2.5 pt-2 pb-1 text-[11px] font-mono text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800">
                          Tools angkatan lainnya akan menyusul di sini.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                href="/works"
                className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  pathname?.startsWith("/works")
                    ? "text-upi-700 bg-upi-50 dark:text-upi-300 dark:bg-upi-950/60"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900"
                }`}
              >
                Karya
              </Link>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <Link
                href="/submit"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 hover:bg-upi-700 text-white shadow-sm transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Data</span>
              </Link>

              <Link
                href="/admin"
                title="Panel Admin"
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
              </Link>

              <NoticeBellButton notices={notices} />

              <div className="hidden sm:inline-flex">
                <SeasonalToggleButton variant="icon" />
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Ubah tema"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              {/* Tablet Hamburger (md..lg) */}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle Menu"
                className="hidden md:inline-flex lg:hidden items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
        <SeasonalFairyLights />
      </header>

      {/* Slide-Up / Drawer Menu for Mobile & Tablet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm lg:hidden flex items-end md:items-start md:pt-16 justify-center"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full md:max-w-lg rounded-t-3xl md:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 pb-8 md:mt-3 shadow-2xl max-h-[82vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <p className="font-extrabold text-base text-slate-900 dark:text-white">
                  Semua Menu • {siteName}
                </p>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Utama
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { href: "/", label: "Beranda", icon: Home },
                      { href: "/academic", label: "Akademik", icon: Calendar },
                      { href: "/works", label: "Karya", icon: Layers },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-upi-50 dark:hover:bg-upi-950/50 text-center"
                        >
                          <Icon className="w-4 h-4 text-upi-600" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Angkatan
                  </p>
                  <div className="space-y-1.5">
                    {ANGKATAN_MENU.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70"
                        >
                          <Icon className="w-4 h-4 text-upi-600 shrink-0" />
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {item.label}
                            </p>
                            <p className="text-xs text-slate-500">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Perjalanan &amp; Dokumentasi
                  </p>
                  <div className="space-y-1.5">
                    {PERJALANAN_MENU.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70"
                        >
                          <Icon className="w-4 h-4 text-tech-600 shrink-0" />
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {item.label}
                            </p>
                            <p className="text-xs text-slate-500">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Tools &amp; Utilitas
                  </p>
                  <div className="space-y-1.5">
                    {TOOLS_MENU.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70"
                        >
                          <Icon className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {item.label}
                            </p>
                            <p className="text-xs text-slate-500">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <SeasonalToggleButton variant="menu" />
                  <div className="flex gap-2">
                  <Link
                    href="/submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold bg-upi-600 text-white"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim Profil / Karya</span>
                  </Link>
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar (HP-Friendly One-Hand Navigation) */}
      <nav
        aria-label="Navigasi Cepat Mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-t border-slate-200/90 dark:border-slate-800/90 px-2 py-1.5 shadow-[0_-4px_20px_-6px_rgba(15,23,42,0.08)]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {[
            { href: "/", label: "Beranda", icon: Home, match: pathname === "/" },
            {
              href: "/academic",
              label: "Jadwal",
              icon: Calendar,
              match: Boolean(pathname?.startsWith("/academic")),
            },
            {
              href: "/members",
              label: "Kelas",
              icon: Users,
              match: Boolean(pathname?.startsWith("/members")),
            },
            {
              href: "/works",
              label: "Karya",
              icon: Layers,
              match: Boolean(pathname?.startsWith("/works")),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  item.match
                    ? "text-upi-600 dark:text-upi-400 bg-upi-50/90 dark:bg-upi-950/50"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              mobileOpen
                ? "text-upi-600 dark:text-upi-400 bg-upi-50/90 dark:bg-upi-950/50"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span className="text-[10px] font-bold mt-0.5">Menu</span>
          </button>
        </div>
      </nav>
    </>
  );
}
