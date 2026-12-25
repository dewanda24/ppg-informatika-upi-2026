<div align="center">

# SYNTAX '26 — PPG Calon Guru Informatika dan PPLG UPI

**Website Resmi Angkatan PPG Calon Guru Informatika dan PPLG**
**Gelombang 2 Tahun 2026/2027 • Sekolah Pascasarjana Universitas Pendidikan Indonesia**
*(Kelas A & Kelas B — Bumi Siliwangi, Bandung)*

*"Coding the Future, Educating with Heart — dari Bumi Siliwangi."*

<br />

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-OpenStreetMap-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-C81E3A?style=for-the-badge)

</div>

---

## Tentang Proyek

**SYNTAX '26** (*Synergy of Tech & Educators*) adalah platform web **Hybrid** untuk angkatan PPG Calon Guru Informatika dan PPLG Gelombang 2 (2026/2027) Universitas Pendidikan Indonesia. Website ini menggabungkan tiga peran sekaligus:

1. **Hub Akademik Harian** — Jadwal kuliah Semester 1 untuk **Kelas A & Kelas B**, widget *Jadwal Hari Ini* otomatis di Beranda, papan pengumuman, dan akses cepat portal LMS & arsip internal.
2. **Digital Yearbook & Dokumentasi** — Direktori mahasiswa Kelas A & B, apresiasi Dosen UPI, Fasilitator & Guru Pamong, peta interaktif sebaran PPL, linimasa perjalanan 2 semester, galeri liputan multi-foto, dan dinding kesan pesan.
3. **Etalase Portofolio Calon Guru** — Katalog Modul Ajar Kurikulum Merdeka, Media Pembelajaran, Aplikasi Edukasi, serta sorotan **Proyek Kepemimpinan**.

---

## Fitur Utama

| Modul | Deskripsi |
| :--- | :--- |
| **Beranda (`/`)** | Hero foto kelas *full-bleed* dengan efek parallax & motion graphic, *Running Marquee*, logo afiliasi resmi, Bento Grid **Widget Jadwal Hari Ini** (sinkron kalender libur/PPL), *Animated Counters*, banner **Peta Tugas LMS**, dan suasana musiman (Natal & Tahun Baru otomatis). |
| **Info Akademik (`/academic`)** | Tab jadwal kuliah **Kelas A & B** + ekspor `.ics` (otomatis melewati libur/PPL/UTS/UAS), kalender Semester 1, 3 mata kuliah pendukung LMS, papan pengumuman 3-level (Normal / Banner / Pop-Up Event), direktori tautan berkelompok, serta **Drive internal terproteksi server-side RLS + RPC** (mendukung kode akses terpisah). |
| **Direktori Anggota (`/members`)** | Filter **Kelas A / Kelas B**, pencarian nama & keahlian (*RPL, TKJ, AI/Data, UI/UX, PPLG, dll.*), badge *Siap Kolaborasi*, modal detail profil, dan tautan CV/Portofolio/GitHub/LinkedIn. |
| **Dosen, Fasilitator & GP (`/mentors`)** | Halaman apresiasi terpisah untuk **Dosen UPI**, **Fasilitator**, dan **Guru Pamong** (*Upcoming state* ramah sebelum masa PPL dimulai). |
| **Peta Sebaran PPL (`/ppl-map`)** | Peta interaktif gratis berbasis **Leaflet + OpenStreetMap** berpusat di Kampus UPI Bumi Siliwangi dengan filter **SMK/SMA/SMP**, filter DPL, pencarian, dan rute Google Maps. |
| **Peta Tugas LMS (`/peta-tugas-lms`)** | Halaman rilis & panduan ekstensi browser Chrome/Edge untuk memetakan tugas, relasi materi ↔ LK, dan unduh massal PDF/LK dari LMS Ruang GTK secara lokal. |
| **Karya & Proyek (`/works`)** | Sorotan **Proyek Kepemimpinan** (dengan alur visual 4 tahap di awal semester) dan katalog perangkat ajar/aplikasi edukasi. |
| **Perjalanan, Galeri & Kesan Pesan** | Timeline 2 semester berbasis scroll (`/journey`), album galeri/liputan multi-foto + filter kelas + lightbox (`/gallery`), dan dinding ucapan (`/guestbook`). |
| **Form Mandiri Anti-Duplikat (`/submit`)** | Teman Kelas A & B dapat melengkapi/update profil atau mengirim karya dengan **auto-konversi `.HEIC` (iPhone) / JPG → WebP** dan kode akses server. Tab **Kesan & Pesan** terbuka untuk Dosen UPI, Guru Pamong, dan tamu (tetap melalui moderasi Admin). |
| **Admin Dashboard (`/admin`)** | Login aman via Supabase Auth + RBAC (`superadmin` & `class_admin`), log aktivitas/audit, moderasi 1-klik (**Setujui & Gabungkan** anti-duplikat), pengumuman 3-level dengan penjadwalan & upload poster, edit inline, upload foto hero, dan pengaturan situs. |

