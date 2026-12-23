"use client";

import React, { useState } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import type { AdminActivityLog, AdminUserProfile } from "@/types/database";

interface AdminActivityTabProps {
  admins: AdminUserProfile[];
  activityLogs: AdminActivityLog[];
}

export function AdminActivityTab({
  admins,
  activityLogs,
}: AdminActivityTabProps) {
  const [logFilter, setLogFilter] = useState<"all" | "class_admin" | "superadmin">(
    "all"
  );

  const filteredLogs = activityLogs.filter(
    (l) => logFilter === "all" || l.actor_role === logFilter
  );

  return (
    <div className="space-y-6">
      {/* Daftar Admin Terdaftar */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-upi-600" />
            <span>Akun Admin Terdaftar ({admins.length})</span>
          </h3>
          <span className="text-[11px] font-mono text-slate-500">
            Tambah akun baru di Supabase Auth → tabel <code>admin_users</code>
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {admins.map((adm) => (
            <div
              key={adm.user_id}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 p-3.5 text-xs"
            >
              <span
                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  adm.role === "superadmin"
                    ? "bg-upi-100 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300"
                    : "bg-tech-100 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300"
                }`}
              >
                {adm.role === "superadmin"
                  ? "SUPERADMIN"
                  : `ADMIN KELAS ${adm.rombel || "?"}`}
              </span>
              <p className="mt-1.5 font-bold text-slate-900 dark:text-white truncate">
                {adm.display_name || adm.user_id.slice(0, 12) + "..."}
              </p>
              <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                {adm.user_id}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Riwayat Aktivitas */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-tech-600" />
            <span>Tracker Aktivitas Admin ({activityLogs.length})</span>
          </h3>
          <div className="flex gap-1.5">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "class_admin", label: "Admin Kelas" },
                { id: "superadmin", label: "Superadmin" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLogFilter(f.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  logFilter === f.id
                    ? "bg-upi-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-500">
            Belum ada aktivitas tercatat. Setiap aksi tambah, edit, hapus, atau
            moderasi oleh Admin Kelas &amp; Superadmin akan muncul otomatis di
            sini.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="glass-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        log.actor_role === "superadmin"
                          ? "bg-upi-100 text-upi-700 dark:bg-upi-950/70 dark:text-upi-300"
                          : "bg-tech-100 text-tech-700 dark:bg-tech-950/70 dark:text-tech-300"
                      }`}
                    >
                      {log.actor_role === "superadmin"
                        ? "SUPERADMIN"
                        : `ADMIN KELAS ${log.actor_rombel || "?"}`}
                    </span>
                    <span className="font-mono font-bold uppercase text-slate-500">
                      {log.action} • {log.target_table}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {log.target_label}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Oleh <span className="font-mono">{log.actor_email}</span>
                    {log.details ? ` — ${log.details}` : ""}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-slate-400">
                  {new Date(log.created_at).toLocaleString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
