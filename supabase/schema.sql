-- ============================================================================
-- SCHEMA DATABASE SUPABASE — WEBSITE ANGKATAN PPG PRAJABATAN INFORMATIKA UPI
-- Gelombang 2 Tahun 2026/2027 (Rombel A & Rombel B) — SYNTAX '26
-- ============================================================================

-- 1. PENGATURAN SITUS (Bisa diubah kapan saja dari /admin)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name TEXT NOT NULL DEFAULT 'SYNTAX ''26',
  cohort_label TEXT NOT NULL DEFAULT 'PPG Prajabatan Informatika • Gel. 2 (2026/2027)',
  university TEXT NOT NULL DEFAULT 'Universitas Pendidikan Indonesia',
  tagline TEXT NOT NULL DEFAULT 'Coding the Future, Educating with Heart — dari Bumi Siliwangi.',
  hero_image_url TEXT DEFAULT '/images/hero-class.svg',
  current_phase TEXT NOT NULL DEFAULT 'Semester 1 • Kuliah Mulai 14 Des 2026',
  countdown_label TEXT NOT NULL DEFAULT 'Menuju Hari Pertama Perkuliahan (Senin, 14 Des 2026)',
  countdown_target_date TIMESTAMPTZ DEFAULT '2026-12-14T07:00:00+07:00',
  submission_code TEXT NOT NULL DEFAULT '',
  instagram_url TEXT,
  email TEXT,
  footer_note TEXT DEFAULT 'Portal Angkatan Mahasiswa — Inisiatif Mahasiswa PPG Calon Guru Informatika dan PPLG UPI',
  footer_copyright TEXT DEFAULT '2026–2027',
  footer_credit TEXT DEFAULT 'oleh Calon Guru Informatika dan PPLG Bumi Siliwangi',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SEKOLAH MITRA PPL
CREATE TABLE IF NOT EXISTS public.ppl_schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'SMK' CHECK (level IN ('SMP', 'SMA', 'SMK')),
  address TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. ANGGOTA ANGKATAN (ROMBEL A & B)
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  rombel TEXT NOT NULL DEFAULT 'A' CHECK (rombel IN ('A', 'B')),
  photo_url TEXT,
  ppl_school_id UUID REFERENCES public.ppl_schools(id) ON DELETE SET NULL,
  specialties TEXT[] NOT NULL DEFAULT '{}',
  open_to_collaborate BOOLEAN NOT NULL DEFAULT TRUE,
  quote TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  cv_url TEXT,
  portfolio_url TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  instagram_url TEXT,
  target_member_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. DOSEN UPI & GURU PAMONG
CREATE TABLE IF NOT EXISTS public.mentors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Dosen UPI' CHECK (role IN ('Dosen UPI', 'Fasilitator', 'Guru Pamong')),
  institution TEXT NOT NULL DEFAULT 'Universitas Pendidikan Indonesia',
  photo_url TEXT,
  note TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. ETALASE KARYA & PROYEK KEPEMIMPINAN
CREATE TABLE IF NOT EXISTS public.works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Modul Ajar' CHECK (category IN ('Proyek Kepemimpinan', 'Modul Ajar', 'Media Pembelajaran', 'Aplikasi & Web')),
  author_name TEXT NOT NULL,
  rombel TEXT NOT NULL DEFAULT 'A' CHECK (rombel IN ('A', 'B', 'Kolaborasi')),
  description TEXT NOT NULL DEFAULT '',
  thumbnail_url TEXT,
  external_url TEXT NOT NULL DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. TIMELINE PERJALANAN PPG (2 SEMESTER)
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  phase TEXT NOT NULL DEFAULT 'Semester 1',
  event_date TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('completed', 'ongoing', 'upcoming')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. JADWAL KULIAH AKADEMIK (ROMBEL A & B)
CREATE TABLE IF NOT EXISTS public.academic_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rombel TEXT NOT NULL DEFAULT 'A' CHECK (rombel IN ('A', 'B')),
  semester INTEGER NOT NULL DEFAULT 1 CHECK (semester IN (1, 2)),
  day_of_week TEXT NOT NULL CHECK (day_of_week IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  course_name TEXT NOT NULL,
  lecturer TEXT NOT NULL DEFAULT '',
  room TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. PENGUMUMAN & TAUTAN PENTING AKADEMIK
CREATE TABLE IF NOT EXISTS public.academic_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Pengumuman' CHECK (category IN ('Pengumuman', 'Tautan Penting')),
  url TEXT,
  is_internal BOOLEAN NOT NULL DEFAULT FALSE,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  link_group TEXT,                          -- kelompok Tautan Penting (NULL = tanpa kelompok)
  sort_order INTEGER NOT NULL DEFAULT 0     -- urutan tampil (kecil = lebih atas)
);

