-- ============================================================================
-- MIGRATION: PUSAT BANTUAN & FAQ (public.faq_items)
-- Project: SYNTAX '26 (PPG Calon Guru Informatika & PPLG Gel. 2 UPI)
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.faq_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'PPG Umum'
    CHECK (category IN ('PPG Umum', 'Perkuliahan', 'Administrasi UPI', 'LMS & Tugas', 'PPL 1 & 2')),
  helpful_url TEXT,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_faq_items_category_sort
  ON public.faq_items (category, sort_order);

CREATE INDEX IF NOT EXISTS idx_faq_items_created_by
  ON public.faq_items (created_by);

ALTER TABLE public.faq_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read faq_items" ON public.faq_items;
DROP POLICY IF EXISTS "Scoped insert faq_items" ON public.faq_items;
DROP POLICY IF EXISTS "Scoped update faq_items" ON public.faq_items;
DROP POLICY IF EXISTS "Scoped delete faq_items" ON public.faq_items;

CREATE POLICY "Public read faq_items"
  ON public.faq_items FOR SELECT TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Scoped insert faq_items"
  ON public.faq_items FOR INSERT TO authenticated
  WITH CHECK (
    public.is_superadmin()
    OR (public.is_any_admin() AND created_by = (SELECT auth.uid()))
  );

CREATE POLICY "Scoped update faq_items"
  ON public.faq_items FOR UPDATE TO authenticated
  USING (
    public.is_superadmin()
    OR created_by = (SELECT auth.uid())
  )
  WITH CHECK (
    public.is_superadmin()
    OR created_by = (SELECT auth.uid())
  );

CREATE POLICY "Scoped delete faq_items"
  ON public.faq_items FOR DELETE TO authenticated
  USING (
    public.is_superadmin()
    OR created_by = (SELECT auth.uid())
  );

