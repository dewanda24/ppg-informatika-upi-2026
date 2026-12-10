# Panduan Kontribusi & Kolaborasi — SYNTAX '26 (PPG Informatika UPI)

Halo teman-teman **Kelas A & Kelas B PPG Prajabatan Informatika UPI**!
Terima kasih sudah tertarik ikut mengembangkan website angkatan kita bersama. Dokumen ini berisi panduan singkat agar kolaborasi kita di GitHub tetap rapi, aman, dan menyenangkan.

---

## 1. Persiapan Lingkungan Lokal

Kamu **tidak memerlukan** kredensial database Supabase produksi untuk mulai ngoding UI, animasi, atau fitur baru! Jika file `.env.local` tidak ada, aplikasi otomatis berjalan menggunakan **Mode Preview Lokal** (`src/lib/mock-data.ts`).

```bash
# 1. Fork repository ini ke akun GitHub kamu, lalu clone hasil fork-nya:
git clone https://github.com/<username-kamu>/ppg-informatika-upi-2026.git
cd ppg-informatika-upi-2026

# 2. Tambahkan remote upstream (repo utama) agar mudah sinkronisasi:
git remote add upstream https://github.com/dewanda24/ppg-informatika-upi-2026.git

# 3. Install dependensi & jalankan server lokal:
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

---

## 2. Alur Kerja Branch & Pull Request

Hindari langsung melakukan commit ke branch `main`. Gunakan branch khusus untuk setiap perubahan:

1. **Sinkronkan `main` terbaru**:
   ```bash
   git checkout main
   git pull upstream main
   ```
2. **Buat branch baru** sesuai jenis pekerjaan:
   - Fitur baru: `feat/nama-fitur` *(contoh: `feat/filter-galeri-masonry`)*
   - Perbaikan bug: `fix/nama-bug` *(contoh: `fix/typo-navbar-mobile`)*
   - Gaya/UI: `style/nama-perubahan` *(contoh: `style/kartu-profil-hover`)*
   - Dokumentasi: `docs/nama-dokumen`
   ```bash
   git checkout -b feat/nama-fitur
   ```
3. **Kerjakan perubahan & uji lokal** (cek tampilan desktop **dan** mobile/HP!).
4. **Pastikan bebas error sebelum commit**:
   ```bash
   npx tsc --noEmit
   npm run build
   ```
5. **Commit dengan pesan jelas** (mengikuti *Conventional Commits*):
   ```bash
   git add .
   git commit -m "feat: tambahkan animasi transisi di halaman galeri"
   git push -u origin feat/nama-fitur
   ```
6. Buka GitHub dan klik **Compare & pull request**, lalu isi template PR yang sudah tersedia. GitHub Actions CI akan otomatis mengecek build PR kamu!

---

## 3. Aturan Privasi & Keamanan (WAJIB DIPATUHI)

Demi menjaga keamanan data teman-teman dan kampus UPI:
- **DILARANG keras** meng-commit file `.env.local`, API key rahasia, atau password apa pun.
- **DILARANG keras** memasukkan **NIM, Nomor HP/WhatsApp, alamat rumah pribadi, atau tautan Google Drive/Zoom internal** ke dalam kode (`src/`), `mock-data.ts`, atau `schema.sql`.
- **DILARANG** mengunggah file mentah dokumen kampus (Excel jadwal lintas jurusan, PDF master sekolah LPTK, atau screenshot data pribadi) ke repository.
- Seluruh istilah di tampilan UI menggunakan **"Kelas A & Kelas B"** (bukan "Rombel"), dengan tema bawaan **Light Mode**.

---

## 4. Ide Kontribusi Ringan (*Good First Contributions*)

Bingung mulai dari mana? Ini beberapa ide kontribusi seru untuk latihan bersama:
- Menambahkan micro-interaction / animasi Framer Motion baru yang tetap ringan di HP (`prefers-reduced-motion`).
- Meningkatkan aksesibilitas (kontras warna, `aria-label`, navigasi keyboard).
- Menambahkan halaman/widget baru yang bermanfaat untuk Semester 1 & 2 (misal *Starter Pack Kurikulum Merdeka Informatika*, kalkulator bobot tugas, atau dokumentasi proyek).
- Memperbaiki typo, tata letak layar kecil, atau performa gambar.

---

Punya ide fitur atau menemukan bug? Langsung buka tab **Issues** di GitHub menggunakan template yang tersedia!