-- 9. GALERI MOMEN & LIPUTAN
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Perkuliahan' CHECK (category IN ('Orientasi', 'Perkuliahan', 'Kebersamaan', 'PPL', 'Proyek Kepemimpinan')),
  image_url TEXT NOT NULL,
  image_urls TEXT[] NOT NULL DEFAULT '{}',
  caption TEXT DEFAULT '',
  event_date TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. KESAN & PESAN (GUESTBOOK)
CREATE TABLE IF NOT EXISTS public.guestbook (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Mahasiswa PPG' CHECK (role IN ('Dosen UPI', 'Guru Pamong', 'Mahasiswa PPG', 'Tamu')),
  rombel TEXT DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES (Foreign Keys & Frequent Filters)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_members_ppl_school_id ON public.members (ppl_school_id);
CREATE INDEX IF NOT EXISTS idx_members_status_rombel ON public.members (status, rombel);
CREATE INDEX IF NOT EXISTS idx_works_status_category ON public.works (status, category);
CREATE INDEX IF NOT EXISTS idx_guestbook_status ON public.guestbook (status);
CREATE INDEX IF NOT EXISTS idx_academic_schedules_rombel ON public.academic_schedules (rombel, sort_order);
CREATE INDEX IF NOT EXISTS idx_timeline_events_sort ON public.timeline_events (sort_order);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — Tanpa deprecated auth.role(), dipisah per role
-- ============================================================================
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ppl_schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.works ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guestbook ENABLE ROW LEVEL SECURITY;

-- Tabel read-only publik, write khusus admin (authenticated)
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "Admin insert site_settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update site_settings" ON public.site_settings FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete site_settings" ON public.site_settings FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Public read ppl_schools" ON public.ppl_schools FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "Admin insert ppl_schools" ON public.ppl_schools FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update ppl_schools" ON public.ppl_schools FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete ppl_schools" ON public.ppl_schools FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Public read mentors" ON public.mentors FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "Admin insert mentors" ON public.mentors FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update mentors" ON public.mentors FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete mentors" ON public.mentors FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Public read timeline_events" ON public.timeline_events FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "Admin insert timeline_events" ON public.timeline_events FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update timeline_events" ON public.timeline_events FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete timeline_events" ON public.timeline_events FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Public read academic_schedules" ON public.academic_schedules FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "Admin insert academic_schedules" ON public.academic_schedules FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update academic_schedules" ON public.academic_schedules FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete academic_schedules" ON public.academic_schedules FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Public read academic_announcements" ON public.academic_announcements FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "Admin insert academic_announcements" ON public.academic_announcements FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update academic_announcements" ON public.academic_announcements FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete academic_announcements" ON public.academic_announcements FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Public read gallery_items" ON public.gallery_items FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "Admin insert gallery_items" ON public.gallery_items FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update gallery_items" ON public.gallery_items FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete gallery_items" ON public.gallery_items FOR DELETE TO authenticated USING (TRUE);

-- Tabel dengan moderasi (anon: read approved + insert pending; authenticated/admin: full CRUD)
CREATE POLICY "Anon read approved members" ON public.members FOR SELECT TO anon USING (status = 'approved');
CREATE POLICY "Admin read all members" ON public.members FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Anon insert pending members" ON public.members FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Admin insert members" ON public.members FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update members" ON public.members FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete members" ON public.members FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Anon read approved works" ON public.works FOR SELECT TO anon USING (status = 'approved');
CREATE POLICY "Admin read all works" ON public.works FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Anon insert pending works" ON public.works FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Admin insert works" ON public.works FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update works" ON public.works FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete works" ON public.works FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Anon read approved guestbook" ON public.guestbook FOR SELECT TO anon USING (status = 'approved');
CREATE POLICY "Admin read all guestbook" ON public.guestbook FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Anon insert pending guestbook" ON public.guestbook FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Admin insert guestbook" ON public.guestbook FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Admin update guestbook" ON public.guestbook FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Admin delete guestbook" ON public.guestbook FOR DELETE TO authenticated USING (TRUE);

-- ============================================================================
-- OTORISASI ADMIN & KODE AKSES PRIVAT (app_secrets)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own admin row"
  ON public.admin_users FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE TABLE IF NOT EXISTS public.app_secrets (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  submission_code TEXT NOT NULL DEFAULT 'PPG-UPI-G2',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.app_secrets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin read app_secrets" ON public.app_secrets FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));
CREATE POLICY "Admin insert app_secrets" ON public.app_secrets FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));
CREATE POLICY "Admin update app_secrets" ON public.app_secrets FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

