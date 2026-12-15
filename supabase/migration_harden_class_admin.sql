-- ============================================================================
-- HARDENING RBAC: BATASI ADMIN KELAS SECARA KETAT (LEAST PRIVILEGE)
-- ============================================================================

BEGIN;

-- 1. Tambah created_by di academic_announcements agar Admin Kelas hanya bisa edit/hapus pengumuman buatannya sendiri
ALTER TABLE public.academic_announcements
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;

DROP POLICY IF EXISTS "Scoped insert academic_announcements" ON public.academic_announcements;
DROP POLICY IF EXISTS "Scoped update academic_announcements" ON public.academic_announcements;
DROP POLICY IF EXISTS "Scoped delete academic_announcements" ON public.academic_announcements;

CREATE POLICY "Scoped insert academic_announcements" ON public.academic_announcements FOR INSERT TO authenticated
  WITH CHECK (
    public.is_superadmin()
    OR (public.is_any_admin() AND category = 'Pengumuman' AND is_internal = FALSE AND created_by = (SELECT auth.uid()))
  );

CREATE POLICY "Scoped update academic_announcements" ON public.academic_announcements FOR UPDATE TO authenticated
  USING (
    public.is_superadmin()
    OR (created_by = (SELECT auth.uid()) AND category = 'Pengumuman' AND is_internal = FALSE)
  )
  WITH CHECK (
    public.is_superadmin()
    OR (created_by = (SELECT auth.uid()) AND category = 'Pengumuman' AND is_internal = FALSE)
  );

CREATE POLICY "Scoped delete academic_announcements" ON public.academic_announcements FOR DELETE TO authenticated
  USING (
    public.is_superadmin()
    OR (created_by = (SELECT auth.uid()) AND category = 'Pengumuman' AND is_internal = FALSE)
  );

-- 2. Guestbook (Kesan & Pesan): hanya Superadmin yang boleh update/delete
DROP POLICY IF EXISTS "Admin update guestbook" ON public.guestbook;
DROP POLICY IF EXISTS "Admin delete guestbook" ON public.guestbook;
CREATE POLICY "Superadmin update guestbook" ON public.guestbook FOR UPDATE TO authenticated
  USING (public.is_superadmin()) WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin delete guestbook" ON public.guestbook FOR DELETE TO authenticated
  USING (public.is_superadmin());

-- 3. Members & Works: Admin Kelas TIDAK BOLEH menghapus permanen mahasiswa/karya (hanya Superadmin)
DROP POLICY IF EXISTS "Scoped delete members" ON public.members;
CREATE POLICY "Superadmin delete members" ON public.members FOR DELETE TO authenticated
  USING (public.is_superadmin());

DROP POLICY IF EXISTS "Scoped delete works" ON public.works;
CREATE POLICY "Superadmin delete works" ON public.works FOR DELETE TO authenticated
  USING (public.is_superadmin());

COMMIT;
