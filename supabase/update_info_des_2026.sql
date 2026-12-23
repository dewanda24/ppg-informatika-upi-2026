-- ============================================================================
-- UPDATE INFORMASI BARU SEMESTER 1 — DESEMBER 2026
-- Project: SYNTAX '26 (PPG Calon Guru Informatika & PPLG Gel. 2 UPI)
-- Jalankan di Supabase SQL Editor untuk project: hphoehgpkuiworopnuhk
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. SEKOLAH MITRA PPL (12 Sekolah di Kota Bandung)
-- ----------------------------------------------------------------------------
INSERT INTO public.ppl_schools (name, level, address, latitude, longitude)
SELECT v.name, v.level, v.address, v.latitude, v.longitude
FROM (
  VALUES
    ('SMA N 15 Bandung', 'SMA', 'Jl. Sarimanis I No. 1, Sarijadi, Kec. Sukasari, Kota Bandung', -6.872700, 107.586900),
    ('SMP N 12 Bandung', 'SMP', 'Jl. Dr. Setiabudhi No. 195, Gegerkalong, Kec. Sukasari, Kota Bandung', -6.865986, 107.593617),
    ('SMA N 2 Bandung',  'SMA', 'Jl. Cihampelas No. 173, Cipaganti, Kec. Coblong, Kota Bandung', -6.889100, 107.603200),
    ('SMP N 2 Bandung',  'SMP', 'Jl. Sumatera No. 42, Merdeka, Kec. Sumur Bandung, Kota Bandung', -6.913620, 107.613460),
    ('SMA N 8 Bandung',  'SMA', 'Jl. Solontongan No. 3, Turangga, Kec. Lengkong, Kota Bandung', -6.938300, 107.625800),
    ('SMP N 34 Bandung', 'SMP', 'Jl. Waas No. 22, Batununggal, Kec. Bandung Kidul, Kota Bandung', -6.952720, 107.627450),
    ('SMP N 30 Bandung', 'SMP', 'Jl. Sekejati No. 23, Sukapura, Kec. Kiaracondong, Kota Bandung', -6.935870, 107.654830),
    ('SMA N 24 Bandung', 'SMA', 'Jl. A.H. Nasution No. 27, Pasir Endah, Kec. Ujungberung, Kota Bandung', -6.908300, 107.688700),
    ('SMA N 12 Bandung', 'SMA', 'Jl. Sekejati IV No. 36, Sukapura, Kec. Kiaracondong, Kota Bandung', -6.941325, 107.646236),
    ('SMP N 31 Bandung', 'SMP', 'Jl. Binong Jati No. 139, Binong, Kec. Batununggal, Kota Bandung', -6.938330, 107.640280),
    ('SMA N 1 Bandung',  'SMA', 'Jl. Ir. H. Juanda No. 93, Lebak Siliwangi, Kec. Coblong, Kota Bandung', -6.895333, 107.612584),
    ('SMP N 15 Bandung', 'SMP', 'Jl. Dr. Setiabudhi No. 89, Gegerkalong, Kec. Sukasari, Kota Bandung', -6.874450, 107.595643)
) AS v(name, level, address, latitude, longitude)
WHERE NOT EXISTS (
  SELECT 1 FROM public.ppl_schools s WHERE LOWER(s.name) = LOWER(v.name)
);

