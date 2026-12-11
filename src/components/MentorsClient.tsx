"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Building2, HeartHandshake } from "lucide-react";
import { PageHeader, StaggerItem, UpcomingBanner } from "./MotionPrimitives";
import type { Mentor, MentorRole } from "@/types/database";

function getMentorInitials(fullName: string): string {
  const cleaned = fullName
    .replace(/\b(Prof|Drs?|Dra|Ir|Hj?)\.\s*/gi, "")
    .split(",")[0]
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function MentorsClient({ mentors }: { mentors: Mentor[] }) {
  const [role, setRole] = useState<MentorRole>("Dosen UPI");

  const dosen = mentors.filter((m) => m.role === "Dosen UPI");
  const fasilitator = mentors.filter((m) => m.role === "Fasilitator");
  const gp = mentors.filter((m) => m.role === "Guru Pamong");
  const currentList =
    role === "Dosen UPI"
      ? dosen
      : role === "Fasilitator"
      ? fasilitator
      : gp;

  return (
    <div>
      <PageHeader
        badge="Apresiasi & Hall of Mentors"
        title="Dosen UPI, Fasilitator & Guru Pamong"
        description="Ungkapan terima kasih mendalam kepada para pendidik dan fasilitator yang membimbing perjalanan Kelas A & Kelas B di Universitas Pendidikan Indonesia dan sekolah mitra PPL."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Role Switcher */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80">
            {(
              [
                { id: "Dosen UPI", label: `Dosen UPI (${dosen.length})` },
                { id: "Fasilitator", label: `Fasilitator (${fasilitator.length})` },
                { id: "Guru Pamong", label: `Guru Pamong (${gp.length})` },
              ] as { id: MentorRole; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRole(tab.id)}
                className={`relative px-5 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                  role === tab.id
                    ? "text-white"
                    : "text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {role === tab.id && (
                  <motion.span
                    layoutId="mentors-role-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-upi-600 shadow-sm"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {currentList.length === 0 ? (
          <UpcomingBanner
            stageLabel={
              role === "Guru Pamong"
                ? "Menuju Masa PPL 1 & 2"
                : "Sedang Dilengkapi"
            }
            title={
              role === "Guru Pamong"
                ? "Daftar Guru Pamong Akan Hadir Saat PPL Dimulai"
                : role === "Fasilitator"
                ? "Daftar Fasilitator Sedang Dilengkapi"
                : "Daftar Dosen Pengampu Sedang Dilengkapi"
            }
            description={
              role === "Guru Pamong"
                ? "Saat ini angkatan masih berada di awal Semester 1. Begitu penempatan sekolah mitra PPL diumumkan, halaman ini akan menampilkan apresiasi khusus bagi seluruh Guru Pamong yang membimbing Kelas A & B."
                : role === "Fasilitator"
                ? "Data fasilitator pendamping kelas akan segera tampil di halaman ini begitu dilengkapi oleh koordinator angkatan."
                : "Daftar dosen pengampu mata kuliah Semester 1 sedang dilengkapi oleh koordinator angkatan."
            }
          />
        ) : (
          <motion.div
            key={role}
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.06 },
              },
            }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {currentList.map((mentor) => {
              const initials = getMentorInitials(mentor.full_name);

              return (
                <StaggerItem key={mentor.id}>
                  <div className="glass-card rounded-2xl p-6 h-full flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                      <div className="flex items-center gap-4">
                        {mentor.photo_url ? (
                          <img
                            src={mentor.photo_url}
                            alt={mentor.full_name}
                            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-upi-600 to-tech-600 flex items-center justify-center text-white font-extrabold text-lg shrink-0">
                            {initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-upi-50 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300">
                            <GraduationCap className="w-3 h-3" />
                            {mentor.role}
                          </span>
                          <h3 className="mt-1 font-bold text-base text-slate-900 dark:text-white leading-snug">
                            {mentor.full_name}
                          </h3>
                        </div>
                      </div>

                      <p className="mt-3 text-xs font-medium text-tech-600 dark:text-tech-400 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{mentor.institution}</span>
                      </p>

                      {mentor.note && (
                        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {mentor.note}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <HeartHandshake className="w-3.5 h-3.5 text-upi-500" />
                      <span>Terima kasih atas bimbingan dan ilmunya</span>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </motion.div>
        )}
      </section>
    </div>
  );
}
