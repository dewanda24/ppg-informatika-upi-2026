# SYNTAX '26 — Website Angkatan PPG Prajabatan Informatika UPI (Gel. 2 • 2026/2027)

Website resmi angkatan **PPG Prajabatan Jurusan Informatika Gelombang 2 Tahun 2026/2027 — Universitas Pendidikan Indonesia (Rombel A & Rombel B)**.

Dibangun dengan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Leaflet (OpenStreetMap)**, dan **Supabase**.

---

## Fitur Utama
- **Hero Foto Kelas Full-Bleed + Motion Graphic** (efek parallax, kinetic typography, status fase aktif, countdown agenda berikutnya, dan animated counters).
- **Info Akademik (`/academic`)**: Jadwal kuliah Semester 1 untuk **Rombel A & Rombel B**, ringkasan tahapan akademik, papan pengumuman, dan tautan penting (termasuk kunci Kode Akses Angkatan untuk link internal seperti Drive/Zoom).
- **Direktori Anggota (`/members`)**: Filter Rombel A/B, pencarian nama & bidang keahlian mengajar (*RPL, TKJ, DKV, AI/Data, dll.*), badge *Siap Kolaborasi*, modal detail profil, dan link CV/Portofolio.
- **Apresiasi Dosen & Guru Pamong (`/mentors`)**: Tab Dosen UPI & Guru Pamong (dengan tampilan *Upcoming* ramah di awal semester).
- **Peta Sebaran PPL (`/ppl-map`)**: Peta interaktif gratis OpenStreetMap (Leaflet) berpusat di Kampus UPI Bumi Siliwangi + pin sekolah mitra dan daftar mahasiswa.
- **Etalase Karya & Proyek Kepemimpinan (`/works`)**, **Perjalanan PPG (`/journey`)**, **Galeri Momen (`/gallery`)**, dan **Kesan & Pesan (`/guestbook`)**.
- **Form Input Mandiri (`/submit`)**: Dilindungi **Kode Akses Angkatan** agar teman-teman Rombel A & B bisa mengirim profil/karya/pesan sendiri tanpa akun, masuk antrean moderasi Admin.
- **Admin Panel (`/admin`)**: Login via Supabase Auth, moderasi 1-klik (*Approve / Tolak*), CRUD seluruh data, dan **Pengaturan Situs** (ganti nama angkatan, slogan, upload foto hero kelas, countdown, dan kode akses tanpa edit kode).

---

## Menjalankan Secara Lokal (Mode Preview)
Tanpa setup Supabase sekalipun, website langsung bisa dijalankan dengan data contoh (*preview mode*):

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

---

## Setup Supabase (Untuk Data Permanen & Login Admin)

1. Buat project gratis di [supabase.com](https://supabase.com).
2. Buka **SQL Editor → New Query**, salin seluruh isi file `supabase/schema.sql`, lalu klik **Run**.
   - Script ini otomatis membuat 10 tabel, kebijakan keamanan **RLS**, bucket storage `uploads`, dan *seed data* awal Semester 1.
3. Buat akun Admin:
   - Buka **Authentication → Users → Add user → Create new user**.
   - Masukkan email dan password admin Anda (centang *Auto Confirm User*).
4. Salin `.env.example` menjadi `.env.local` dan isi kredensial dari **Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

5. Restart `npm run dev`, lalu login di `http://localhost:3000/admin/login`.
   - Default kode akses untuk form `/submit` dan tautan internal adalah `PPG-UPI-G2` (bisa diubah kapan saja di **Admin → Pengaturan & Hero**).

---

## Deploy Gratis ke Vercel
1. Push repository ini ke GitHub.
2. Import repository di [vercel.com](https://vercel.com).
3. Masukkan 3 Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` dengan domain Vercel Anda).
4. Klik **Deploy** — selesai!