-- ----------------------------------------------------------------------------
-- 2. HUBUNGKAN 49 MAHASISWA KE SEKOLAH PENEMPATAN PPL SEMESTER 1
-- ----------------------------------------------------------------------------
WITH mapping(full_name, school_name) AS (
  VALUES
    -- SMA N 15 Bandung (DPL: Dr. Eki Nugraha, M.Kom)
    ('Alfan Hidayatulloh', 'SMA N 15 Bandung'),
    ('Dede Wulan Rahayu', 'SMA N 15 Bandung'),
    ('Destia Meilani', 'SMA N 15 Bandung'),
    ('Dewanda', 'SMA N 15 Bandung'),
    -- SMP N 12 Bandung (DPL: Dr. Eki Nugraha, M.Kom)
    ('Fajar Nugraha', 'SMP N 12 Bandung'),
    ('Fathiya Zulfannisa', 'SMP N 12 Bandung'),
    ('Felia Novitasari', 'SMP N 12 Bandung'),
    ('Fiqal Hanif Al Daris', 'SMP N 12 Bandung'),
    -- SMA N 2 Bandung (DPL: Dr. Enjang Ali Nurdin, M.Kom)
    ('Ghifary Daffa Pradana', 'SMA N 2 Bandung'),
    ('Gumelar Sagara Triguna', 'SMA N 2 Bandung'),
    ('Hayatun Nisa', 'SMA N 2 Bandung'),
    ('Ikbal Resgi', 'SMA N 2 Bandung'),
    -- SMP N 2 Bandung (DPL: Dr. Jajang Kusnendar, MT)
    ('Iqbal Firmansyah', 'SMP N 2 Bandung'),
    ('Kamelia Khoirunnisa', 'SMP N 2 Bandung'),
    ('Khotiful Umam Marsa Abdul Majid', 'SMP N 2 Bandung'),
    ('Luthfan Senatama', 'SMP N 2 Bandung'),
    ('Muhammad Fauzan Arif', 'SMP N 2 Bandung'),
    -- SMA N 8 Bandung (DPL: Drs. Eka Fitrajaya, MT)
    ('Muhammad Fikri Ardhian', 'SMA N 8 Bandung'),
    ('Muhammad Miftahul Usuludin', 'SMA N 8 Bandung'),
    ('Mushfani Ainul Urwah', 'SMA N 8 Bandung'),
    ('Novi Nur Fauziah', 'SMA N 8 Bandung'),
    -- SMP N 34 Bandung (DPL: Drs. Eka Fitrajaya, MT)
    ('Putri Maulidah Al Khusna', 'SMP N 34 Bandung'),
    ('Sima Kristina', 'SMP N 34 Bandung'),
    ('Slamet Muhtar Yahya', 'SMP N 34 Bandung'),
    ('Tiara Susmadhita', 'SMP N 34 Bandung'),
    -- SMP N 30 Bandung (DPL: Dr. Enjang Ali Nurdin, M.Kom)
    ('Abdul Ghani Al-Fauzan', 'SMP N 30 Bandung'),
    ('Adam Abdullatif', 'SMP N 30 Bandung'),
    ('Azriel Nurrahman Yahya', 'SMP N 30 Bandung'),
    ('Della Agustin', 'SMP N 30 Bandung'),
    -- SMA N 24 Bandung (DPL: Dr. Jajang Kusnendar, MT)
    ('Dewi Syifa Awaliyah', 'SMA N 24 Bandung'),
    ('Tia Ramadani', 'SMA N 24 Bandung'),
    ('Gracia Napare Sihombing', 'SMA N 24 Bandung'),
    ('Hario Sejati', 'SMA N 24 Bandung'),
    -- SMA N 12 Bandung (DPL: Dr. Harsa Wara Prabawa, M.Pd)
    ('Ilma Aulia', 'SMA N 12 Bandung'),
    ('Liyana Majdah Rahma', 'SMA N 12 Bandung'),
    ('Milani Tanya Qurin', 'SMA N 12 Bandung'),
    ('Muhamad Rizal Purnama', 'SMA N 12 Bandung'),
    -- SMP N 31 Bandung (DPL: Dr. Harsa Wara Prabawa, M.Pd)
    ('Muhammad Iqbal Fathur Rohman', 'SMP N 31 Bandung'),
    ('Muhammad Khalid Perwira', 'SMP N 31 Bandung'),
    ('Pandu Raisa Mahendra', 'SMP N 31 Bandung'),
    ('Rasyida Syifa Nuraini', 'SMP N 31 Bandung'),
    -- SMA N 1 Bandung (DPL: Dr. Wahyudin, MT)
    ('Riski Sadewa', 'SMA N 1 Bandung'),
    ('Sani Nurhalipah', 'SMA N 1 Bandung'),
    ('Sinta Adelia', 'SMA N 1 Bandung'),
    ('Sulthan Saalim Rabbani Atmadja', 'SMA N 1 Bandung'),
    -- SMP N 15 Bandung (DPL: Dr. Wahyudin, MT)
    ('Gina Laxmi Yolanda', 'SMP N 15 Bandung'),
    ('Ummi Seibah A.S', 'SMP N 15 Bandung'),
    ('Usamah Dhiya''ul Haqi', 'SMP N 15 Bandung'),
    ('Wina Widiana Fauziah', 'SMP N 15 Bandung')
)
UPDATE public.members m
SET ppl_school_id = s.id
FROM mapping mp
JOIN public.ppl_schools s ON LOWER(s.name) = LOWER(mp.school_name)
WHERE LOWER(m.full_name) = LOWER(mp.full_name);

-- ----------------------------------------------------------------------------
-- 3. TAMBAHKAN DPL YANG BELUM ADA DI MENTORS
-- ----------------------------------------------------------------------------
INSERT INTO public.mentors (full_name, role, institution, note, sort_order)
SELECT
  'Dr. Enjang Ali Nurdin, M.Kom',
  'Dosen UPI',
  'Pendidikan Ilmu Komputer — UPI',
  'Dosen Pembimbing Lapangan (DPL) PPL Semester 1 untuk SMA N 2 Bandung dan SMP N 30 Bandung.',
  7
WHERE NOT EXISTS (
  SELECT 1 FROM public.mentors WHERE full_name ILIKE '%Enjang Ali Nurdin%'
);