CREATE OR REPLACE FUNCTION public.verify_submission_code(p_code TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_expected TEXT;
BEGIN
  SELECT submission_code INTO v_expected FROM public.app_secrets WHERE public.app_secrets.id = 1;
  RETURN p_code IS NOT NULL AND LOWER(TRIM(p_code)) = LOWER(TRIM(COALESCE(v_expected, '')));
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_submission_code(TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_internal_announcements(p_code TEXT)
RETURNS TABLE (
  id UUID,
  title TEXT,
  content TEXT,
  category TEXT,
  url TEXT,
  is_internal BOOLEAN,
  is_pinned BOOLEAN,
  published_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_expected TEXT;
BEGIN
  SELECT submission_code INTO v_expected FROM public.app_secrets WHERE public.app_secrets.id = 1;
  IF p_code IS NULL OR LOWER(TRIM(p_code)) <> LOWER(TRIM(COALESCE(v_expected, ''))) THEN
    RAISE EXCEPTION 'Kode akses angkatan tidak cocok';
  END IF;
  RETURN QUERY
  SELECT a.id, a.title, a.content, a.category, a.url, a.is_internal, a.is_pinned, a.published_at
  FROM public.academic_announcements a
  WHERE a.is_internal = TRUE
  ORDER BY a.is_pinned DESC, a.published_at ASC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_internal_announcements(TEXT) TO anon, authenticated;

-- ============================================================================
-- STORAGE BUCKET UNTUK UPLOAD FOTO
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read uploads" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'uploads');
CREATE POLICY "Public upload to uploads" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'uploads');
CREATE POLICY "Admin update uploads" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'uploads') WITH CHECK (bucket_id = 'uploads');
CREATE POLICY "Admin delete uploads" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'uploads');

-- ============================================================================
-- SEED DATA AWAL SEMESTER 1 (PPG PRAJABATAN INFORMATIKA GEL. 2 2026/2027 UPI)
-- ============================================================================
INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
INSERT INTO public.app_secrets (id, submission_code) VALUES (1, 'PPG-UPI-G2') ON CONFLICT (id) DO NOTHING;

INSERT INTO public.timeline_events (title, phase, event_date, description, status, sort_order) VALUES
('Lapor Diri & Registrasi Mahasiswa', 'Pra-Perkuliahan', 'Oktober 2026', 'Pemberkasan administrasi dan penyambutan resmi mahasiswa baru PPG Prajabatan Informatika Gelombang 2 di LPTK Universitas Pendidikan Indonesia.', 'completed', 1),
('Orientasi Mahasiswa PPG UPI', 'Orientasi', 'November 2026', 'Pengenalan lingkungan Bumi Siliwangi, sistem LMS, kurikulum PPG Prajabatan, dan pembentukan Kelas A serta Kelas B.', 'completed', 2),
('Perkuliahan Semester 1', 'Semester 1', 'Mulai 14 Desember 2026', 'Perkuliahan resmi dimulai pada Senin, 14 Desember 2026. Pendalaman filosofi pendidikan & pendidikan nilai, pemahaman peserta didik, pembelajaran mendalam & asesmen, growth mindset, serta perancangan kurikulum Informatika.', 'ongoing', 3),
('Praktik Pengalaman Lapangan (PPL) 1', 'Semester 1', 'Feb – Apr 2027', 'Observasi kelas, asistensi mengajar, dan praktik terbimbing bersama Guru Pamong di sekolah mitra Bandung & Jawa Barat.', 'upcoming', 4),
('Proyek Kepemimpinan', 'Semester 2', 'Mei – Jul 2027', 'Merancang dan melaksanakan program pengabdian serta inovasi literasi digital/Informatika berdampak langsung bagi sekolah dan komunitas.', 'upcoming', 5),
('Praktik Pengalaman Lapangan (PPL) 2', 'Semester 2', 'Jun – Agu 2027', 'Praktik mengajar mandiri, penelitian tindakan kelas (PTK), dan penyusunan perangkat ajar terbaik berbasis Kurikulum Merdeka.', 'upcoming', 6),
('UKPPPG (Uji Kompetensi Peserta PPG)', 'Akhir Program', 'September 2027', 'Uji Tertulis Berbasis Komputer (UTBK) dan Uji Kinerja (UKIN) sebagai pembuktian kesiapan menjadi guru profesional Informatika.', 'upcoming', 7),
('Yudisium & Pengukuhan Guru Profesional', 'Kelulusan', 'Oktober 2027', 'Pengambilan Sumpah Profesi Guru di Universitas Pendidikan Indonesia dan perayaan kelulusan angkatan SYNTAX ''26.', 'upcoming', 8);

