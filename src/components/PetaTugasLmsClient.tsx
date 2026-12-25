"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpenCheck,
  Bug,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  FolderArchive,
  FolderDown,
  Github,
  HelpCircle,
  KeyRound,
  Layers,
  Laptop,
  Lock,
  MessageSquareHeart,
  Network,
  Pin,
  Puzzle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ToggleRight,
} from "lucide-react";
import { FadeIn, StaggerContainer, StaggerItem } from "./MotionPrimitives";
import { PETA_TUGAS_LMS_DOWNLOAD } from "@/lib/downloads";

const DOWNLOAD_URL = PETA_TUGAS_LMS_DOWNLOAD.url;
const FILE_NAME = PETA_TUGAS_LMS_DOWNLOAD.fileName;
const FILE_SIZE = PETA_TUGAS_LMS_DOWNLOAD.sizeLabel;
const VERSION = PETA_TUGAS_LMS_DOWNLOAD.version;
const VERSION_LABEL = PETA_TUGAS_LMS_DOWNLOAD.versionLabel;
const REPO_URL = PETA_TUGAS_LMS_DOWNLOAD.repoUrl;
const ISSUES_URL = PETA_TUGAS_LMS_DOWNLOAD.issuesUrl;

type GuideTab = "pasang" | "pakai";

const FEATURES = [
  {
    icon: ClipboardList,
    title: "Tracking Semua Tugas & Tenggat",
    desc: "Pantau LK, Studi Kasus, Diskusi, Refleksi, Kuis, hingga Aksi Nyata dalam satu daftar terstruktur. Lengkap dengan export CSV & kalender .ics.",
    accent: "bg-upi-50 text-upi-600 dark:bg-upi-950/70 dark:text-upi-300",
    tag: "Export CSV & .ics",
  },
  {
    icon: Network,
    title: "Peta Keterkaitan Materi ↔ Tugas",
    desc: "Otomatis menghubungkan PDF, Studi Kasus, Template LK, serta alur MERDEKA dan penomoran 1.A, 1.B, dst. agar sumber jawaban langsung ketemu.",
    accent: "bg-tech-50 text-tech-600 dark:bg-tech-950/70 dark:text-tech-300",
    tag: "Relasi Otomatis",
  },
  {
    icon: FolderDown,
    title: "Download & Indeks Massal PDF/LK",
    desc: "Unduh rapi ke folder Downloads/Peta-LMS/.../Topik-X/ selama sesi login Chrome aktif, termasuk PDF yang disematkan di dalam halaman modul.",
    accent: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300",
    tag: "Otomatis per Topik",
  },
  {
    icon: Sparkles,
    title: "Panduan Pengerjaan & Draf AI",
    desc: "Opsional — memakai Gemini API Key gratis milik masing-masing di menu Pengaturan. Tombol “Sisipkan ke Editor LMS” tidak pernah auto-submit.",
    accent: "bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-300",
    tag: "Opsional • No Auto-Submit",
  },
];

