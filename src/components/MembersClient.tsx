"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  MapPin,
  Briefcase,
  FileText,
  Globe,
  Linkedin,
  Github,
  Instagram,
  X,
  Check,
  Share2,
  Send,
  Quote,
} from "lucide-react";
import { PageHeader } from "./MotionPrimitives";
import { isSafeHref } from "@/lib/announcements";
import type { Member } from "@/types/database";

type RombelFilter = "ALL" | "A" | "B";

export function MembersClient({
  members,
  initialQuery = "",
}: {
  members: Member[];
  initialQuery?: string;
}) {
  const [rombel, setRombel] = useState<RombelFilter>("ALL");
  const [search, setSearch] = useState(initialQuery);
  const [specialty, setSpecialty] = useState<string>("Semua");
  const [selected, setSelected] = useState<Member | null>(() => {
    const q = initialQuery.trim().toLowerCase();
    if (!q) return null;
    return members.find((m) => m.full_name.toLowerCase() === q) || null;
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  const allSpecialties = useMemo(() => {
    const set = new Set<string>();
    members.forEach((m) => m.specialties?.forEach((s) => set.add(s)));
    return ["Semua", ...Array.from(set).sort()];
  }, [members]);

  const filtered = useMemo(() => {
    return members.filter((m) => {
      if (rombel !== "ALL" && m.rombel !== rombel) return false;
      if (specialty !== "Semua" && !m.specialties?.includes(specialty)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          m.full_name.toLowerCase().includes(q) ||
          m.nickname.toLowerCase().includes(q) ||
          m.specialties?.some((s) => s.toLowerCase().includes(q)) ||
          m.ppl_school?.name.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [members, rombel, specialty, search]);

  const countA = members.filter((m) => m.rombel === "A").length;
  const countB = members.filter((m) => m.rombel === "B").length;

  const handleCopyLink = (member: Member) => {
    const url = `${window.location.origin}/members?q=${encodeURIComponent(member.full_name)}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(member.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div>
      <PageHeader
        badge={`Direktori Angkatan • Kelas A (${countA}) & Kelas B (${countB})`}
        title="Profil Mahasiswa PPG Informatika & PPLG"
        description="Kenali calon guru profesional Informatika dan PPLG Gelombang 2 (2026/2027) UPI beserta bidang keahlian mengajar, portofolio, dan penempatan PPL."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filter Controls */}
        <div className="glass-card rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
            {/* Rombel sliding pill */}
            <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 self-start">
              {(
                [
                  { id: "ALL", label: `Semua (${members.length})` },
                  { id: "A", label: `Kelas A (${countA})` },
                  { id: "B", label: `Kelas B (${countB})` },
                ] as { id: RombelFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRombel(tab.id)}
                  className={`relative px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                    rombel === tab.id
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {rombel === tab.id && (
                    <motion.span
                      layoutId="members-rombel-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-upi-600 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Search bar */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, keahlian (RPL, TKJ, AI...), atau sekolah PPL..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-upi-500"
              />
            </div>
          </div>

          {/* Specialty chips */}
          {allSpecialties.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
              <span className="text-xs font-mono text-slate-500 mr-1">Keahlian:</span>
              {allSpecialties.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpecialty(sp)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    specialty === sp
                      ? "bg-tech-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Members Grid */}
        {members.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 sm:p-10 text-center border-dashed border-upi-300 dark:border-upi-800">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Direktori Angkatan Siap Diisi!
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
              Belum ada profil mahasiswa yang dipublikasikan. Yuk jadi yang pertama
              mengirimkan profil, foto, dan bidang keahlianmu lewat Form Kirim Data!
            </p>
            <Link
              href="/submit"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Daftarkan Profil Sekarang</span>
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center">
            <p className="font-bold text-slate-800 dark:text-slate-200">
              Tidak ada anggota yang cocok dengan filter tersebut.
            </p>
            <button
              type="button"
              onClick={() => {
                setRombel("ALL");
                setSpecialty("Semua");
                setSearch("");
              }}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filtered.map((member) => {
              const initials = member.full_name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")
                .toUpperCase();

              return (
                <motion.article
                  key={member.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  whileHover={{ y: -4 }}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelected(member)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(member);
                    }
                  }}
                  className="cursor-pointer glass-card rounded-2xl p-5 flex flex-col justify-between hover:border-upi-300 dark:hover:border-upi-700 hover:shadow-lg transition-all group focus:outline-none focus:ring-2 focus:ring-upi-500"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      {member.photo_url ? (
                        <img
                          src={member.photo_url}
                          alt={member.full_name}
                          className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-upi-600 to-tech-600 flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-sm">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                              member.rombel === "A"
                                ? "bg-upi-50 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300"
                                : "bg-tech-50 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300"
                            }`}
                          >
                            Kelas {member.rombel}
                          </span>
                          {member.open_to_collaborate && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <Briefcase className="w-2.5 h-2.5" />
                              Siap Kolaborasi
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 font-bold text-base text-slate-900 dark:text-white group-hover:text-upi-600 dark:group-hover:text-upi-400 transition-colors leading-snug">
                          {member.full_name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            {member.ppl_school?.name || "PPL: Menunggu Penempatan"}
                          </span>
                        </p>
                      </div>
                    </div>

                    {member.quote && (
                      <p className="mt-4 text-xs italic text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        &ldquo;{member.quote}&rdquo;
                      </p>
                    )}

                    {/* Specialties */}
                    {member.specialties?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {member.specialties.slice(0, 3).map((sp) => (
                          <span
                            key={sp}
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            {sp}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Lihat profil lengkap</span>
                    <span className="font-bold text-upi-600 dark:text-upi-400 group-hover:translate-x-0.5 transition-transform">
                      Detail →
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}

        {/* CTA untuk teman yang belum mendaftar */}
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/60 dark:bg-slate-900/50">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              Namamu belum ada di Direktori Angkatan?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Kirim profil, foto, bidang keahlian, dan link portofoliomu lewat form mandiri!
            </p>
          </div>
          <Link
            href="/submit"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Daftarkan Profil</span>
          </Link>
        </div>
      </section>

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="member-modal-title"
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="relative h-28 bg-gradient-to-r from-upi-600 via-upi-700 to-tech-700 p-5 flex justify-end items-start">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Tutup modal"
                  className="w-9 h-9 rounded-full bg-black/25 text-white hover:bg-black/40 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-6 pb-6 -mt-12 relative">
                <div className="flex items-end justify-between gap-4">
                  {selected.photo_url ? (
                    <img
                      src={selected.photo_url}
                      alt={selected.full_name}
                      className="w-24 h-24 rounded-2xl object-cover border-4 border-white dark:border-slate-900 shadow-md"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-upi-600 to-tech-600 border-4 border-white dark:border-slate-900 shadow-md flex items-center justify-center text-white text-2xl font-extrabold">
                      {selected.full_name
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCopyLink(selected)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    {copiedId === selected.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Salin Link</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-upi-50 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300">
                      Kelas {selected.rombel}
                    </span>
                    {selected.open_to_collaborate && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <Briefcase className="w-3 h-3" />
                        Terbuka untuk Kolaborasi / Mengajar
                      </span>
                    )}
                  </div>
                  <h3
                    id="member-modal-title"
                    className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white"
                  >
                    {selected.full_name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-upi-500" />
                    <span>
                      {selected.ppl_school?.name ||
                        "Sekolah Mitra PPL: Menunggu Penempatan"}
                    </span>
                  </p>
                </div>

                {selected.quote && (
                  <div className="mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 flex gap-3">
                    <Quote className="w-5 h-5 text-upi-500 shrink-0 mt-0.5" />
                    <p className="text-sm italic text-slate-700 dark:text-slate-300">
                      {selected.quote}
                    </p>
                  </div>
                )}

                {selected.bio && (
                  <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {selected.bio}
                  </p>
                )}

                {selected.specialties?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {selected.specialties.map((sp) => (
                      <span
                        key={sp}
                        className="px-3 py-1 rounded-full text-xs font-semibold bg-tech-50 text-tech-700 dark:bg-tech-950/60 dark:text-tech-300"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                )}

                {/* Links (hanya tampil jika minimal 1 tautan aman tersedia) */}
                {(isSafeHref(selected.cv_url) ||
                  isSafeHref(selected.portfolio_url) ||
                  isSafeHref(selected.linkedin_url) ||
                  isSafeHref(selected.github_url) ||
                  isSafeHref(selected.instagram_url)) && (
                  <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
                    {isSafeHref(selected.cv_url) && (
                      <a
                        href={selected.cv_url!}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-upi-600 text-white hover:bg-upi-700"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Lihat CV</span>
                      </a>
                    )}
                    {isSafeHref(selected.portfolio_url) && (
                      <a
                        href={selected.portfolio_url!}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-tech-600 text-white hover:bg-tech-700"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Portofolio</span>
                      </a>
                    )}
                    {isSafeHref(selected.linkedin_url) && (
                      <a
                        href={selected.linkedin_url!}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Linkedin className="w-3.5 h-3.5" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {isSafeHref(selected.github_url) && (
                      <a
                        href={selected.github_url!}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}
                    {isSafeHref(selected.instagram_url) && (
                      <a
                        href={selected.instagram_url!}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Instagram className="w-3.5 h-3.5" />
                        <span>Instagram</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