-- Seed awal pertanyaan umum berbasis alur nyata SYNTAX '26 (idempoten via NOT EXISTS)
INSERT INTO public.faq_items (question, answer, category, helpful_url, is_pinned, sort_order)
SELECT v.question, v.answer, v.category, v.helpful_url, v.is_pinned, v.sort_order
FROM (
  VALUES
    (
      'Apa beda Kode Akses /submit dan Kode Akses Drive Internal?',
      E'Keduanya sengaja dipisahkan demi keamanan arsip:\n1. Kode Akses /submit dipakai khusus untuk melengkapi Profil Anggota atau mengirim Karya/Modul.\n2. Kode Akses Drive Internal dipakai khusus untuk membuka tautan Google Drive arsip materi & dokumentasi kelas di halaman Info Akademik.\n3. Tab Kesan & Pesan (/submit?tab=guestbook) terbuka tanpa kode bagi Dosen UPI, Guru Pamong, dan tamu (tetap dimoderasi Admin sebelum tayang).',
      'PPG Umum',
      '/submit',
      TRUE,
      1
    ),
    (
      'Bagaimana cara memperbarui profil tanpa membuat data duplikat?',
      'Buka menu Kirim Data (/submit), masukkan kode akses /submit, lalu pilih mode "Lengkapi / Update Profil Saya (Anti-Duplikat)". Pilih kelas dan namamu dari daftar yang sudah tersedia, isi perubahan atau unggah foto baru, lalu kirim. Admin akan menggabungkan pembaruan ke kartu profilmu yang lama.',
      'PPG Umum',
      '/submit',
      TRUE,
      2
    ),
    (
      'Foto dari iPhone (.HEIC) bisa langsung diunggah?',
      'Bisa. Saat memilih foto .HEIC/.HEIF atau JPG berukuran besar di /submit, browser otomatis mengonversi dan mengompresnya menjadi WebP ringan sebelum diunggah, jadi tidak perlu konversi manual.',
      'PPG Umum',
      '/submit',
      FALSE,
      3
    ),
    (
      'Bagaimana cara memasukkan jadwal kuliah ke Google Calendar atau Apple Calendar?',
      'Buka Info Akademik (/academic), pilih Kelas A atau Kelas B, lalu klik tombol "Ekspor .ics". File kalender yang diunduh otomatis hanya memasukkan sesi kuliah aktif dan melewati tanggal Libur Nasional, PPL 1, UTS, serta UAS.',
      'Perkuliahan',
      '/academic',
      TRUE,
      10
    ),
    (
      'Di mana melihat daftar 3 Mata Kuliah Pendukung Semester 1?',
      'Di halaman Info Akademik (/academic), gulir tepat di bawah kartu jadwal mingguan. Di sana tersedia akses ke LKM (Literasi Kesehatan Mental), PPKPT, dan Pendidikan Inklusif Tingkat Dasar beserta tautan portal LMS Ruang GTK.',
      'Perkuliahan',
      '/academic',
      FALSE,
      11
    ),
    (
      'Kenapa pengumuman khusus Kelas A/B sempat muncul semua?',
      'Untuk pengunjung baru, Dosen, atau tamu yang belum pernah memilih tombol Kelas A/B di Beranda atau Info Akademik, sistem menampilkan pengumuman kedua kelas agar tidak ada info penting yang terlewat. Begitu kamu memilih Kelas A atau B, banner dan pop-up akan otomatis menyesuaikan kelasmu.',
      'Perkuliahan',
      '/academic',
      FALSE,
      12
    ),
    (
      'Portal apa saja yang wajib dikenal untuk urusan administrasi UPI?',
      E'Beberapa portal utama:\n• Mandala (mandala.upi.edu) untuk SSO terpadu\n• SPOT UPI (spot.upi.edu) untuk pembelajaran daring\n• Portal Mahasiswa (student.upi.edu) untuk KRS & nilai\n• E-Form (e-form.upi.edu) untuk layanan surat akademik\nSeluruh tautan lengkap beserta layanan perpustakaan dan Satgas SPPIK tersedia di bagian Tautan Penting halaman Info Akademik.',
      'Administrasi UPI',
      '/academic',
      FALSE,
      20
    ),
    (
      'Bagaimana cara menggunakan ekstensi Peta Tugas LMS?',
      'Unduh file .zip di halaman Peta LMS (/peta-tugas-lms), ekstrak ke folder tetap di laptop/PC, buka chrome://extensions/ di Chrome atau Edge desktop, aktifkan Developer mode, lalu klik "Load unpacked" ke folder tersebut. Data tersimpan 100% lokal di browser dan tidak pernah meminta password belajar.id.',
      'LMS & Tugas',
      '/peta-tugas-lms',
      TRUE,
      30
    ),
    (
      'Apakah wajib mengisi API Key Gemini di Peta Tugas LMS?',
      'Tidak wajib. Tracking daftar tugas, download massal materi/LK per topik, export CSV/.ics, dan peta relasi dasar tetap berjalan penuh tanpa API Key. Gemini API Key hanya diperlukan jika ingin fitur indeks teks AI dan bantuan draf jawaban.',
      'LMS & Tugas',
      '/peta-tugas-lms',
      FALSE,
      31
    ),
    (
      'Kapan PPL 1 dimulai dan di mana mengecek sekolah mitra serta DPL?',
      'Berdasarkan kalender Semester 1, PPL 1 dimulai pada Senin, 4 Januari 2027. Kamu bisa mencari nama sekolah, jenjang (SMK/SMA/SMP), nama mahasiswa, filter DPL, hingga langsung membuka rute Google Maps di halaman Peta Sebaran PPL.',
      'PPL 1 & 2',
      '/ppl-map',
      TRUE,
      40
    ),
    (
      'Bagaimana cara melihat jadwal pekan kuliah, PPL, UTS, dan UAS selama Semester 1?',
      'Buka Info Akademik lalu pilih tab "Kalender". Kalender menampilkan periode Desember 2026 hingga April 2027 lengkap dengan penanda pekan P1–P16, kuliah kampus, PPL 1, UTS, UAS, libur nasional, dan catatan bulan berjalan.',
      'PPL 1 & 2',
      '/academic?tab=kalender',
      FALSE,
      41
    )
) AS v(question, answer, category, helpful_url, is_pinned, sort_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.faq_items f WHERE f.question = v.question
);

COMMIT;
