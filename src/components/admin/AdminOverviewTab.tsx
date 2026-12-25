"use client";

import React from "react";
import {
  Activity,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Layers,
  MapPin,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { getAnnouncementDisplayMode } from "@/lib/announcements";
import type {
  AcademicAnnouncement,
  AdminActivityLog,
  GalleryItem,
  GuestbookEntry,
  Member,
  ModerationStatus,
  PplSchool,
  WorkItem,
} from "@/types/database";

type TargetTab =
  | "moderation"
  | "settings"
  | "academic"
  | "schools"
  | "timeline"
  | "mentors"
  | "gallery"
  | "members"
  | "activity";

interface AdminOverviewTabProps {
  isSuperadmin: boolean;
  members: Member[];
  scopedMembers: Member[];
  works: WorkItem[];
  schools: PplSchool[];
  gallery: GalleryItem[];
  guestbook: GuestbookEntry[];
  announcements: AcademicAnnouncement[];
  activityLogs: AdminActivityLog[];
  pendingMembers: Member[];
  pendingWorks: WorkItem[];
  pendingGuestbook: GuestbookEntry[];
  onNavigate: (tab: TargetTab) => void;
  onExportMembers: () => void;
  onApproveMember: (member: Member) => void;
  onUpdateStatus: (
    table: "members" | "works" | "guestbook",
    id: string,
    status: ModerationStatus
  ) => void;
}

export function AdminOverviewTab({
  isSuperadmin,
  members,
  scopedMembers,
  works,
  schools,
  gallery,
  guestbook,
  announcements,
  activityLogs,
  pendingMembers,
  pendingWorks,
  pendingGuestbook,
  onNavigate,
  onExportMembers,
  onApproveMember,
  onUpdateStatus,
}: AdminOverviewTabProps) {
  const totalPending =
    pendingMembers.length + pendingWorks.length + pendingGuestbook.length;

  const kelasACount = members.filter((m) => m.rombel === "A").length;
  const kelasBCount = members.filter((m) => m.rombel === "B").length;

  const publicNotices = announcements.filter(
    (a) => a.category === "Pengumuman" && !a.is_internal
  );
  const popupCount = publicNotices.filter(
    (a) => getAnnouncementDisplayMode(a) === "popup"
  ).length;
  const bannerCount = publicNotices.filter(
    (a) => getAnnouncementDisplayMode(a) === "banner"
  ).length;

  const galleryACount = gallery.filter((g) => g.rombel === "A").length;
  const galleryBCount = gallery.filter((g) => g.rombel === "B").length;

  const kpis: {
    label: string;
    value: number;
    meta: string;
    accent: string;
    iconBg: string;
    icon: React.ComponentType<{ className?: string }>;
    target: TargetTab;
  }[] = [
    {
      label: "Menunggu Moderasi",
      value: totalPending,
      meta:
        totalPending === 0
          ? "Semua antrean bersih"
          : `${pendingMembers.length} profil • ${pendingWorks.length} karya`,
      accent: totalPending > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400",
      iconBg:
        totalPending > 0
          ? "bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-300"
          : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300",
      icon: ShieldCheck,
      target: "moderation",
    },
    {
      label: "Anggota",
      value: isSuperadmin ? members.length : scopedMembers.length,
      meta: isSuperadmin
        ? `Kelas A: ${kelasACount} • Kelas B: ${kelasBCount}`
        : "Terdaftar di rombel Anda",
      accent: "text-upi-600 dark:text-upi-400",
      iconBg: "bg-upi-50 text-upi-600 dark:bg-upi-950/70 dark:text-upi-300",
      icon: Users,
      target: "members",
    },
    {
      label: "Pengumuman Publik",
      value: publicNotices.length,
      meta: `${popupCount} Pop-Up • ${bannerCount} Banner`,
      accent: "text-tech-600 dark:text-tech-400",
      iconBg: "bg-tech-50 text-tech-600 dark:bg-tech-950/70 dark:text-tech-300",
      icon: Megaphone,
      target: "academic",
    },
    {
      label: "Album Galeri",
      value: gallery.length,
      meta: `Kelas A: ${galleryACount} • Kelas B: ${galleryBCount}`,
      accent: "text-sky-600 dark:text-sky-400",
      iconBg: "bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-300",
      icon: ImageIcon,
      target: "gallery",
    },
    {
      label: "Sekolah Mitra PPL",
      value: schools.length,
      meta: isSuperadmin
        ? "Terhubung ke peta interaktif"
        : "Lihat penempatan di data anggota",
      accent: "text-emerald-600 dark:text-emerald-400",
      iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300",
      icon: MapPin,
      target: isSuperadmin ? "schools" : "members",
    },
    {
      label: isSuperadmin ? "Karya & Pesan" : "Karya Kelas",
      value: isSuperadmin ? works.length + guestbook.length : works.length,
      meta: isSuperadmin
        ? `${works.length} karya • ${guestbook.length} pesan • tab Anggota & Karya`
        : `${works.length} karya • tab Anggota & Karya`,
      accent: "text-violet-600 dark:text-violet-400",
      iconBg: "bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-300",
      icon: MessageSquare,
      target: "members",
    },
  ];

  const recentLogs = activityLogs.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              onClick={() => onNavigate(k.target)}
              className="group text-left bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 hover:border-upi-300 dark:hover:border-upi-700 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {k.label}
                  </p>
                  <p
                    className={`mt-1.5 text-3xl font-extrabold font-mono tabular-nums ${k.accent}`}
                  >
                    {k.value}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${k.iconBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="truncate">{k.meta}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-upi-600" />
            <span>Aksi Cepat</span>
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            Pintasan pengelolaan harian
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("academic")}
            className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-upi-300 dark:hover:border-upi-700 hover:bg-upi-50/40 dark:hover:bg-upi-950/20 text-left transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-tech-100 dark:bg-tech-950 text-tech-700 dark:text-tech-300 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                Atur Jadwal &amp; Pop-Up
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Banner jam &amp; event besar
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("gallery")}
            className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-upi-300 dark:hover:border-upi-700 hover:bg-upi-50/40 dark:hover:bg-upi-950/20 text-left transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                Unggah Liputan Galeri
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Auto-kompres WebP
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onExportMembers}
            className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-upi-300 dark:hover:border-upi-700 hover:bg-upi-50/40 dark:hover:bg-upi-950/20 text-left transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                Ekspor CSV Anggota
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {scopedMembers.length} data siap diunduh
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Main Split: Moderation Queue + Recent Activity */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          isSuperadmin ? "xl:grid-cols-12" : ""
        }`}
      >
        <div className={isSuperadmin ? "xl:col-span-7 space-y-3" : "space-y-3"}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Antrean Moderasi ({totalPending})
            </h2>
            {totalPending > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                PERLU DITINJAU
              </span>
            )}
          </div>

          {totalPending === 0 ? (
            <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Semua Antrean Moderasi Bersih!
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                Kiriman profil, karya, atau kesan pesan baru dari mahasiswa
                melalui halaman <code>/submit</code> akan muncul otomatis di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingMembers.map((m) => (
                <div
                  key={m.id}
                  className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {m.photo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.photo_url}
                        alt={m.full_name}
                        className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                      />
                    )}
                    <div className="min-w-0">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          m.target_member_id
                            ? "bg-tech-50 text-tech-700 dark:bg-tech-950 dark:text-tech-300"
                            : "bg-upi-50 text-upi-700 dark:bg-upi-950 dark:text-upi-300"
                        }`}
                      >
                        {m.target_member_id
                          ? `UPDATE PROFIL • KELAS ${m.rombel}`
                          : `PROFIL BARU • KELAS ${m.rombel}`}
                      </span>
                      <h3 className="mt-1 font-bold text-sm text-slate-900 dark:text-white truncate">
                        {m.full_name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2">
                        {m.quote || m.bio || "Melengkapi data profil / foto / tautan"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onApproveMember(m)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{m.target_member_id ? "Gabungkan" : "Setujui"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateStatus("members", m.id, "rejected")}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Tolak</span>
                    </button>
                  </div>
                </div>
              ))}

              {pendingWorks.map((w) => (
                <div
                  key={w.id}
                  className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-tech-50 text-tech-700 dark:bg-tech-950 dark:text-tech-300">
                      KARYA • {w.category}
                    </span>
                    <h3 className="mt-1 font-bold text-sm text-slate-900 dark:text-white truncate">
                      {w.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {w.author_name} • {w.description}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateStatus("works", w.id, "approved")}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Setujui</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateStatus("works", w.id, "rejected")}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Tolak</span>
                    </button>
                  </div>
                </div>
              ))}

              {pendingGuestbook.map((g) => (
                <div
                  key={g.id}
                  className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                      KESAN &amp; PESAN • {g.role}
                    </span>
                    <h3 className="mt-1 font-bold text-sm text-slate-900 dark:text-white truncate">
                      {g.sender_name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      &ldquo;{g.message}&rdquo;
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateStatus("guestbook", g.id, "approved")}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Setujui</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateStatus("guestbook", g.id, "rejected")}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Tolak</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mini Activity Feed (Superadmin) */}
        {isSuperadmin && (
          <div className="xl:col-span-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-tech-600" />
                <span>Aktivitas Terbaru</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("activity")}
                className="text-xs font-bold text-upi-600 dark:text-upi-400 hover:underline"
              >
                Lihat semua →
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4">
              {recentLogs.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Belum ada aktivitas tercatat.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentLogs.map((log) => (
                    <li key={log.id} className="py-3 first:pt-0 last:pb-0 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold uppercase text-[10px] text-tech-600 dark:text-tech-400">
                          {log.action} • {log.target_table}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                          {new Date(log.created_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                        {log.target_label}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {log.actor_email}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
