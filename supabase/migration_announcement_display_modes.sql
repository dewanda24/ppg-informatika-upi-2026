-- ============================================================================
-- MIGRATION: SISTEM PENGUMUMAN 3-LEVEL (NORMAL / BANNER / POP-UP EVENT)
-- Project: SYNTAX '26 (PPG Calon Guru Informatika & PPLG Gel. 2 UPI)
-- Backward-compatible: seluruh data lama otomatis menjadi display_mode='normal'
-- ============================================================================

BEGIN;

ALTER TABLE public.academic_announcements
  ADD COLUMN IF NOT EXISTS display_mode TEXT NOT NULL DEFAULT 'normal'
    CHECK (display_mode IN ('normal', 'banner', 'popup')),
  ADD COLUMN IF NOT EXISTS target_rombel TEXT NOT NULL DEFAULT 'ALL'
    CHECK (target_rombel IN ('ALL', 'A', 'B')),
  ADD COLUMN IF NOT EXISTS badge_label TEXT,
  ADD COLUMN IF NOT EXISTS popup_style TEXT NOT NULL DEFAULT 'event'
    CHECK (popup_style IN ('event', 'terminal')),
  ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'none'
    CHECK (media_type IN ('none', 'image', 'video')),
  ADD COLUMN IF NOT EXISTS media_url TEXT,
  ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS ends_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS popup_version INTEGER NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_announcements_display_active
  ON public.academic_announcements (display_mode, is_internal, ends_at);

-- Perketat RLS: Admin Kelas hanya boleh mengelola pengumuman publik 'normal' / 'banner' buatannya sendiri.
-- Hanya Superadmin yang dapat mempublikasikan mode 'popup' untuk seluruh angkatan.
DROP POLICY IF EXISTS "Scoped insert academic_announcements" ON public.academic_announcements;
DROP POLICY IF EXISTS "Scoped update academic_announcements" ON public.academic_announcements;
DROP POLICY IF EXISTS "Scoped delete academic_announcements" ON public.academic_announcements;

CREATE POLICY "Scoped insert academic_announcements"
  ON public.academic_announcements FOR INSERT TO authenticated
  WITH CHECK (
    public.is_superadmin()
    OR (
      public.is_any_admin()
      AND category = 'Pengumuman'
      AND is_internal = FALSE
      AND display_mode IN ('normal', 'banner')
      AND created_by = (SELECT auth.uid())
    )
  );

CREATE POLICY "Scoped update academic_announcements"
  ON public.academic_announcements FOR UPDATE TO authenticated
  USING (
    public.is_superadmin()
    OR (
      created_by = (SELECT auth.uid())
      AND category = 'Pengumuman'
      AND is_internal = FALSE
    )
  )
  WITH CHECK (
    public.is_superadmin()
    OR (
      created_by = (SELECT auth.uid())
      AND category = 'Pengumuman'
      AND is_internal = FALSE
      AND display_mode IN ('normal', 'banner')
    )
  );

CREATE POLICY "Scoped delete academic_announcements"
  ON public.academic_announcements FOR DELETE TO authenticated
  USING (
    public.is_superadmin()
    OR (
      created_by = (SELECT auth.uid())
      AND category = 'Pengumuman'
      AND is_internal = FALSE
    )
  );

COMMIT;