const INSTALL_STEPS = [
  {
    num: "01",
    icon: FolderArchive,
    title: "Download & Extract ke Folder Tetap",
    desc: (
      <>
        Unduh lalu ekstrak file{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[12px]">
          {FILE_NAME}
        </code>{" "}
        ke folder tetap yang tidak akan dipindah atau dihapus (misalnya{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[12px]">
          Documents/Peta-Tugas-LMS/
        </code>
        ).
      </>
    ),
  },
  {
    num: "02",
    icon: ToggleRight,
    title: "Aktifkan Developer Mode",
    desc: (
      <>
        Buka{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[12px]">
          chrome://extensions/
        </code>{" "}
        di Google Chrome atau Microsoft Edge desktop, lalu aktifkan sakelar{" "}
        <strong>Developer mode</strong> di pojok kanan atas.
      </>
    ),
    copyText: "chrome://extensions/",
  },
  {
    num: "03",
    icon: Puzzle,
    title: "Klik “Load unpacked”",
    desc: (
      <>
        Pilih folder hasil ekstrak tadi. Pastikan di dalam folder yang dipilih
        terdapat file{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[12px]">
          manifest.json
        </code>
        .
      </>
    ),
  },
  {
    num: "04",
    icon: Pin,
    title: "Pin Ikon di Toolbar Browser",
    desc: (
      <>
        Klik ikon puzzle di kanan atas browser, lalu sematkan (pin) ikon{" "}
        <strong>Peta Tugas LMS</strong> agar mudah dibuka kapan saja saat
        mengerjakan tugas di LMS.
      </>
    ),
  },
];

const USAGE_STEPS = [
  {
    step: 1,
    icon: RefreshCw,
    title: "Sync Data Pertama Kali",
    desc: (
      <>
        Login terlebih dahulu ke{" "}
        <a
          href="https://lms.guru.kemendikdasmen.go.id"
          target="_blank"
          rel="noreferrer"
          className="font-mono text-[12px] font-semibold text-upi-600 dark:text-upi-400 hover:underline inline-flex items-center gap-0.5"
        >
          lms.guru.kemendikdasmen.go.id
          <ExternalLink className="w-3 h-3" />
        </a>{" "}
        di tab Chrome, lalu klik ikon <strong>“Peta Tugas LMS”</strong> →{" "}
        <strong>“Buka Dashboard”</strong> → <strong>“Sync dari Tab LMS”</strong>{" "}
        (atau klik tombol mengambang <strong>“Peta LMS”</strong> di pojok kanan
        bawah halaman LMS).
      </>
    ),
  },
  {
    step: 2,
    icon: FolderDown,
    title: "Download & Indeks Materi/LK",
    desc: (
      <>
        Masuk ke tab <strong>“Gudang PDF &amp; Materi”</strong>, pilih filter
        (Semua / Hanya PDF / Hanya LK &amp; DOCX / per Topik), lalu klik{" "}
        <strong>“Download Semua ke Folder”</strong> agar file tersimpan rapi di{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[12px]">
          Downloads/Peta-LMS/.../Topik-X/
        </code>
        . Klik <strong>“Indeks Semua PDF (AI)”</strong> jika ingin isi PDF bisa
        dicari &amp; dibaca oleh AI. <em>(Jika ada file Google Drive terkunci izin,
        buka manual lewat daftar link yang muncul.)</em>
      </>
    ),
  },
  {
    step: 3,
    icon: Network,
    title: "Lihat Peta Keterkaitan Materi ↔ Tugas",
    desc: (
      <>
        Buka tab <strong>“Peta Materi ↔ Tugas”</strong>, filter per Topik, lalu
        klik kotak tugas/materi mana saja untuk menyorot sumber yang dibutuhkan
        (mis. PDF 1 → LK 1, Studi Kasus 1 → LK Studi Kasus 1). Anda bisa
        menambah/menonaktifkan relasi lewat <strong>“Hubungkan Manual”</strong>{" "}
        atau mempertajamnya dengan <strong>“Cek Relasi AI”</strong>.
      </>
    ),
  },
  {
    step: 4,
    icon: BookOpenCheck,
    title: "Kerjakan Tugas di Mode Fokus",
    desc: (
      <>
        Buka tab <strong>“Daftar Tugas”</strong> → klik{" "}
        <strong>“Panduan &amp; Kerjakan”</strong>. Panel kiri menampilkan
        instruksi, teks materi/PDF terkait, dan catatan konteks kelas Anda. Panel
        kanan menyediakan <strong>“Panduan &amp; Checklist”</strong> (termasuk{" "}
        <strong>“Panduan AI”</strong>) serta <strong>“Draf Jawaban”</strong>{" "}
        (bisa <strong>“Buat Draf AI”</strong>, export{" "}
        <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          .md
        </code>{" "}
        / Word{" "}
        <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          .doc
        </code>
        , atau klik <strong>“Sisipkan ke Editor LMS”</strong> setelah membuka
        editor tugas/reply di tab LMS). Selalu periksa &amp; lengkapi pengalaman
        pribadi Anda, lalu klik <strong>Submit</strong> sendiri di LMS.
      </>
    ),
  },
  {
    step: 5,
    icon: KeyRound,
    title: "Aktifkan Mode AI (Opsional)",
    desc: (
      <>
        Buka tab <strong>“Pengaturan &amp; AI”</strong>, masukkan Gemini API Key
        gratis dari{" "}
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noreferrer"
          className="font-mono text-[12px] font-semibold text-upi-600 dark:text-upi-400 hover:underline inline-flex items-center gap-0.5"
        >
          aistudio.google.com/apikey
          <ExternalLink className="w-3 h-3" />
        </a>
        , pilih model (
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[12px]">
          gemini-2.5-flash
        </code>{" "}
        disarankan), atur gaya bahasa &amp; konteks mengajar Anda, klik{" "}
        <strong>“Tes Koneksi Gemini”</strong>, lalu{" "}
        <strong>“Simpan Pengaturan”</strong>. Anda juga bisa mengganti nama
        folder download &amp; mengaktifkan opsi auto-indeks PDF setelah sync di
        sini.
      </>
    ),
  },
  {
    step: 6,
    icon: CheckCircle2,
    title: "Tracking, Kalender & Backup Rutin",
    desc: (
      <>
        Gunakan filter status/jenis/topik di <strong>“Daftar Tugas”</strong>,
        export daftar tugas ke CSV atau deadline ke file{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[12px]">
          .ics
        </code>{" "}
        (untuk impor ke Google Calendar). Klik <strong>“Tarik Data Ulang”</strong>{" "}
        setiap ada modul/tugas baru yang terbuka di LMS, dan simpan backup{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[12px]">
          .json
        </code>{" "}
        sesekali dari menu <strong>“Pengaturan &amp; AI”</strong>.
      </>
    ),
  },
];

const SECURITY_POINTS = [
  {
    icon: Lock,
    text: (
      <>
        Tidak pernah meminta atau menyimpan password akun{" "}
        <code className="px-1.5 py-0.5 rounded bg-amber-100/80 dark:bg-amber-900/40 font-mono text-[12px]">
          belajar.id
        </code>
        .
      </>
    ),
  },
  {
    icon: ShieldCheck,
    text: (
      <>
        Seluruh data tersimpan 100% lokal di browser masing-masing (
        <code className="px-1.5 py-0.5 rounded bg-amber-100/80 dark:bg-amber-900/40 font-mono text-[12px]">
          IndexedDB
        </code>{" "}
        &amp;{" "}
        <code className="px-1.5 py-0.5 rounded bg-amber-100/80 dark:bg-amber-900/40 font-mono text-[12px]">
          chrome.storage.local
        </code>
        ).
      </>
    ),
  },
  {
    icon: BookOpenCheck,
    text: (
      <>
        Ini alat bantu belajar &amp; tracking (<strong>tidak auto-submit</strong>);
        semua draf wajib diperiksa dan disesuaikan dengan pengalaman kelas
        masing-masing, serta deadline asli di LMS tetap menjadi acuan utama.
      </>
    ),
  },
  {
    icon: Laptop,
    text: (
      <>
        Hanya untuk browser desktop (Google Chrome / Microsoft Edge di laptop
        atau PC), belum tersedia untuk HP.
      </>
    ),
  },
];

const CHANGELOG_ITEMS = [
  {
    icon: FolderDown,
    text: (
      <>
        Perbaiki unduhan &amp; indeks PDF dari CDN resmi Ruang GTK (
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px] break-all">
          storage.googleapis.com/guru-lms-gtk-content-cdn-production
        </code>
        ,{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px] break-all">
          canvas-belajar-attachment-production
        </code>
        , dan{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          cdndata.appgtk.id
        </code>
        ) serta CORS fetch.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    text: (
      <>
        Perbaiki decode{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          &amp;amp;
        </code>{" "}
        pada URL lampiran, stripping parameter embedded/wrap file Canvas, dan
        deteksi tautan <em>signed URL</em> kedaluwarsa.
      </>
    ),
  },
  {
    icon: Network,
    text: (
      <>
        Desain ulang <strong>Peta Materi ↔ Tugas</strong> (mode{" "}
        <strong>Alur Rapi</strong> &amp; <strong>Graf Panah</strong> dengan{" "}
        <em>hover focus</em>, filter jenis relasi, dan pencarian cepat).
      </>
    ),
  },
  {
    icon: Layers,
    text: (
      <>
        Dukungan deteksi topik/tahap pola desimal (
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          1.1, 2.1, 3.1
        </code>
        ), pairing otomatis jadi <strong>Sumber Wajib</strong>, &amp; badge jujur
        untuk tugas mandiri tanpa file LK.
      </>
    ),
  },
  {
    icon: RefreshCw,
    text: (
      <>
        Perbaikan hotfix <strong>Sync dashboard</strong> &amp; banner sync 1 baris
        yang lebih ringkas.
      </>
    ),
  },
];

const UPDATE_STEPS = [
  {
    step: 1,
    text: (
      <>
        Download &amp; ekstrak{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px] break-all">
          {FILE_NAME}
        </code>
        , timpa isi folder ekstensi lama.
      </>
    ),
  },
  {
    step: 2,
    text: (
      <>
        Buka{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          chrome://extensions/
        </code>{" "}
        → klik <strong>Reload (↻)</strong> pada “Peta Tugas LMS” dan setujui
        jika muncul permintaan izin <strong>domain CDN baru</strong> (maupun
        izin baru{" "}
        <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          alarms
        </code>{" "}
        /{" "}
        <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          notifications
        </code>
        ).
      </>
    ),
  },
  {
    step: 3,
    text: (
      <>
        Refresh tab Dashboard → klik <strong>“Sync dari Tab LMS”</strong>, lalu
        klik <strong>“Petakan Ulang”</strong> jika membuka kursus pola{" "}
        <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
          1.1 / 1.2
        </code>{" "}
        seperti PPL Terbimbing (catatan, draf, &amp; PDF lokal tetap aman).
      </>
    ),
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah perlu install Node.js atau coding?",
    a: "Tidak perlu. Cukup download file .zip, ekstrak ke folder tetap, lalu muat lewat tombol “Load unpacked” di chrome://extensions/.",
  },
  {
    q: "Apakah wajib pakai API Key Gemini?",
    a: "Tidak wajib. Fitur tracking tugas, download massal materi/LK, export CSV/.ics, dan peta relasi dasar tetap berjalan penuh tanpa AI.",
  },
  {
    q: "Kenapa muncul pesan sesi habis saat download/indeks?",
    a: "Karena cookie login LMS sudah kedaluwarsa — cukup login ulang di lms.guru.kemendikdasmen.go.id pada tab Chrome, lalu coba jalankan ulang prosesnya.",
  },
  {
    q: "Kenapa folder hasil ekstrak tidak boleh dihapus?",
    a: "Karena Chrome memuat ekstensi langsung dari folder tersebut. Jika folder dihapus atau dipindah, ekstensi akan nonaktif sampai dimuat ulang.",
  },
  {
    q: "Bagaimana cara update versi baru nanti?",
    a: `Download ${FILE_NAME}, ekstrak lalu timpa isi folder ekstensi lama, kemudian klik Reload (↻) pada “Peta Tugas LMS” di chrome://extensions/ dan setujui jika muncul permintaan izin domain CDN baru (maupun alarms / notifications). Setelah itu refresh tab Dashboard, klik “Sync dari Tab LMS”, lalu klik “Petakan Ulang” jika membuka kursus pola 1.1 / 1.2 seperti PPL Terbimbing — seluruh catatan, draf, dan PDF lokal tetap aman.`,
  },
];

function CopyChip({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors on unsupported contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold bg-slate-100 hover:bg-upi-50 text-slate-700 hover:text-upi-700 dark:bg-slate-800 dark:hover:bg-upi-950/60 dark:text-slate-200 dark:hover:text-upi-300 border border-slate-200/80 dark:border-slate-700 transition-colors"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="text-emerald-700 dark:text-emerald-400">
            Tersalin: {value}
          </span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" />
          <span>Salin {value}</span>
        </>
      )}
    </button>
  );
}

export function PetaTugasLmsClient() {
  const [activeTab, setActiveTab] = useState<GuideTab>("pasang");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const jumpToGuide = (tab: GuideTab) => {
    setActiveTab(tab);
    const el = document.getElementById("panduan-ekstensi");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div>
      {/* ================================================================
          1. HERO HEADER (Selaras dengan PageHeader repo ini)
      ================================================================ */}
      <section className="relative overflow-hidden border-b border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-950 pt-28 pb-14">
        <div className="absolute inset-0 bg-tech-grid opacity-80 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-upi-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-tech-500/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold bg-upi-50 text-upi-700 border border-upi-200/90 dark:bg-upi-950/60 dark:text-upi-300 dark:border-upi-800/60 mb-4"
              >
                <Puzzle className="w-3.5 h-3.5 shrink-0" />
                <span>{VERSION_LABEL} · Gratis · Chrome/Edge Desktop</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.06 }}
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]"
              >
                Peta Tugas LMS{" "}
                <span className="text-upi-600 dark:text-upi-400">
                  — Ruang GTK Study Copilot
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12 }}
                className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed"
              >
                Membantu mahasiswa PPG memetakan tugas di LMS Ruang GTK (Canvas)
                dalam satu dashboard — bukan cuma tracking deadline, tapi juga
                menunjukkan materi, PDF, atau studi kasus mana yang dipakai untuk
                menjawab LK tertentu.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.18 }}
                className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              >
                <a
                  href={DOWNLOAD_URL}
                  download={FILE_NAME}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold bg-upi-600 hover:bg-upi-700 text-white shadow-lg shadow-upi-600/20 transition-all hover:-translate-y-0.5"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download Ekstensi ({FILE_SIZE})</span>
                </a>

                <button
                  type="button"
                  onClick={() => jumpToGuide("pasang")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-slate-100 hover:bg-slate-200/80 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  <Puzzle className="w-4 h-4 shrink-0" />
                  <span>Cara Pasang</span>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToGuide("pakai")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-slate-100 hover:bg-slate-200/80 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  <BookOpenCheck className="w-4 h-4 shrink-0" />
                  <span>Cara Pakai</span>
                </button>
              </motion.div>
            </div>

            {/* Right Spec Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-4"
            >
              <div className="bento-card p-5 space-y-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-upi-600 to-tech-600 text-white flex items-center justify-center shadow-sm shrink-0">
                    <Puzzle className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                      Info Rilis
                    </p>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      Ekstensi Browser (Manifest V3)
                    </p>
                  </div>
                </div>

                <dl className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Versi</dt>
                    <dd className="font-mono font-bold text-slate-900 dark:text-white">
                      {VERSION_LABEL}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Ukuran File</dt>
                    <dd className="font-mono font-bold text-slate-900 dark:text-white">
                      {FILE_SIZE} (.zip)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Platform</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">
                      Chrome / Edge Desktop
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Biaya</dt>
                    <dd className="inline-flex items-center px-2 py-0.5 rounded-full font-mono font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                      100% Gratis
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Penyimpanan</dt>
                    <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                      Lokal di Browser
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500 dark:text-slate-400">Repositori</dt>
                    <dd>
                      <a
                        href={REPO_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono font-semibold text-upi-600 dark:text-upi-400 hover:underline"
                      >
                        <Github className="w-3.5 h-3.5 shrink-0" />
                        <span>GitHub</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </dd>
                  </div>
                </dl>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">
                    File: {FILE_NAME}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* ================================================================
            2. 4 FITUR UTAMA (Bento Card Grid)
        ================================================================ */}
        <section>
          <FadeIn>
            <div className="mb-7">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                Fitur Utama
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Satu Dashboard untuk Semua Urusan Tugas LMS
              </h2>
            </div>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <StaggerItem key={feat.title}>
                  <div className="bento-card p-6 h-full flex flex-col justify-between hover:border-upi-300 dark:hover:border-upi-700">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center ${feat.accent}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {feat.tag}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {feat.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </section>

        {/* ================================================================
            2.5 CATATAN RILIS v1.2.4 & CARA UPDATE PENGGUNA LAMA
        ================================================================ */}
        <section id="rilis-terbaru" className="scroll-mt-24">
          <FadeIn>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 bento-card p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                        Catatan Rilis
                      </span>
                      <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                        Apa yang baru di v{VERSION}
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60">
                      <Sparkles className="w-3 h-3" />
                      {VERSION_LABEL}
                    </span>
                  </div>

                  <ul className="space-y-3">
                    {CHANGELOG_ITEMS.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                        >
                          <span className="w-7 h-7 rounded-lg bg-upi-50 text-upi-600 dark:bg-upi-950/70 dark:text-upi-300 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span>{item.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-mono">
                    Manifest update: /extension-version.json
                  </span>
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-upi-600 dark:text-upi-400 hover:underline"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>dewanda24/Peta-Tugas-LMS</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between border-upi-200/80 dark:border-upi-800/60">
                <div>
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-tech-50 text-tech-600 dark:bg-tech-950/70 dark:text-tech-300 flex items-center justify-center shrink-0">
                      <RefreshCw className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-tech-600 dark:text-tech-400">
                        Pengguna Lama
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                        Cara Update untuk Pengguna Lama
                      </h3>
                    </div>
                  </div>

                  <ol className="mt-4 space-y-3.5">
                    {UPDATE_STEPS.map((item) => (
                      <li
                        key={item.step}
                        className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                      >
                        <span className="w-6 h-6 rounded-lg bg-upi-600 text-white font-mono text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          {item.step}
                        </span>
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ol>

                  <CopyChip value="chrome://extensions/" />
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800/80 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Seluruh catatan, draf jawaban, pengaturan, dan riwayat PDF
                    lokal tetap aman saat menimpa folder ekstensi.
                  </span>
                </div>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* ================================================================
            3. TABBED PANDUAN: CARA PASANG (4 Langkah) & CARA PAKAI (6 Langkah)
        ================================================================ */}
        <section id="panduan-ekstensi" className="scroll-mt-24">
          <FadeIn>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-tech-600 dark:text-tech-400">
                  Panduan Lengkap
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Instalasi &amp; Penggunaan
                </h2>
              </div>

              {/* Pill Tab Switcher (Matches AcademicClient pattern) */}
              <div className="inline-flex p-1.5 rounded-2xl bg-slate-200/75 dark:bg-slate-800/80 self-start">
                {(
                  [
                    { id: "pasang", label: "Cara Pasang (4)", icon: Puzzle },
                    { id: "pakai", label: "Cara Pakai (6)", icon: BookOpenCheck },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                        active
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="peta-lms-guide-tab"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-upi-600 shadow-sm"
                        />
                      )}
                      <Icon className="w-4 h-4 relative z-10" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </FadeIn>

          <AnimatePresence mode="wait">
            {activeTab === "pasang" ? (
              <motion.div
                key="tab-pasang"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {INSTALL_STEPS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.num}
                        className="glass-card rounded-2xl p-6 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-upi-50 text-upi-600 dark:bg-upi-950/70 dark:text-upi-300 flex items-center justify-center">
                              <Icon className="w-5 h-5" />
                            </div>
                            <span className="font-mono text-sm font-extrabold text-slate-300 dark:text-slate-600">
                              {item.num}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            {item.desc}
                          </p>
                          {item.copyText && <CopyChip value={item.copyText} />}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-tech-50/70 dark:bg-tech-950/30 border border-tech-200/80 dark:border-tech-800/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    <strong>Sudah terpasang?</strong> Lanjutkan ke panduan 6
                    langkah agar langsung terhubung dengan LMS Ruang GTK.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("pakai")}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-tech-600 hover:bg-tech-700 text-white transition-colors self-start sm:self-center"
                  >
                    <span>Lihat Cara Pakai</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="tab-pakai"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="bento-card p-6 sm:p-8"
              >
                <ol className="relative space-y-7 before:content-[''] before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-slate-800">
                  {USAGE_STEPS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.step} className="relative pl-14">
                        <span className="absolute left-0 top-0 w-10 h-10 rounded-xl bg-upi-600 text-white font-mono text-sm font-extrabold flex items-center justify-center shadow-sm ring-4 ring-white dark:ring-slate-900">
                          {item.step}
                        </span>
                        <div className="pt-0.5">
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4 text-upi-600 dark:text-upi-400 shrink-0" />
                            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                              {item.title}
                            </h3>
                          </div>
                          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ================================================================
            4. CATATAN KEAMANAN, PRIVASI & ETIKA (Callout Box)
        ================================================================ */}
        <FadeIn>
          <section className="rounded-3xl border border-amber-300/90 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/25 p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Wajib Dibaca
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-amber-950 dark:text-amber-100">
                  Catatan Keamanan, Privasi &amp; Etika
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SECURITY_POINTS.map((point, idx) => {
                const Icon = point.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-amber-200/80 dark:border-amber-900/50"
                  >
                    <Icon className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-950/90 dark:text-amber-100/90 leading-relaxed">
                      {point.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </FadeIn>

        {/* ================================================================
            5. FAQ ACCORDION
        ================================================================ */}
        <section>
          <FadeIn>
            <div className="mb-6">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-upi-600 dark:text-upi-400">
                Tanya Jawab
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
                <HelpCircle className="w-6 h-6 text-upi-600 dark:text-upi-400 shrink-0" />
                <span>Pertanyaan yang Sering Diajukan (FAQ)</span>
              </h2>
            </div>
          </FadeIn>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="glass-card rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180 text-upi-600 dark:text-upi-400" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-slate-200/70 dark:border-slate-800/70"
                      >
                        <p className="px-5 py-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            6. LAPOR BUG / SARAN + CTA DOWNLOAD PENUTUP
        ================================================================ */}
        <FadeIn>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-slate-900 via-upi-950 to-slate-950 text-white p-6 sm:p-8 flex flex-col justify-between gap-5 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-upi-500/20 blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-white/10 border border-white/15 text-amber-200">
                  <Layers className="w-3 h-3" />
                  {VERSION_LABEL} · {FILE_SIZE}
                </span>
                <h3 className="mt-3 text-xl sm:text-2xl font-extrabold">
                  Siap rapikan tugas LMS semester ini?
                </h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Unduh paket ekstensi resmi untuk angkatan dan pasang dalam
                  kurang dari 2 menit di Chrome atau Edge desktop.
                </p>
              </div>
              <div className="relative z-10 flex flex-wrap gap-3">
                <a
                  href={DOWNLOAD_URL}
                  download={FILE_NAME}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-white text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .zip ({FILE_SIZE})</span>
                </a>
                <Link
                  href="/academic"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
                >
                  <span>Kembali ke Info Akademik</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between gap-4 border-dashed border-slate-300 dark:border-slate-700">
              <div>
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-upi-600 dark:text-upi-400 flex items-center justify-center mb-3">
                  <Bug className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Lapor Bug / Saran
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Menemukan kendala, link PDF yang tidak terbaca, atau punya ide
                  fitur baru? Laporkan lewat GitHub Issues, grup WhatsApp
                  angkatan, atau tinggalkan catatan di halaman Kesan &amp; Pesan.
                </p>
                <p className="mt-2.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Tip: Sertakan screenshot pesan error &amp; nama browser saat
                  melapor agar cepat ditindaklanjuti.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={ISSUES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-upi-600 hover:bg-upi-700 text-white transition-colors"
                >
                  <Bug className="w-3.5 h-3.5" />
                  <span>Lapor Bug (GitHub Issues)</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-upi-50 text-slate-800 hover:text-upi-700 dark:bg-slate-800 dark:hover:bg-upi-950/60 dark:text-slate-100 dark:hover:text-upi-300 transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Repo GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <Link
                  href="/guestbook"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-upi-50 text-slate-800 hover:text-upi-700 dark:bg-slate-800 dark:hover:bg-upi-950/60 dark:text-slate-100 dark:hover:text-upi-300 transition-colors"
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                  <span>Kesan &amp; Pesan</span>
                </Link>
              </div>
            </div>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
