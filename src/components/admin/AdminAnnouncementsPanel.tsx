"use client";

import React, { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  getAnnouncementDisplayMode,
  getAnnouncementMediaType,
  getAnnouncementPopupStyle,
  getAnnouncementScheduleState,
  getAnnouncementTargetRombel,
  getAnnouncementVersion,
  toDatetimeLocalValue,
} from "@/lib/announcements";
import { ADMIN_INPUT_CLS } from "./shared";
import type {
  AcademicAnnouncement,
  AnnouncementDisplayMode,
  AnnouncementMediaType,
  AnnouncementPopupStyle,
  AnnouncementTargetRombel,
  Rombel,
} from "@/types/database";

interface AdminAnnouncementsPanelProps {
  isDemoMode: boolean;
  isSuperadmin: boolean;
  adminRombel: Rombel | null;
  userId: string;
  announcements: AcademicAnnouncement[];
  setAnnouncements: React.Dispatch<React.SetStateAction<AcademicAnnouncement[]>>;
  uploadToStorage: (
    file: File,
    folder: string,
    maxWidth?: number
  ) => Promise<string>;
  logActivity: (
    action: string,
    targetTable: string,
    targetLabel: string,
    details?: string
  ) => Promise<void>;
  notify: (msg: string) => void;
  onRequestDelete: (id: string) => void;
}

