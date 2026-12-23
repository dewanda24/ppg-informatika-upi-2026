-- ============================================================================
-- MIGRATION: HARDENING KEAMANAN & PERFORMA DATABASE (SUPABASE ADVISORS)
-- Project: SYNTAX '26 (PPG Calon Guru Informatika & PPLG Gel. 2 UPI)
-- ============================================================================

BEGIN;

-- 1. Tambah covering index pada 3 foreign key (lint 0001_unindexed_foreign_keys)
CREATE INDEX IF NOT EXISTS idx_announcements_created_by
  ON public.academic_announcements (created_by);

CREATE INDEX IF NOT EXISTS idx_gallery_items_created_by
  ON public.gallery_items (created_by);

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_actor_id
  ON public.admin_activity_logs (actor_id);

-- 2. Hapus overlap permissive policy SELECT pada admin_users (lint 0006_multiple_permissive_policies)
-- "Users read own or superadmin reads all admin_users" sudah menangani SELECT.
DROP POLICY IF EXISTS "Superadmin manage admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Superadmin insert admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Superadmin update admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Superadmin delete admin_users" ON public.admin_users;

CREATE POLICY "Superadmin insert admin_users"
  ON public.admin_users FOR INSERT TO authenticated
  WITH CHECK (public.is_superadmin());

CREATE POLICY "Superadmin update admin_users"
  ON public.admin_users FOR UPDATE TO authenticated
  USING (public.is_superadmin())
  WITH CHECK (public.is_superadmin());

CREATE POLICY "Superadmin delete admin_users"
  ON public.admin_users FOR DELETE TO authenticated
  USING (public.is_superadmin());

-- 3. Cabut hak EXECUTE dari role PUBLIC & anon pada 3 helper admin SECURITY DEFINER (lint 0028)
-- PostgreSQL memberi EXECUTE ke PUBLIC secara default, sehingga REVOKE dari anon saja tidak cukup.
-- Seluruh RLS policy yang memakai helper ini hanya berlaku TO authenticated.
REVOKE EXECUTE ON FUNCTION public.is_superadmin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_any_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.current_admin_rombel() FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_superadmin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_any_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_admin_rombel() TO authenticated;

COMMIT;
