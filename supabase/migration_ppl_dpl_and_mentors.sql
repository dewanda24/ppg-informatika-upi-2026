-- ============================================================================
-- MIGRATION: DPL DI PPL_SCHOOLS, CATATAN DPL DI MENTORS, DAN FASE AKTIF
-- ============================================================================

BEGIN;

-- 1. Tambah kolom dpl_name di ppl_schools
ALTER TABLE public.ppl_schools
  ADD COLUMN IF NOT EXISTS dpl_name TEXT NOT NULL DEFAULT '';

-- Isi DPL resmi untuk 12 sekolah mitra Semester 1
UPDATE public.ppl_schools SET dpl_name = 'Dr. Eki Nugraha, M.Kom' WHERE LOWER(name) IN ('sma n 15 bandung', 'smp n 12 bandung');
UPDATE public.ppl_schools SET dpl_name = 'Dr. Enjang Ali Nurdin, M.Kom' WHERE LOWER(name) IN ('sma n 2 bandung', 'smp n 30 bandung');
UPDATE public.ppl_schools SET dpl_name = 'Dr. Jajang Kusnendar, MT' WHERE LOWER(name) IN ('smp n 2 bandung', 'sma n 24 bandung');
UPDATE public.ppl_schools SET dpl_name = 'Drs. Eka Fitrajaya, MT' WHERE LOWER(name) IN ('sma n 8 bandung', 'smp n 34 bandung');
UPDATE public.ppl_schools SET dpl_name = 'Dr. Harsa Wara Prabawa, M.Pd' WHERE LOWER(name) IN ('sma n 12 bandung', 'smp n 31 bandung');
UPDATE public.ppl_schools SET dpl_name = 'Dr. Wahyudin, MT' WHERE LOWER(name) IN ('sma n 1 bandung', 'smp n 15 bandung');

-- 2. Lengkapi catatan DPL PPL Semester 1 di tabel mentors (tanpa menghapus catatan lama)
UPDATE public.mentors
SET note = CASE
  WHEN note ILIKE '%DPL%' THEN note
  WHEN COALESCE(TRIM(note), '') = '' THEN 'Dosen Pembimbing Lapangan (DPL) PPL Semester 1 untuk SMA N 15 Bandung dan SMP N 12 Bandung.'
  ELSE TRIM(note) || ' • DPL PPL 1: SMA N 15 & SMP N 12 Bandung.'
END
WHERE full_name ILIKE '%Eki Nugraha%';

UPDATE public.mentors
SET note = CASE
  WHEN note ILIKE '%DPL%' THEN note
  WHEN COALESCE(TRIM(note), '') = '' THEN 'Dosen Pembimbing Lapangan (DPL) PPL Semester 1 untuk SMP N 2 Bandung dan SMA N 24 Bandung.'
  ELSE TRIM(note) || ' • DPL PPL 1: SMP N 2 & SMA N 24 Bandung.'
END
WHERE full_name ILIKE '%Jajang Kusnendar%';

UPDATE public.mentors
SET note = CASE
  WHEN note ILIKE '%DPL%' THEN note
  WHEN COALESCE(TRIM(note), '') = '' THEN 'Dosen Pembimbing Lapangan (DPL) PPL Semester 1 untuk SMA N 8 Bandung dan SMP N 34 Bandung.'
  ELSE TRIM(note) || ' • DPL PPL 1: SMA N 8 & SMP N 34 Bandung.'
END
WHERE full_name ILIKE '%Eka Fitrajaya%';

UPDATE public.mentors
SET note = CASE
  WHEN note ILIKE '%DPL%' THEN note
  WHEN COALESCE(TRIM(note), '') = '' THEN 'Dosen Pembimbing Lapangan (DPL) PPL Semester 1 untuk SMA N 12 Bandung dan SMP N 31 Bandung.'
  ELSE TRIM(note) || ' • DPL PPL 1: SMA N 12 & SMP N 31 Bandung.'
END
WHERE full_name ILIKE '%Harsa Wara Prabawa%';

UPDATE public.mentors
SET note = CASE
  WHEN note ILIKE '%DPL%' THEN note
  WHEN COALESCE(TRIM(note), '') = '' THEN 'Dosen Pembimbing Lapangan (DPL) PPL Semester 1 untuk SMA N 1 Bandung dan SMP N 15 Bandung.'
  ELSE TRIM(note) || ' • DPL PPL 1: SMA N 1 & SMP N 15 Bandung.'
END
WHERE full_name ILIKE '%Wahyudin%';

-- 3. Perbarui label fase aktif di site_settings
UPDATE public.site_settings
SET current_phase = 'Semester 1 • Perkuliahan Aktif (2026/2027)'
WHERE id = 1 AND current_phase ILIKE '%Mulai 14 Des%';

COMMIT;
