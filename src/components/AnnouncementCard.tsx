"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Megaphone } from "lucide-react";
import {
  getAnnouncementDisplayMode,
  getAnnouncementTargetRombel,
  isExternalHref,
  isSafeHref,
} from "@/lib/announcements";
import type { AcademicAnnouncement } from "@/types/database";

interface AnnouncementCardProps {
  item: AcademicAnnouncement;
  /** Gunakan "bento" di Beranda dan "glass" di halaman Akademik. */
  variant?: "bento" | "glass";
  /** Sembunyikan tautan internal yang mengarah ke halaman ini sendiri (mis. "/academic"). */
  hideSelfHref?: string;
}

export function AnnouncementCard({
  item,
  variant = "bento",
  hideSelfHref,
}: AnnouncementCardProps) {
  const cleanUrl = item.url?.trim() || "";
  const showLink =
    isSafeHref(cleanUrl) && (!hideSelfHref || cleanUrl !== hideSelfHref);
  const external = showLink && isExternalHref(cleanUrl);
  const mode = getAnnouncementDisplayMode(item);
  const rombel = getAnnouncementTargetRombel(item);

  const primaryBadge = item.badge_label?.trim()
    ? item.badge_label.trim()
    : item.is_pinned
    ? variant === "glass"
      ? "Penting"
      : "Disematkan"
    : "Pengumuman";

  const wrapperCls =
    variant === "bento"
      ? "bento-card p-6 h-full flex flex-col justify-between hover:border-upi-300 dark:hover:border-upi-700"
      : "glass-card rounded-2xl p-5 hover:border-upi-300 dark:hover:border-upi-700 transition-colors";

  return (
    <div className={wrapperCls}>
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-upi-50 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300">
            <Megaphone className="w-3 h-3" />
            {primaryBadge}
          </span>
          {mode !== "normal" && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                mode === "popup"
                  ? "bg-upi-100 text-upi-700 dark:bg-upi-950 dark:text-upi-300"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300"
              }`}
            >
              {mode === "popup" ? "Event" : "Banner"}
            </span>
          )}
          {rombel !== "ALL" && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-tech-50 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300">
              Kelas {rombel}
            </span>
          )}
        </div>

        <h3
          className={
            variant === "bento"
              ? "mt-3 text-lg font-extrabold text-slate-900 dark:text-white leading-snug"
              : "mt-2.5 font-bold text-slate-900 dark:text-white leading-snug"
          }
        >
          {item.title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line text-left">
          {item.content}
        </p>
      </div>

      {showLink && (
        <div
          className={
            variant === "bento"
              ? "mt-4 pt-3 border-t border-slate-100 dark:border-slate-800"
              : "mt-3"
          }
        >
          {external ? (
            <a
              href={cleanUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-upi-600 dark:text-upi-400 hover:underline"
            >
              <span>Selengkapnya</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              href={cleanUrl}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-upi-600 dark:text-upi-400 hover:underline"
            >
              <span>Selengkapnya</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
