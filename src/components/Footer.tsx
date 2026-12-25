"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Terminal, Instagram, Mail, ShieldCheck, MapPin } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { InstitutionalLogos } from "./InstitutionalLogos";
import { SeasonalFooterNote } from "./SeasonalOverlay";

export function Footer({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const footerNote =
    settings.footer_note === undefined || settings.footer_note === null
      ? "Portal Angkatan Mahasiswa — Inisiatif Mahasiswa PPG Calon Guru Informatika dan PPLG UPI"
      : settings.footer_note.trim();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <InstitutionalLogos variant="footer" />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-upi-600 to-upi-800 flex items-center justify-center text-white shrink-0">
                <Terminal className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <p className="font-extrabold text-base text-slate-900 dark:text-white">
                  {settings.site_name}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  {settings.cohort_label}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              {settings.tagline}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-upi-600 dark:text-upi-400">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{settings.university}</span>
            </p>
            {footerNote && (
              <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 max-w-md leading-relaxed border-l-2 border-slate-200 dark:border-slate-700 pl-2.5">
                {footerNote}
              </p>
            )}
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Navigasi Utama
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/academic" className="hover:text-upi-600 dark:hover:text-upi-400">
                  Info Akademik &amp; Jadwal
                </Link>
              </li>
              <li>
                <Link href="/members" className="hover:text-upi-600 dark:hover:text-upi-400">
                  Direktori Anggota
                </Link>
              </li>
              <li>
                <Link href="/ppl-map" className="hover:text-upi-600 dark:hover:text-upi-400">
                  Peta Sebaran PPL
                </Link>
              </li>
              <li>
                <Link href="/works" className="hover:text-upi-600 dark:hover:text-upi-400">
                  Karya &amp; Proyek Kepemimpinan
                </Link>
              </li>
              <li>
                <Link
                  href="/peta-tugas-lms"
                  className="hover:text-upi-600 dark:hover:text-upi-400"
                >
                  Peta Tugas LMS (Ekstensi)
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="hover:text-upi-600 dark:hover:text-upi-400"
                >
                  Pusat Bantuan &amp; FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Kontribusi &amp; Kontak
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/submit" className="hover:text-upi-600 dark:hover:text-upi-400">
                  Form Kirim Profil / Karya
                </Link>
              </li>
              <li>
                <Link href="/guestbook" className="hover:text-upi-600 dark:hover:text-upi-400">
                  Tulis Kesan &amp; Pesan
                </Link>
              </li>
              {settings.instagram_url && (
                <li>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-upi-600 dark:hover:text-upi-400"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>Instagram Angkatan</span>
                  </a>
                </li>
              )}
              {settings.email && (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-upi-600 dark:hover:text-upi-400"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{settings.email}</span>
                  </a>
                </li>
              )}
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 hover:text-upi-600 dark:hover:text-upi-400"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Panel Admin</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10">
          <SeasonalFooterNote />
          <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            &copy; {settings.footer_copyright || "2026–2027"} {settings.site_name} •{" "}
            {settings.university}
          </p>
          <p className="inline-flex items-center gap-1.5 flex-wrap justify-center sm:justify-end">
            <span>Dibangun dengan</span>
            <svg
              viewBox="0 0 24 24"
              fill="#B91C1C"
              aria-label="hati"
              role="img"
              className="w-3.5 h-3.5 shrink-0"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span>
              {settings.footer_credit ||
                "oleh Calon Guru Informatika dan PPLG Bumi Siliwangi"}
            </span>
          </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