export function AdminAnnouncementsPanel({
  isDemoMode,
  isSuperadmin,
  adminRombel,
  userId,
  announcements,
  setAnnouncements,
  uploadToStorage,
  logActivity,
  notify,
  onRequestDelete,
}: AdminAnnouncementsPanelProps) {
  const [announcementFilter, setAnnouncementFilter] = useState<
    "all" | "Pengumuman" | "Tautan Penting" | "internal"
  >("all");
  const [editAnnouncementId, setEditAnnouncementId] = useState<string | null>(
    null
  );
  const [uploadingNoticeMedia, setUploadingNoticeMedia] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const defaultRombel: AnnouncementTargetRombel = isSuperadmin
    ? "ALL"
    : adminRombel || "ALL";

  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    category: "Pengumuman" as "Pengumuman" | "Tautan Penting",
    url: "",
    is_internal: false,
    is_pinned: false,
    link_group: "",
    sort_order: 0,
    display_mode: "normal" as AnnouncementDisplayMode,
    target_rombel: defaultRombel,
    badge_label: "",
    popup_style: "event" as AnnouncementPopupStyle,
    media_type: "none" as AnnouncementMediaType,
    media_url: "",
    starts_at: "",
    ends_at: "",
    popup_version: 1,
  });

  const scopedAnnouncements = isSuperadmin
    ? announcements
    : announcements.filter(
        (a) => a.category === "Pengumuman" && !a.is_internal
      );

  const resetAnnouncementForm = () => {
    setEditAnnouncementId(null);
    setAnnouncementForm({
      title: "",
      content: "",
      category: "Pengumuman",
      url: "",
      is_internal: false,
      is_pinned: false,
      link_group: "",
      sort_order: 0,
      display_mode: "normal",
      target_rombel: defaultRombel,
      badge_label: "",
      popup_style: "event",
      media_type: "none",
      media_url: "",
      starts_at: "",
      ends_at: "",
      popup_version: 1,
    });
  };

  const handleAnnouncementMediaUpload = async (file: File) => {
    setUploadingNoticeMedia(true);
    try {
      if (isDemoMode) {
        const previewUrl = URL.createObjectURL(file);
        setAnnouncementForm((prev) => ({
          ...prev,
          media_type: "image",
          media_url: previewUrl,
        }));
        notify("Poster preview ditambahkan (mode demo lokal).");
        return;
      }
      const url = await uploadToStorage(file, "announcements", 1280);
      setAnnouncementForm((prev) => ({
        ...prev,
        media_type: "image",
        media_url: url,
      }));
      notify("Poster berhasil diunggah & dikompres WebP!");
    } catch (err) {
      notify(
        `Gagal unggah poster: ${err instanceof Error ? err.message : "unknown"}`
      );
    } finally {
      setUploadingNoticeMedia(false);
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveCategory = isSuperadmin
      ? announcementForm.category
      : "Pengumuman";
    const effectiveInternal = isSuperadmin
      ? announcementForm.is_internal
      : false;
    const allowHighlight =
      effectiveCategory === "Pengumuman" && !effectiveInternal;
    const effectiveDisplayMode: AnnouncementDisplayMode = !allowHighlight
      ? "normal"
      : !isSuperadmin && announcementForm.display_mode === "popup"
      ? "banner"
      : announcementForm.display_mode;
    const startsIso =
      allowHighlight && announcementForm.starts_at
        ? new Date(announcementForm.starts_at).toISOString()
        : null;
    const endsIso =
      allowHighlight && announcementForm.ends_at
        ? new Date(announcementForm.ends_at).toISOString()
        : null;
    if (startsIso && endsIso && Date.parse(endsIso) < Date.parse(startsIso)) {
      return notify("Waktu berakhir tidak boleh lebih awal dari waktu mulai.");
    }

    const payload = {
      title: announcementForm.title.trim(),
      content: announcementForm.content.trim(),
      category: effectiveCategory,
      url: announcementForm.url.trim() || null,
      is_internal: effectiveInternal,
      is_pinned: announcementForm.is_pinned,
      link_group:
        effectiveCategory === "Tautan Penting"
          ? announcementForm.link_group.trim() || null
          : null,
      sort_order: Number(announcementForm.sort_order) || 0,
      display_mode: effectiveDisplayMode,
      target_rombel: allowHighlight ? announcementForm.target_rombel : "ALL",
      badge_label: allowHighlight
        ? announcementForm.badge_label.trim() || null
        : null,
      popup_style: allowHighlight ? announcementForm.popup_style : "event",
      media_type:
        allowHighlight && effectiveDisplayMode === "popup"
          ? announcementForm.media_type
          : "none",
      media_url:
        allowHighlight &&
        effectiveDisplayMode === "popup" &&
        announcementForm.media_type !== "none"
          ? announcementForm.media_url.trim() || null
          : null,
      starts_at: startsIso,
      ends_at: endsIso,
      popup_version: Math.max(1, Number(announcementForm.popup_version) || 1),
    };

    if (editAnnouncementId) {
      if (!isDemoMode) {
        const supabase = createClient()!;
        const { error } = await supabase
          .from("academic_announcements")
          .update(payload)
          .eq("id", editAnnouncementId);
        if (error) return notify(`Error: ${error.message}`);
      }
      setAnnouncements((p) =>
        p.map((a) => (a.id === editAnnouncementId ? { ...a, ...payload } : a))
      );
      void logActivity("update", "academic_announcements", payload.title);
      notify("Pengumuman / tautan diperbarui!");
    } else {
      if (isDemoMode) {
        setAnnouncements((p) => [
          {
            ...payload,
            id: `an-${Date.now()}`,
            published_at: new Date().toISOString(),
            created_by: userId,
          },
          ...p,
        ]);
      } else {
        const supabase = createClient()!;
        const { data, error } = await supabase
          .from("academic_announcements")
          .insert({ ...payload, created_by: userId })
          .select()
          .single();
        if (error) return notify(`Error: ${error.message}`);
        setAnnouncements((p) => [data as AcademicAnnouncement, ...p]);
      }
      void logActivity("create", "academic_announcements", payload.title);
      notify("Pengumuman / tautan ditambahkan!");
    }
    resetAnnouncementForm();
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSaveAnnouncement}
        className="glass-card rounded-2xl p-5 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            {editAnnouncementId ? (
              <Pencil className="w-4 h-4 text-amber-600" />
            ) : (
              <Plus className="w-4 h-4 text-tech-600" />
            )}
            {editAnnouncementId
              ? "Edit Pengumuman / Tautan"
              : "Tambah Pengumuman / Tautan"}
          </h3>
          {editAnnouncementId && (
            <button
              type="button"
              onClick={resetAnnouncementForm}
              className="text-xs font-bold text-slate-500 hover:text-slate-900"
            >
              Batal
            </button>
          )}
        </div>

        <select
          value={announcementForm.category}
          onChange={(e) =>
            setAnnouncementForm({
              ...announcementForm,
              category: e.target.value as "Pengumuman" | "Tautan Penting",
            })
          }
          className={ADMIN_INPUT_CLS}
        >
          <option value="Pengumuman">Pengumuman</option>
          {isSuperadmin && (
            <option value="Tautan Penting">Tautan Penting</option>
          )}
        </select>

        <input
          type="text"
          required
          value={announcementForm.title}
          onChange={(e) =>
            setAnnouncementForm({ ...announcementForm, title: e.target.value })
          }
          placeholder="Judul Pengumuman / Nama Tautan"
          className={ADMIN_INPUT_CLS}
        />

        <textarea
          rows={2}
          required
          value={announcementForm.content}
          onChange={(e) =>
            setAnnouncementForm({
              ...announcementForm,
              content: e.target.value,
            })
          }
          placeholder="Isi singkat..."
          className={ADMIN_INPUT_CLS}
        />

        <input
          type="text"
          value={announcementForm.url}
          onChange={(e) =>
            setAnnouncementForm({ ...announcementForm, url: e.target.value })
          }
          placeholder="URL tautan (opsional, https://... atau /submit)"
          className={ADMIN_INPUT_CLS}
        />

        {announcementForm.category === "Tautan Penting" && (
          <div className="grid grid-cols-[1fr_6rem] gap-2">
            <input
              type="text"
              list="link-group-options"
              value={announcementForm.link_group}
              onChange={(e) =>
                setAnnouncementForm({
                  ...announcementForm,
                  link_group: e.target.value,
                })
              }
              placeholder="Kelompok (opsional, mis. Layanan Perpustakaan UPI)"
              className={ADMIN_INPUT_CLS}
            />
            <datalist id="link-group-options">
              {Array.from(
                new Set(
                  announcements
                    .map((a) => a.link_group)
                    .filter((g): g is string => !!g)
                )
              ).map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
            <input
              type="number"
              value={announcementForm.sort_order}
              onChange={(e) =>
                setAnnouncementForm({
                  ...announcementForm,
                  sort_order: Number(e.target.value),
                })
              }
              placeholder="Urutan"
              title="Urutan tampil (kecil = lebih atas)"
              className={ADMIN_INPUT_CLS}
            />
          </div>
        )}

        <div className="flex flex-wrap gap-4 text-xs">
          {isSuperadmin && (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={announcementForm.is_internal}
                onChange={(e) =>
                  setAnnouncementForm({
                    ...announcementForm,
                    is_internal: e.target.checked,
                  })
                }
              />
              Kunci dengan Kode Akses Angkatan (Internal)
            </label>
          )}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={announcementForm.is_pinned}
              onChange={(e) =>
                setAnnouncementForm({
                  ...announcementForm,
                  is_pinned: e.target.checked,
                })
              }
            />
            Sematkan (Pin)
          </label>
        </div>

        {announcementForm.category === "Pengumuman" &&
          !announcementForm.is_internal && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/60 p-3.5 space-y-2.5">
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-tech-600 dark:text-tech-400">
                Prioritas Tampil (Banner / Pop-Up Event)
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={announcementForm.display_mode}
                  onChange={(e) =>
                    setAnnouncementForm({
                      ...announcementForm,
                      display_mode: e.target.value as AnnouncementDisplayMode,
                    })
                  }
                  className={ADMIN_INPUT_CLS}
                >
                  <option value="normal">Level 1: Normal (Kartu Biasa)</option>
                  <option value="banner">
                    Level 2: Banner Atas (Pergeseran Jam / Penting)
                  </option>
                  {isSuperadmin && (
                    <option value="popup">
                      Level 3: Pop-Up Event Besar (Libur / UTS / PPL)
                    </option>
                  )}
                </select>

                <select
                  value={announcementForm.target_rombel}
                  onChange={(e) =>
                    setAnnouncementForm({
                      ...announcementForm,
                      target_rombel: e.target.value as AnnouncementTargetRombel,
                    })
                  }
                  className={ADMIN_INPUT_CLS}
                >
                  <option value="ALL">Sasaran: Semua (A &amp; B)</option>
                  <option value="A">Sasaran: Khusus Kelas A</option>
                  <option value="B">Sasaran: Khusus Kelas B</option>
                </select>
              </div>

              {announcementForm.display_mode !== "normal" && (
                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={announcementForm.badge_label}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          badge_label: e.target.value,
                        })
                      }
                      placeholder={
                        isSuperadmin
                          ? "Badge (mis. LIBUR, PERGESERAN JAM, UTS)"
                          : "Badge (mis. PERGESERAN JAM, INFO KELAS, TUGAS)"
                      }
                      className={ADMIN_INPUT_CLS}
                    />
                    <select
                      value={announcementForm.popup_style}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          popup_style: e.target.value as AnnouncementPopupStyle,
                        })
                      }
                      className={ADMIN_INPUT_CLS}
                    >
                      <option value="event">
                        {announcementForm.display_mode === "popup"
                          ? "Gaya Pop-Up: Event Pass"
                          : "Gaya Modal Detail: Event Pass"}
                      </option>
                      <option value="terminal">
                        {announcementForm.display_mode === "popup"
                          ? "Gaya Pop-Up: Status Mode (Informatika)"
                          : "Gaya Modal Detail: Status Mode (Informatika)"}
                      </option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="text-[10px] font-mono text-slate-500">
                        Mulai tayang — WIB (opsional)
                      </span>
                      <input
                        type="datetime-local"
                        value={announcementForm.starts_at}
                        onChange={(e) =>
                          setAnnouncementForm({
                            ...announcementForm,
                            starts_at: e.target.value,
                          })
                        }
                        className={ADMIN_INPUT_CLS}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[10px] font-mono text-slate-500">
                        Berakhir otomatis — WIB (opsional)
                      </span>
                      <input
                        type="datetime-local"
                        value={announcementForm.ends_at}
                        onChange={(e) =>
                          setAnnouncementForm({
                            ...announcementForm,
                            ends_at: e.target.value,
                          })
                        }
                        className={ADMIN_INPUT_CLS}
                      />
                    </label>
                  </div>

                  {announcementForm.display_mode === "popup" && (
                    <div className="space-y-2">
                      <select
                        value={announcementForm.media_type}
                        onChange={(e) =>
                          setAnnouncementForm({
                            ...announcementForm,
                            media_type: e.target.value as AnnouncementMediaType,
                          })
                        }
                        className={ADMIN_INPUT_CLS}
                      >
                        <option value="none">
                          Media: Tanpa Gambar / Video (Ringan)
                        </option>
                        <option value="image">
                          Media: Poster / Gambar (WebP)
                        </option>
                        <option value="video">
                          Media: Video Pendek (MP4 / WebM / YouTube)
                        </option>
                      </select>

                      {announcementForm.media_type === "image" && (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={announcementForm.media_url}
                            onChange={(e) =>
                              setAnnouncementForm({
                                ...announcementForm,
                                media_url: e.target.value,
                              })
                            }
                            placeholder="URL gambar poster atau unggah →"
                            className={ADMIN_INPUT_CLS}
                          />
                          <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingNoticeMedia ? "Mengunggah..." : "Unggah"}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingNoticeMedia}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  void handleAnnouncementMediaUpload(file);
                                }
                                e.target.value = "";
                              }}
                            />
                          </label>
                        </div>
                      )}

                      {announcementForm.media_type === "video" && (
                        <input
                          type="text"
                          value={announcementForm.media_url}
                          onChange={(e) =>
                            setAnnouncementForm({
                              ...announcementForm,
                              media_url: e.target.value,
                            })
                          }
                          placeholder="URL video YouTube atau .mp4 / .webm (https://...)"
                          className={ADMIN_INPUT_CLS}
                        />
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      Versi tampil:{" "}
                      <strong className="font-mono text-slate-800 dark:text-slate-200">
                        v{announcementForm.popup_version}
                      </strong>
                    </span>
                    {editAnnouncementId && (
                      <button
                        type="button"
                        onClick={() =>
                          setAnnouncementForm({
                            ...announcementForm,
                            popup_version:
                              (announcementForm.popup_version || 1) + 1,
                          })
                        }
                        className="font-bold text-upi-600 dark:text-upi-400 hover:underline"
                      >
                        +1 Versi (Munculkan ulang ke semua)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl text-xs font-bold bg-tech-600 text-white hover:bg-tech-700"
        >
          {editAnnouncementId ? "Simpan Perubahan" : "Publikasikan"}
        </button>
      </form>

      {isSuperadmin && (
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `Semua (${scopedAnnouncements.length})` },
              {
                id: "Pengumuman",
                label: `Pengumuman (${
                  scopedAnnouncements.filter(
                    (a) => a.category === "Pengumuman" && !a.is_internal
                  ).length
                })`,
              },
              {
                id: "Tautan Penting",
                label: `Tautan (${
                  scopedAnnouncements.filter(
                    (a) => a.category === "Tautan Penting" && !a.is_internal
                  ).length
                })`,
              },
              {
                id: "internal",
                label: `Internal (${
                  scopedAnnouncements.filter((a) => a.is_internal).length
                })`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setAnnouncementFilter(f.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                announcementFilter === f.id
                  ? "bg-tech-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {scopedAnnouncements
          .filter((a) => {
            if (!isSuperadmin || announcementFilter === "all") return true;
            if (announcementFilter === "internal") return a.is_internal;
            return a.category === announcementFilter && !a.is_internal;
          })
          .map((a) => (
            <div
              key={a.id}
              className="glass-card rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                  <span className="font-mono font-bold text-tech-600">
                    {a.category} {a.is_internal ? "• INTERNAL" : ""}
                    {a.link_group ? ` • ${a.link_group}` : ""}
                  </span>
                  {!a.is_internal &&
                    a.category === "Pengumuman" &&
                    getAnnouncementDisplayMode(a) !== "normal" && (
                      <>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                            getAnnouncementDisplayMode(a) === "popup"
                              ? "bg-upi-100 text-upi-700 dark:bg-upi-950 dark:text-upi-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          }`}
                        >
                          {getAnnouncementDisplayMode(a) === "popup"
                            ? "POP-UP"
                            : "BANNER"}{" "}
                          v{getAnnouncementVersion(a)}
                        </span>
                        {getAnnouncementTargetRombel(a) !== "ALL" && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-tech-50 text-tech-700 dark:bg-tech-950 dark:text-tech-300">
                            Kelas {getAnnouncementTargetRombel(a)}
                          </span>
                        )}
                        {nowMs !== null && (() => {
                          const st = getAnnouncementScheduleState(a, nowMs);
                          if (st === "expired") {
                            return (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                KEDALUWARSA
                              </span>
                            );
                          }
                          if (st === "scheduled") {
                            return (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                                TERJADWAL
                              </span>
                            );
                          }
                          return null;
                        })()}
                      </>
                    )}
                </div>
                <p className="font-bold text-sm text-slate-900 dark:text-white">
                  {a.title}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {isSuperadmin || a.created_by === userId ? (
                  <>
                    <button
                      type="button"
                      title="Edit"
                      onClick={() => {
                        setEditAnnouncementId(a.id);
                        setAnnouncementForm({
                          title: a.title,
                          content: a.content,
                          category: a.category,
                          url: a.url || "",
                          is_internal: a.is_internal,
                          is_pinned: a.is_pinned,
                          link_group: a.link_group || "",
                          sort_order: a.sort_order ?? 0,
                          display_mode: getAnnouncementDisplayMode(a),
                          target_rombel: getAnnouncementTargetRombel(a),
                          badge_label: a.badge_label || "",
                          popup_style: getAnnouncementPopupStyle(a),
                          media_type: getAnnouncementMediaType(a),
                          media_url: a.media_url || "",
                          starts_at: toDatetimeLocalValue(a.starts_at),
                          ends_at: toDatetimeLocalValue(a.ends_at),
                          popup_version: getAnnouncementVersion(a),
                        });
                      }}
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Hapus"
                      onClick={() => onRequestDelete(a.id)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <span className="text-[10px] font-mono text-slate-400 px-2">
                    Hanya baca
                  </span>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
