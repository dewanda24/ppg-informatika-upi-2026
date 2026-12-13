"use client";

import React from "react";
import Link from "next/link";
import { MessageSquareHeart, Send, Quote } from "lucide-react";
import { PageHeader, StaggerContainer, StaggerItem } from "./MotionPrimitives";
import type { GuestbookEntry } from "@/types/database";

export function GuestbookClient({ entries }: { entries: GuestbookEntry[] }) {
  return (
    <div>
      <PageHeader
        badge="Dinding Ucapan & Harapan"
        title="Kesan & Pesan Angkatan"
        description="Ruang hangat berbagi semangat, kesan, dan doa dari Dosen UPI, Guru Pamong, serta seluruh mahasiswa angkatan SYNTAX '26."
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
            <MessageSquareHeart className="w-4 h-4 text-upi-600" />
            <span>{entries.length} pesan telah dipublikasikan</span>
          </div>
          <Link
            href="/submit?tab=guestbook"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 text-white self-start sm:self-auto transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Tulis Kesan &amp; Pesan</span>
          </Link>
        </div>

        {entries.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 sm:p-10 text-center border-dashed border-upi-300 dark:border-upi-800">
            <MessageSquareHeart className="w-10 h-10 text-upi-500 mx-auto mb-3" />
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Jadilah yang Pertama Menulis Kesan &amp; Pesan!
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
              Bagikan semangat awal semester, harapan untuk angkatan SYNTAX &apos;26, atau ucapan
              terima kasih kepada Bapak/Ibu Dosen UPI.
            </p>
            <Link
              href="/submit?tab=guestbook"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Tulis Pesan Pertama</span>
            </Link>
          </div>
        ) : (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entries.map((entry) => (
            <StaggerItem key={entry.id}>
              <article className="glass-card rounded-2xl p-6 h-full flex flex-col justify-between">
                <div>
                  <Quote className="w-7 h-7 text-upi-500/40 mb-3" />
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    &ldquo;{entry.message}&rdquo;
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">
                      {entry.sender_name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {entry.role}
                      {entry.rombel ? ` • ${entry.rombel}` : ""}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      entry.role === "Dosen UPI"
                        ? "bg-upi-50 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300"
                        : entry.role === "Guru Pamong"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                        : "bg-tech-50 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300"
                    }`}
                  >
                    {entry.role}
                  </span>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
        )}
      </section>
    </div>
  );
}