-- ----------------------------------------------------------------------------
-- 4. PENGUMUMAN BARU (INFO KULIAH, REKAP TUGAS LMS, KALENDER SEMESTER 1)
-- ----------------------------------------------------------------------------
INSERT INTO public.academic_announcements (
  title, content, category, url, is_internal, is_pinned, published_at, sort_order
)
SELECT v.title, v.content, v.category, v.url, v.is_internal, v.is_pinned, v.published_at::timestamptz, v.sort_order
FROM (
  VALUES
    (
      'Info Perkuliahan Kelas A: Pola Pikir Bertumbuh (16–31 Des 2026)',
      E'Hasil koordinasi Kelas A dengan Dr. Jajang Kusnendar, MT untuk mata kuliah Pola Pikir Bertumbuh (Growth Mindset):\n• Rabu, 16 Desember 2026: Perkuliahan dilaksanakan 2x pertemuan pukul 07.00 – 10.20 WIB (ada jeda istirahat/break).\n• Rabu, 23 Desember 2026: Perkuliahan tetap masuk seperti biasa.\n• 31 Desember 2026: Libur / tidak masuk (sudah digantikan pada pertemuan 16 Desember).',
      'Pengumuman',
      NULL,
      FALSE,
      TRUE,
      '2026-12-15T09:59:00+07:00',
      1
    ),
    (
      'Rekap Jumlah Tugas & LK di LMS Semester 1 (Sebelum UTS & UAS)',
      E'Ringkasan beban tugas/LK di LMS tiap mata kuliah:\n• [PPDP] Pemahaman tentang Peserta Didik & Pembelajaran: 6 Tugas sebelum UTS (Topik 1: 3, Topik 2: 3) & 6 Tugas sebelum UAS (Topik 3: 3, Topik 4: 3)\n• [FPPN] Filosofi Pendidikan & Pendidikan Nilai: 6 Tugas sebelum UTS (Topik 1: 2, Topik 2: 4) & 6 Tugas sebelum UAS (Topik 3: 3, Topik 4: 3)\n• [PMA] Pembelajaran Mendalam & Asesmen (Dasar): 4 Tugas sebelum UTS (Topik 1: 2, Topik 2: 2) & 4 Tugas sebelum UAS (Topik 3: 2, Topik 4: 2)\n• [PPB] Pola Pikir Bertumbuh (Growth Mindset): 7 LK sebelum UTS (LK 1.1–1.3 & 2.1–2.4) & 6 LK sebelum UAS (LK 3.1–3.3 & 4.1–4.3)\n• [PPK] Perancangan dan Pengembangan Kurikulum: 9 Tugas sebelum UTS (Topik 1–3: masing-masing 3) & 6 Tugas sebelum UAS (Topik 4: 3, Topik 5: 3)\n\nMK Asinkron LMS (tanpa UTS/UAS):\n• [LKM] Literasi Kesehatan Mental: 3 LK (LK 1.1, 1.2, 1.3) + Tes Akhir\n• [PPKPT] Pencegahan & Penanganan Kekerasan di PT: 9 Latihan Soal (Modul 1–9)',
      'Pengumuman',
      'https://guru.kemendikdasmen.go.id/',
      FALSE,
      TRUE,
      '2026-12-15T09:59:00+07:00',
      2
    ),
    (
      'Kalender Perkuliahan Semester 1 (Desember 2026 – April 2027)',
      E'Jadwal kegiatan akademik Semester 1 (G2/INFPPLG) Pekan 1–16:\n• Perkuliahan di Kampus: Pekan 1–3 (14–31 Des 2026), Pekan 7 (25–29 Jan 2027), Pekan 11 (1–4 Mar 2027), Pekan 15 (5–9 Apr 2027)\n• PPL 1 di Sekolah: Pekan 4–6 (4–22 Jan 2027), Pekan 9–10 (15–26 Feb 2027), Pekan 12–14 (15 Mar – 2 Apr 2027)\n• Pekan Ujian Tengah Semester (UTS): Pekan 8 (8–12 Februari 2027)\n• Pekan Ujian Akhir Semester (UAS): Pekan 16 (12–16 April 2027)\n• Masa Input Nilai Semester 1: 19–30 April 2027\n• Libur Nasional: 24–25 Des 2026, 1 & 5 Jan 2027, 5 Feb 2027, 5, 8–12, 25–26 Mar 2027.',
      'Pengumuman',
      NULL,
      FALSE,
      FALSE,
      '2026-12-15T10:00:00+07:00',
      3
    )
) AS v(title, content, category, url, is_internal, is_pinned, published_at, sort_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.academic_announcements a WHERE a.title = v.title
);

-- ----------------------------------------------------------------------------
-- 5. PERBARUI TIMELINE SEMESTER 1 & PPL 1 SESUAI KALENDER AKADEMIK
-- ----------------------------------------------------------------------------
UPDATE public.timeline_events
SET
  event_date = 'Jan – Apr 2027',
  description = 'Observasi kelas, asistensi mengajar, dan praktik terbimbing bersama Guru Pamong & DPL di 12 sekolah mitra Bandung (dimulai 4 Januari 2027 pada Pekan 4–6, berlanjut Pekan 9–10 dan Pekan 12–14).'
WHERE title = 'Praktik Pengalaman Lapangan (PPL) 1';

UPDATE public.timeline_events
SET
  description = 'Perkuliahan resmi dimulai 14 Desember 2026 (Pekan 1–16). Mencakup perkuliahan di kampus, UTS (8–12 Feb 2027), dan UAS (12–16 Apr 2027) untuk 5 mata kuliah inti serta 2 MK asinkron LMS.'
WHERE title = 'Perkuliahan Semester 1';

COMMIT;
