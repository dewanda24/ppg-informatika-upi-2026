"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  KeyRound,
  UserPlus,
  BookPlus,
  MessageSquarePlus,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { PageHeader } from "./MotionPrimitives";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image-compress";
import type {
  GuestbookRole,
  Member,
  PplSchool,
  Rombel,
  WorkCategory,
} from "@/types/database";

type SubmitTab = "member" | "work" | "guestbook";

const SPECIALTY_SUGGESTIONS = [
  "RPL",
  "TKJ",
  "DKV & UI/UX",
  "Web Development",
  "Mobile Apps",
  "AI & Data Science",
  "Cybersecurity",
  "IoT",
  "Informatika SMP",
  "Informatika SMA",
  "Media Pembelajaran",
];

export function SubmitClient({
  schools,
  existingMembers = [],
  initialTab = "member",
}: {
  schools: PplSchool[];
  existingMembers?: Member[];
  initialTab?: SubmitTab;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [tab, setTab] = useState<SubmitTab>(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Member form state (default "update" jika daftar kelas sudah ada -> anti-duplikat!)
  const [memberMode, setMemberMode] = useState<"update" | "new">(
    existingMembers.length > 0 ? "update" : "new"
  );
  const [selectedTargetId, setSelectedTargetId] = useState("");
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [rombel, setRombel] = useState<Rombel>("A");
  const [pplSchoolId, setPplSchoolId] = useState("");
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>([]);
  const [openCollab, setOpenCollab] = useState(true);
  const [quote, setQuote] = useState("");
  const [bio, setBio] = useState("");
  const [cvUrl, setCvUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [memberPhoto, setMemberPhoto] = useState<File | null>(null);
  const [memberPhotoPreview, setMemberPhotoPreview] = useState<string | null>(null);
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(null);

  const membersInSelectedClass = existingMembers.filter(
    (m) => m.rombel === rombel
  );

  const handleSelectExistingMember = (memberId: string) => {
    setSelectedTargetId(memberId);
    const found = existingMembers.find((m) => m.id === memberId);
    if (!found) return;
    setFullName(found.full_name);
    setNickname(found.nickname || found.full_name.split(" ")[0]);
    setPplSchoolId(found.ppl_school_id || "");
    setSelectedSpecs(found.specialties || []);
    setOpenCollab(found.open_to_collaborate);
    setQuote(found.quote || "");
    setBio(found.bio || "");
    setCvUrl(found.cv_url || "");
    setPortfolioUrl(found.portfolio_url || "");
    setLinkedinUrl(found.linkedin_url || "");
    setGithubUrl(found.github_url || "");
    setInstagramUrl(found.instagram_url || "");
    setExistingPhotoUrl(found.photo_url || null);
  };

  // Work form state
  const [workTitle, setWorkTitle] = useState("");
  const [workCategory, setWorkCategory] = useState<WorkCategory>("Modul Ajar");
  const [workAuthor, setWorkAuthor] = useState("");
  const [workRombel, setWorkRombel] = useState<"A" | "B" | "Kolaborasi">("A");
  const [workDesc, setWorkDesc] = useState("");
  const [workUrl, setWorkUrl] = useState("");
  const [workTags, setWorkTags] = useState("");
  const [workThumb, setWorkThumb] = useState<File | null>(null);
  const [workThumbPreview, setWorkThumbPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!memberPhoto) {
      setMemberPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(memberPhoto);
    setMemberPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [memberPhoto]);

  useEffect(() => {
    if (!workThumb) {
      setWorkThumbPreview(null);
      return;
    }
    const url = URL.createObjectURL(workThumb);
    setWorkThumbPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [workThumb]);

  // Guestbook form state
  const [gbName, setGbName] = useState("");
  const [gbRole, setGbRole] = useState<GuestbookRole>("Mahasiswa PPG");
  const [gbRombel, setGbRombel] = useState("Kelas A");
  const [gbMessage, setGbMessage] = useState("");
  const [gbWebsite, setGbWebsite] = useState(""); // honeypot anti-spam

  const resetMemberDraft = () => {
    setSelectedTargetId("");
    setFullName("");
    setNickname("");
    setPplSchoolId("");
    setSelectedSpecs([]);
    setOpenCollab(true);
    setQuote("");
    setBio("");
    setCvUrl("");
    setPortfolioUrl("");
    setLinkedinUrl("");
    setGithubUrl("");
    setInstagramUrl("");
    setMemberPhoto(null);
    setExistingPhotoUrl(null);
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError("");
    setVerifyingCode(true);
    try {
      if (!isSupabaseConfigured()) {
        if (codeInput.trim().toLowerCase() === "ppg-upi-g2") {
          setUnlocked(true);
        } else {
          setCodeError(
            "Kode akses salah. Silakan tanyakan kode angkatan ke Admin/Koordinator."
          );
        }
        return;
      }

      const supabase = createClient()!;
      const { data, error } = await supabase.rpc("verify_submission_code", {
        p_code: codeInput.trim(),
      });

      if (error || data !== true) {
        setCodeError(
          "Kode akses salah. Silakan tanyakan kode angkatan ke Admin/Koordinator."
        );
        return;
      }

      setUnlocked(true);
    } catch {
      setCodeError("Gagal memverifikasi kode akses. Coba lagi.");
    } finally {
      setVerifyingCode(false);
    }
  };

  const toggleSpec = (spec: string) => {
    setSelectedSpecs((prev) =>
      prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]
    );
  };

  async function uploadFile(file: File, folder: string): Promise<string | null> {
    if (file.size > 15 * 1024 * 1024) {
      throw new Error("Ukuran file terlalu besar (maksimal 15 MB sebelum kompresi).");
    }
    const supabase = createClient();
    if (!supabase) return null;

    const compressed = await compressImage(file, {
      maxWidth: 1400,
      maxHeight: 1400,
      quality: 0.82,
    });
    const ext = compressed.name.split(".").pop() || "webp";
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from("uploads")
      .upload(filePath, compressed, { contentType: compressed.type });
    if (error) throw new Error(`Gagal upload gambar: ${error.message}`);

    const { data } = supabase.storage.from("uploads").getPublicUrl(filePath);
    return data.publicUrl;
  }

  const handleSubmitMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      if (!isSupabaseConfigured()) {
        setFeedback({
          type: "success",
          text: "Mode Preview Lokal: Form valid! Hubungkan Supabase di .env.local agar data tersimpan ke database dan masuk antrean moderasi /admin.",
        });
        return;
      }
      if (memberMode === "update" && !selectedTargetId) {
        throw new Error("Silakan pilih namamu dari daftar mahasiswa terlebih dahulu.");
      }

      const supabase = createClient()!;
      let photo_url: string | null = null;
      if (memberPhoto) {
        photo_url = await uploadFile(memberPhoto, "members");
      }

      const { error } = await supabase.from("members").insert({
        full_name: fullName.trim(),
        nickname: nickname.trim() || fullName.trim().split(" ")[0],
        rombel,
        photo_url,
        ppl_school_id: pplSchoolId || null,
        specialties: selectedSpecs,
        open_to_collaborate: openCollab,
        quote: quote.trim(),
        bio: bio.trim(),
        cv_url: cvUrl.trim() || null,
        portfolio_url: portfolioUrl.trim() || null,
        linkedin_url: linkedinUrl.trim() || null,
        github_url: githubUrl.trim() || null,
        instagram_url: instagramUrl.trim() || null,
        target_member_id: memberMode === "update" ? selectedTargetId : null,
        status: "pending",
      });

      if (error) throw error;

      setSelectedTargetId("");
      setFullName("");
      setNickname("");
      setQuote("");
      setBio("");
      setSelectedSpecs([]);
      setMemberPhoto(null);
      setFeedback({
        type: "success",
        text:
          memberMode === "update"
            ? "Pembaruan profil berhasil dikirim! Data akan otomatis memperbarui kartumu di Direktori (tanpa duplikat) setelah disetujui Admin."
            : "Profil baru berhasil dikirim! Data masuk ke antrean moderasi dan akan tampil di Direktori setelah disetujui Admin.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim data.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      if (!isSupabaseConfigured()) {
        setFeedback({
          type: "success",
          text: "Mode Preview Lokal: Form karya valid! Hubungkan Supabase di .env.local agar karya tersimpan ke antrean moderasi /admin.",
        });
        return;
      }
      const supabase = createClient()!;
      let thumbnail_url: string | null = null;
      if (workThumb) {
        thumbnail_url = await uploadFile(workThumb, "works");
      }

      const tagsArray = workTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const { error } = await supabase.from("works").insert({
        title: workTitle.trim(),
        category: workCategory,
        author_name: workAuthor.trim(),
        rombel: workRombel,
        description: workDesc.trim(),
        thumbnail_url,
        external_url: workUrl.trim(),
        tags: tagsArray,
        is_featured: workCategory === "Proyek Kepemimpinan",
        status: "pending",
      });

      if (error) throw error;

      setWorkTitle("");
      setWorkAuthor("");
      setWorkDesc("");
      setWorkUrl("");
      setWorkTags("");
      setWorkThumb(null);
      setFeedback({
        type: "success",
        text: "Karya berhasil dikirim! Akan tampil di Etalase Karya setelah disetujui Admin.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim karya.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitGuestbook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      // Honeypot anti-spam: bot mengisi field tersembunyi -> pura-pura sukses tanpa insert DB
      if (gbWebsite.trim()) {
        setGbName("");
        setGbMessage("");
        setGbWebsite("");
        setFeedback({
          type: "success",
          text: "Kesan & pesan berhasil dikirim! Akan tampil setelah disetujui Admin.",
        });
        return;
      }

      if (gbMessage.trim().length < 5) {
        throw new Error("Kesan & pesan minimal 5 karakter.");
      }

      if (!isSupabaseConfigured()) {
        setFeedback({
          type: "success",
          text: "Mode Preview Lokal: Pesan valid! Hubungkan Supabase di .env.local agar pesan tersimpan ke antrean moderasi /admin.",
        });
        return;
      }
      const supabase = createClient()!;
      const { error } = await supabase.from("guestbook").insert({
        sender_name: gbName.trim().slice(0, 100),
        role: gbRole,
        rombel: gbRole === "Mahasiswa PPG" ? gbRombel : "",
        message: gbMessage.trim().slice(0, 800),
        status: "pending",
      });

      if (error) throw error;

      setGbName("");
      setGbMessage("");
      setFeedback({
        type: "success",
        text: "Kesan & pesan berhasil dikirim! Akan tampil setelah disetujui Admin.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim pesan.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-upi-500";
  const labelCls =
    "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5";

  return (
    <div>
      <PageHeader
        badge="Self-Service Input • Angkatan & Tamu"
        title="Kirim Data Angkatan"
        description="Kirim profil dirimu, karya/modul ajar (pakai kode angkatan), atau tulis kesan & pesan secara terbuka bagi Dosen UPI, Guru Pamong, dan tamu. Semua kiriman dimoderasi Admin sebelum tayang."
      />

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          {/* Tab Switcher (selalu terlihat agar Dosen/GP/Tamu bisa langsung ke Kesan Pesan) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 self-start">
              {(
                [
                  { id: "member", label: "Profil Anggota", icon: UserPlus },
                  { id: "work", label: "Karya / Modul", icon: BookPlus },
                  { id: "guestbook", label: "Kesan Pesan", icon: MessageSquarePlus },
                ] as { id: SubmitTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setFeedback(null);
                    }}
                    className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                      tab === item.id
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {tab === item.id && (
                      <motion.span
                        layoutId="submit-tab-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-upi-600 shadow-sm"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {tab === "guestbook" ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-tech-600 dark:text-tech-400">
                <ShieldCheck className="w-4 h-4" />
                Terbuka untuk Dosen, GP &amp; Tamu (Dimoderasi)
              </span>
            ) : unlocked ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                Kode Angkatan Terverifikasi
              </span>
            ) : null}
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`rounded-2xl p-4 flex items-start gap-3 text-sm ${
                feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800"
                  : "bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Gate Kode Akses hanya untuk Profil Anggota & Karya / Modul */}
          {tab !== "guestbook" && !unlocked ? (
            <motion.form
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleVerifyCode}
              className="glass-card rounded-3xl p-6 sm:p-8 text-center max-w-md mx-auto"
            >
              <div className="w-14 h-14 rounded-2xl bg-upi-50 dark:bg-upi-950/70 text-upi-600 dark:text-upi-400 flex items-center justify-center mx-auto mb-4">
                <KeyRound className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Masukkan Kode Akses Angkatan
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Pengisian profil &amp; karya khusus mahasiswa PPG Calon Guru Informatika dan
                PPLG Gel. 2 UPI. Untuk menulis kesan &amp; pesan, silakan pilih tab{" "}
                <strong>Kesan Pesan</strong> tanpa kode.
              </p>
              <div className="mt-6">
                <input
                  type="password"
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Masukkan kode akses dari grup kelas..."
                  className={`${inputCls} text-center font-mono tracking-wider`}
                />
              </div>
              {codeError && (
                <p className="mt-3 text-xs text-red-600 dark:text-red-400 flex items-center justify-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{codeError}</span>
                </p>
              )}
              <button
                type="submit"
                disabled={verifyingCode}
                className="mt-5 w-full py-3 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 disabled:opacity-60 text-white transition-colors shadow-sm inline-flex items-center justify-center gap-2"
              >
                {verifyingCode && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Verifikasi &amp; Buka Form</span>
              </button>
            </motion.form>
          ) : null}

          {/* TAB 1: PROFIL ANGGOTA */}
          {unlocked && tab === "member" && (
              <form
                onSubmit={handleSubmitMember}
                className="glass-card rounded-3xl p-6 sm:p-8 space-y-5"
              >
                {/* Mode Toggle: Lengkapi Profil (Anti-Duplikat) vs Anggota Baru */}
                {existingMembers.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMemberMode("update");
                          resetMemberDraft();
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                          memberMode === "update"
                            ? "bg-upi-600 text-white"
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        Lengkapi / Update Profil Saya (Anti-Duplikat)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMemberMode("new");
                          resetMemberDraft();
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                          memberMode === "new"
                            ? "bg-tech-600 text-white"
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        Nama Belum Ada? Daftar Baru
                      </button>
                    </div>

                    {memberMode === "update" && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        <div>
                          <label className={labelCls}>1. Pilih Kelas *</label>
                          <select
                            value={rombel}
                            onChange={(e) => {
                              setRombel(e.target.value as Rombel);
                              resetMemberDraft();
                            }}
                            className={inputCls}
                          >
                            <option value="A">Kelas A</option>
                            <option value="B">Kelas B</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>2. Pilih Namamu di Daftar *</label>
                          <select
                            required
                            value={selectedTargetId}
                            onChange={(e) => handleSelectExistingMember(e.target.value)}
                            className={inputCls}
                          >
                            <option value="">-- Pilih nama mahasiswa Kelas {rombel} --</option>
                            {membersInSelectedClass.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.full_name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>
                      Nama Lengkap (+ Gelar Opsional) *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Alfan Hidayatulloh, S.Kom."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Nama Panggilan *</label>
                    <input
                      type="text"
                      required
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Contoh: Alfan"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {memberMode === "new" && (
                    <div>
                      <label className={labelCls}>Kelas *</label>
                      <select
                        value={rombel}
                        onChange={(e) => setRombel(e.target.value as Rombel)}
                        className={inputCls}
                      >
                        <option value="A">Kelas A</option>
                        <option value="B">Kelas B</option>
                      </select>
                    </div>
                  )}
                  <div className={memberMode === "update" ? "sm:col-span-2" : ""}>
                    <label className={labelCls}>Sekolah Mitra PPL (Opsional)</label>
                    <select
                      value={pplSchoolId}
                      onChange={(e) => setPplSchoolId(e.target.value)}
                      className={inputCls}
                    >
                      <option value="">Belum ditetapkan / Menyusul</option>
                      {schools.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.level})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>
                    Foto Profil (Opsional • Otomatis dikompres agar upload cepat)
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    {(memberPhotoPreview || (memberMode === "update" && existingPhotoUrl)) && (
                      <div className="relative w-16 h-16 shrink-0">
                        <img
                          src={memberPhotoPreview || existingPhotoUrl || ""}
                          alt="Preview foto profil"
                          className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                        />
                        {memberPhoto && (
                          <button
                            type="button"
                            onClick={() => setMemberPhoto(null)}
                            aria-label="Hapus foto terpilih"
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                    <label className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/70 transition-colors">
                      <Upload className="w-4 h-4 text-upi-500 shrink-0" />
                      <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {memberPhoto
                          ? memberPhoto.name
                          : memberMode === "update" && existingPhotoUrl
                          ? "Ganti foto profil (.jpg / .png / .webp / .heic)"
                          : "Pilih file foto (.jpg / .png / .webp / .heic)"}
                      </span>
                      <input
                        type="file"
                        accept="image/*,.heic,.heif"
                        onChange={(e) => setMemberPhoto(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Bidang Keahlian / Fokus Mengajar</label>
                  <div className="flex flex-wrap gap-2">
                    {SPECIALTY_SUGGESTIONS.map((sp) => {
                      const active = selectedSpecs.includes(sp);
                      return (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => toggleSpec(sp)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                            active
                              ? "bg-tech-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                          }`}
                        >
                          {sp}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={openCollab}
                    onChange={(e) => setOpenCollab(e.target.checked)}
                    className="w-4 h-4 rounded accent-upi-600"
                  />
                  <span>Tampilkan badge &ldquo;Terbuka untuk Kolaborasi / Mengajar&rdquo;</span>
                </label>

                <div>
                  <label className={labelCls}>Motto / Quotes Singkat</label>
                  <input
                    type="text"
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder="Satu kalimat semangat mengajar / prinsip hidup..."
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Bio Singkat</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Ceritakan singkat latar belakang dan minat mengajar Informatika..."
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Link CV (Google Drive / PDF)</label>
                    <input
                      type="url"
                      value={cvUrl}
                      onChange={(e) => setCvUrl(e.target.value)}
                      placeholder="https://..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Link Portofolio / Web Pribadi</label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>LinkedIn</label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>GitHub</label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Instagram</label>
                    <input
                      type="url"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className={inputCls}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 disabled:opacity-60 text-white transition-colors inline-flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {submitting && memberPhoto
                      ? "Mengompresi foto & mengirim..."
                      : submitting
                      ? "Mengirim profil..."
                      : "Kirim Profil untuk Moderasi"}
                  </span>
                </button>
              </form>
            )}

            {/* TAB 2: KARYA / PERANGKAT AJAR */}
            {unlocked && tab === "work" && (
              <form
                onSubmit={handleSubmitWork}
                className="glass-card rounded-3xl p-6 sm:p-8 space-y-5"
              >
                <div>
                  <label className={labelCls}>Judul Karya / Perangkat Ajar *</label>
                  <input
                    type="text"
                    required
                    value={workTitle}
                    onChange={(e) => setWorkTitle(e.target.value)}
                    placeholder="Contoh: Modul Ajar Berpikir Komputasional Fase E"
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Kategori *</label>
                    <select
                      value={workCategory}
                      onChange={(e) =>
                        setWorkCategory(e.target.value as WorkCategory)
                      }
                      className={inputCls}
                    >
                      <option value="Modul Ajar">Modul Ajar</option>
                      <option value="Media Pembelajaran">Media Pembelajaran</option>
                      <option value="Proyek Kepemimpinan">Proyek Kepemimpinan</option>
                      <option value="Aplikasi & Web">Aplikasi &amp; Web</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Kelas *</label>
                    <select
                      value={workRombel}
                      onChange={(e) =>
                        setWorkRombel(e.target.value as "A" | "B" | "Kolaborasi")
                      }
                      className={inputCls}
                    >
                      <option value="A">Kelas A</option>
                      <option value="B">Kelas B</option>
                      <option value="Kolaborasi">Kolaborasi Kelas A &amp; B</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Nama Penyusun / Kelompok *</label>
                  <input
                    type="text"
                    required
                    value={workAuthor}
                    onChange={(e) => setWorkAuthor(e.target.value)}
                    placeholder="Contoh: Kelompok 2 Kelas A"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Deskripsi Singkat *</label>
                  <textarea
                    rows={3}
                    required
                    value={workDesc}
                    onChange={(e) => setWorkDesc(e.target.value)}
                    placeholder="Jelaskan tujuan, sasaran jenjang, dan manfaat karya ini..."
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Tautan Karya (Google Drive / Canva / GitHub / Demo) *</label>
                  <input
                    type="url"
                    required
                    value={workUrl}
                    onChange={(e) => setWorkUrl(e.target.value)}
                    placeholder="https://..."
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Tags (pisahkan dengan koma)</label>
                    <input
                      type="text"
                      value={workTags}
                      onChange={(e) => setWorkTags(e.target.value)}
                      placeholder="Kurikulum Merdeka, Fase E, Python"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Thumbnail (Opsional • Auto-kompres)</label>
                    <div className="flex items-center gap-2.5">
                      {workThumbPreview && (
                        <div className="relative w-11 h-11 shrink-0">
                          <img
                            src={workThumbPreview}
                            alt="Preview thumbnail"
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <button
                            type="button"
                            onClick={() => setWorkThumb(null)}
                            aria-label="Hapus thumbnail"
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center shadow"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      )}
                      <label className="flex-1 min-w-0 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
                        <Upload className="w-4 h-4 text-tech-500 shrink-0" />
                        <span className="truncate">
                          {workThumb ? workThumb.name : "Pilih gambar..."}
                        </span>
                        <input
                          type="file"
                          accept="image/*,.heic,.heif"
                          onChange={(e) => setWorkThumb(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 disabled:opacity-60 text-white transition-colors inline-flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {submitting && workThumb
                      ? "Mengompresi gambar & mengirim..."
                      : submitting
                      ? "Mengirim karya..."
                      : "Kirim Karya untuk Moderasi"}
                  </span>
                </button>
              </form>
            )}

            {/* TAB 3: KESAN & PESAN */}
            {tab === "guestbook" && (
              <form
                onSubmit={handleSubmitGuestbook}
                className="glass-card rounded-3xl p-6 sm:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Honeypot anti-spam (tidak terlihat oleh pengguna asli) */}
                  <div aria-hidden="true" className="hidden">
                    <label htmlFor="gb-website">Website</label>
                    <input
                      id="gb-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={gbWebsite}
                      onChange={(e) => setGbWebsite(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Nama Pengirim *</label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={gbName}
                      onChange={(e) => setGbName(e.target.value)}
                      placeholder="Nama lengkap atau panggilan"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Peran *</label>
                    <select
                      value={gbRole}
                      onChange={(e) => setGbRole(e.target.value as GuestbookRole)}
                      className={inputCls}
                    >
                      <option value="Mahasiswa PPG">Mahasiswa PPG</option>
                      <option value="Dosen UPI">Dosen UPI</option>
                      <option value="Guru Pamong">Guru Pamong</option>
                      <option value="Tamu">Tamu / Rekan</option>
                    </select>
                  </div>
                </div>

                {gbRole === "Mahasiswa PPG" && (
                  <div>
                    <label className={labelCls}>Kelas</label>
                    <select
                      value={gbRombel}
                      onChange={(e) => setGbRombel(e.target.value)}
                      className={inputCls}
                    >
                      <option value="Kelas A">Kelas A</option>
                      <option value="Kelas B">Kelas B</option>
                    </select>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Kesan, Pesan, atau Doa *
                    </label>
                    <span className="text-[11px] font-mono text-slate-400">
                      {gbMessage.length}/800
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    minLength={5}
                    maxLength={800}
                    value={gbMessage}
                    onChange={(e) => setGbMessage(e.target.value)}
                    placeholder="Tulis ucapan semangat, kesan kebersamaan, atau doa terbaik untuk angkatan..."
                    className={inputCls}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 disabled:opacity-60 text-white transition-colors inline-flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Kirim Kesan &amp; Pesan</span>
                </button>
              </form>
            )}
          </div>
      </section>
    </div>
  );
}