---

## Struktur Proyek

```text
ppg-informatika-upi-2026/
├── .github/
│   ├── ISSUE_TEMPLATE/        # Template lapor bug & usulan fitur
│   ├── workflows/ci.yml       # GitHub Actions (TypeScript check + Next.js build)
│   └── PULL_REQUEST_TEMPLATE.md
├── public/
│   ├── images/                # Aset ilustrasi fallback (SVG)
│   └── logos/                 # 5 logo resmi (Kemendikdasmen, Diktisaintek, UPI SPs, PPG, #PBUS)
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── academic/          # Jadwal kuliah & tautan akademik
│   │   ├── admin/             # Panel admin & autentikasi (/admin/login)
│   │   ├── gallery/           # Galeri momen + lightbox
│   │   ├── guestbook/         # Kesan & pesan angkatan
│   │   ├── journey/           # Timeline perjalanan 2 semester
│   │   ├── members/           # Direktori anggota Kelas A & B
│   │   ├── mentors/           # Dosen UPI, Fasilitator & Guru Pamong
│   │   ├── ppl-map/           # Peta sebaran sekolah mitra PPL
│   │   ├── submit/            # Form input mandiri anti-duplikat
│   │   └── works/             # Etalase karya & Proyek Kepemimpinan
│   ├── components/            # Komponen UI, Motion Graphic & Leaflet Map
│   ├── lib/
│   │   ├── supabase/          # Helper client & server (@supabase/ssr)
│   │   ├── data.ts            # Layer query data + fallback preview lokal
│   │   ├── image-compress.ts  # Auto-konversi .HEIC & kompresi WebP di browser
│   │   └── mock-data.ts       # Data contoh untuk mode preview lokal
│   └── types/database.ts      # Definisi tipe TypeScript seluruh entitas DB
├── supabase/
│   └── schema.sql             # Skema PostgreSQL, Index, RLS & Storage bucket
├── CONTRIBUTING.md            # Panduan kolaborasi untuk teman Kelas A & B
└── .env.example               # Template environment variables
```

---

## Menjalankan Secara Lokal (Quick Start)

### Prasyarat
- **Node.js** `v20+` (disarankan `v22` atau `v24`)
- **npm** `v10+`

### 1. Clone & Instal Dependensi
```bash
git clone https://github.com/dewanda24/ppg-informatika-upi-2026.git
cd ppg-informatika-upi-2026
npm install
```

### 2. Jalankan Mode Preview Lokal (Tanpa Perlu Kredensial Supabase!)
Proyek ini dilengkapi **Mode Preview Lokal** otomatis. Kontributor dapat langsung menjalankan dan mengembangkan UI/fitur tanpa memerlukan akses database produksi:

```bash
npm run dev
```

Buka `http://localhost:3000` di browser. *(Kode akses uji coba di mode preview lokal: `PPG-UPI-G2`).*

---

## Setup Supabase & Deploy ke Vercel

### Menghubungkan ke Supabase Sendiri
1. Buat project baru di [supabase.com](https://supabase.com) (region **Southeast Asia / Singapore**).
2. Buka **SQL Editor → New Query**, jalankan seluruh isi [supabase/schema.sql](supabase/schema.sql).
3. Buat akun Admin di **Authentication → Users** (centang *Auto Confirm User*), lalu tambahkan `user_id`-nya ke tabel `public.admin_users`.
4. Salin `.env.example` menjadi `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxxx
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
5. Jalankan ulang `npm run dev` dan login di `http://localhost:3000/admin/login`.

### Deploy Gratis ke Vercel
1. Import repository ini di [vercel.com/new](https://vercel.com/new).
2. Isi 3 Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`).
3. Klik **Deploy**.

---

## Ingin Ikut Berkontribusi?

Teman-teman **Kelas A & Kelas B PPG Informatika UPI** sangat dipersilakan untuk ikut mengembangkan fitur, memperbaiki bug, atau menyempurnakan animasi & UI!

Silakan baca panduan lengkap alur Fork, Branch, Pull Request, dan aturan privasi di **[CONTRIBUTING.md](CONTRIBUTING.md)**.

---

## Privasi & Keamanan Data

Repository ini menjaga privasi seluruh sivitas angkatan dengan ketat:
- **Tidak menyimpan** file `.env.local`, API secret key, NIM, Nomor HP/WhatsApp, maupun tautan Google Drive privat di dalam kode atau riwayat Git.
- Seluruh tautan internal dan kode akses dilindungi menggunakan **Supabase Row Level Security (RLS)** dan fungsi verifikasi sisi server (*RPC*).

---

<div align="center">

Dibuat dengan semangat kolaborasi oleh **PPG Calon Guru Informatika dan PPLG Gel. 2 (2026/2027) — UPI**
Lisensi [MIT](LICENSE)

</div>