INSERT INTO public.academic_announcements (title, content, category, url, is_internal, is_pinned) VALUES
('Selamat Datang Mahasiswa PPG Informatika Gel. 2 UPI!', 'Silakan lengkapi profil Kelas A & B melalui menu Kirim Data agar direktori angkatan kita segera terisi lengkap.', 'Pengumuman', '/submit', FALSE, TRUE),
('SPOT UPI (Sistem Pembelajaran Online Terpadu)', 'Portal pembelajaran daring resmi Universitas Pendidikan Indonesia.', 'Tautan Penting', 'https://spot.upi.edu', FALSE, FALSE);


-- Tautan Penting berkelompok (Kumpulan Link & Kontak Penting PPG UPI 2026)
UPDATE public.academic_announcements SET link_group = 'Portal Akademik & Administrasi UPI', sort_order = 16 WHERE url = 'https://spot.upi.edu';

INSERT INTO public.academic_announcements (title, content, category, url, is_internal, is_pinned, link_group, sort_order) VALUES
('Mandala', 'SSO Terpadu UPI', 'Tautan Penting', 'https://mandala.upi.edu', FALSE, FALSE, 'Portal Akademik & Administrasi UPI', 11),
('Portal Mahasiswa', 'KRS & Nilai', 'Tautan Penting', 'https://student.upi.edu/', FALSE, FALSE, 'Portal Akademik & Administrasi UPI', 12),
('E-Form', 'Surat Akademik', 'Tautan Penting', 'https://e-form.upi.edu/', FALSE, FALSE, 'Portal Akademik & Administrasi UPI', 13),
('ISOLA', 'Portal Informasi UPI', 'Tautan Penting', 'https://isola.upi.edu', FALSE, FALSE, 'Portal Akademik & Administrasi UPI', 14),
('Sekolah Pascasarjana (SPs)', 'Situs resmi SPs UPI', 'Tautan Penting', 'https://sps.upi.edu', FALSE, FALSE, 'Portal Akademik & Administrasi UPI', 15),
('LMS PPG (Ruang GTK)', 'Materi & tugas PPG', 'Tautan Penting', 'https://guru.kemendikdasmen.go.id/', FALSE, FALSE, 'LMS & Kegiatan PPL', 21),
('SIPPP', 'LMS PPL UPI', 'Tautan Penting', 'https://sippp.upi.edu/', FALSE, FALSE, 'LMS & Kegiatan PPL', 22),
('Web Perpustakaan', 'Situs utama perpustakaan', 'Tautan Penting', 'https://perpustakaan.upi.edu/', FALSE, FALSE, 'Layanan Perpustakaan UPI', 31),
('Katalog Buku (OPAC)', 'Cari koleksi buku', 'Tautan Penting', 'https://opac-perpustakaan.upi.edu/opac/index.php', FALSE, FALSE, 'Layanan Perpustakaan UPI', 32),
('Jurnal Terbuka (OALib)', 'Jurnal open access', 'Tautan Penting', 'https://oalib-perpustakaan.upi.edu/Content/about', FALSE, FALSE, 'Layanan Perpustakaan UPI', 33),
('Unggah Karya Ilmiah (SAPA)', 'Repositori karya ilmiah', 'Tautan Penting', 'https://digilib.upi.edu/sapa/index.php', FALSE, FALSE, 'Layanan Perpustakaan UPI', 34),
('Pusat Unduhan Berkas', 'Formulir & dokumen', 'Tautan Penting', 'https://perpustakaan.upi.edu/download/', FALSE, FALSE, 'Layanan Perpustakaan UPI', 35),
('Linktree Perpustakaan', 'Semua tautan perpustakaan', 'Tautan Penting', 'https://linktr.ee/perpustakaan_upi', FALSE, FALSE, 'Layanan Perpustakaan UPI', 36),
('Hotline', '0813-1657-0771', 'Tautan Penting', 'https://wa.me/6281316570771', FALSE, FALSE, 'Layanan Pengaduan & Satgas (SPPIK UPI)', 41),
('Instagram', '@upilawanks', 'Tautan Penting', 'https://instagram.com/upilawanks', FALSE, FALSE, 'Layanan Pengaduan & Satgas (SPPIK UPI)', 42),
('Kantor', 'Gedung DPPM Lt. 4 Ruang 33', 'Tautan Penting', NULL, FALSE, FALSE, 'Layanan Pengaduan & Satgas (SPPIK UPI)', 43);
