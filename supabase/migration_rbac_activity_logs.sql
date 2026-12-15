-- ============================================================================
-- MIGRATION: MULTI-ROLE ADMIN (SUPERADMIN & ADMIN KELAS A/B) + ACTIVITY LOGS
-- ============================================================================

BEGIN;

-- 1. Perluas tabel admin_users dengan role, rombel, dan display_name
ALTER TABLE public.admin_users
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'superadmin'
    CHECK (role IN ('superadmin', 'class_admin')),
  ADD COLUMN IF NOT EXISTS rombel TEXT
    CHECK (rombel IS NULL OR rombel IN ('A', 'B')),
  ADD COLUMN IF NOT EXISTS display_name TEXT NOT NULL DEFAULT '';

-- 2. Perluas tabel gallery_items dengan rombel dan created_by
ALTER TABLE public.gallery_items
  ADD COLUMN IF NOT EXISTS rombel TEXT NOT NULL DEFAULT 'Angkatan'
    CHECK (rombel IN ('Angkatan', 'A', 'B')),
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- 3. Buat tabel admin_activity_logs untuk tracker aktivitas di Superadmin
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL DEFAULT '',
  actor_role TEXT NOT NULL DEFAULT 'class_admin',
  actor_rombel TEXT,
  action TEXT NOT NULL,
  target_table TEXT NOT NULL,
  target_label TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_created_at
  ON public.admin_activity_logs (created_at DESC);

ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- 4. Helper functions SECURITY DEFINER untuk RLS agar tidak terjadi rekursi
CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = auth.uid() AND role = 'superadmin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_any_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.current_admin_rombel()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT rombel FROM public.admin_users
  WHERE user_id = auth.uid()
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.is_superadmin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_any_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_admin_rombel() TO authenticated;

-- 5. RLS untuk admin_users & admin_activity_logs
DROP POLICY IF EXISTS "Users read own admin row" ON public.admin_users;
CREATE POLICY "Users read own or superadmin reads all admin_users"
  ON public.admin_users FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.is_superadmin());

DROP POLICY IF EXISTS "Superadmin manage admin_users" ON public.admin_users;
CREATE POLICY "Superadmin manage admin_users"
  ON public.admin_users FOR ALL TO authenticated
  USING (public.is_superadmin())
  WITH CHECK (public.is_superadmin());

DROP POLICY IF EXISTS "Admins insert activity logs" ON public.admin_activity_logs;
CREATE POLICY "Admins insert activity logs"
  ON public.admin_activity_logs FOR INSERT TO authenticated
  WITH CHECK (public.is_any_admin());

DROP POLICY IF EXISTS "Superadmin read activity logs" ON public.admin_activity_logs;
CREATE POLICY "Superadmin read activity logs"
  ON public.admin_activity_logs FOR SELECT TO authenticated
  USING (public.is_superadmin());

DROP POLICY IF EXISTS "Superadmin delete activity logs" ON public.admin_activity_logs;
CREATE POLICY "Superadmin delete activity logs"
  ON public.admin_activity_logs FOR DELETE TO authenticated
  USING (public.is_superadmin());

-- 6. Perketat RLS tabel sensitif (khusus Superadmin)
DROP POLICY IF EXISTS "Admin insert site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin update site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin delete site_settings" ON public.site_settings;
CREATE POLICY "Superadmin insert site_settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin update site_settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.is_superadmin()) WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin delete site_settings" ON public.site_settings FOR DELETE TO authenticated USING (public.is_superadmin());

DROP POLICY IF EXISTS "Admin read app_secrets" ON public.app_secrets;
DROP POLICY IF EXISTS "Admin insert app_secrets" ON public.app_secrets;
DROP POLICY IF EXISTS "Admin update app_secrets" ON public.app_secrets;
CREATE POLICY "Superadmin read app_secrets" ON public.app_secrets FOR SELECT TO authenticated USING (public.is_superadmin());
CREATE POLICY "Superadmin insert app_secrets" ON public.app_secrets FOR INSERT TO authenticated WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin update app_secrets" ON public.app_secrets FOR UPDATE TO authenticated USING (public.is_superadmin()) WITH CHECK (public.is_superadmin());

DROP POLICY IF EXISTS "Admin insert ppl_schools" ON public.ppl_schools;
DROP POLICY IF EXISTS "Admin update ppl_schools" ON public.ppl_schools;
DROP POLICY IF EXISTS "Admin delete ppl_schools" ON public.ppl_schools;
CREATE POLICY "Superadmin insert ppl_schools" ON public.ppl_schools FOR INSERT TO authenticated WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin update ppl_schools" ON public.ppl_schools FOR UPDATE TO authenticated USING (public.is_superadmin()) WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin delete ppl_schools" ON public.ppl_schools FOR DELETE TO authenticated USING (public.is_superadmin());

DROP POLICY IF EXISTS "Admin insert mentors" ON public.mentors;
DROP POLICY IF EXISTS "Admin update mentors" ON public.mentors;
DROP POLICY IF EXISTS "Admin delete mentors" ON public.mentors;
CREATE POLICY "Superadmin insert mentors" ON public.mentors FOR INSERT TO authenticated WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin update mentors" ON public.mentors FOR UPDATE TO authenticated USING (public.is_superadmin()) WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin delete mentors" ON public.mentors FOR DELETE TO authenticated USING (public.is_superadmin());

DROP POLICY IF EXISTS "Admin insert timeline_events" ON public.timeline_events;
DROP POLICY IF EXISTS "Admin update timeline_events" ON public.timeline_events;
DROP POLICY IF EXISTS "Admin delete timeline_events" ON public.timeline_events;
CREATE POLICY "Superadmin insert timeline_events" ON public.timeline_events FOR INSERT TO authenticated WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin update timeline_events" ON public.timeline_events FOR UPDATE TO authenticated USING (public.is_superadmin()) WITH CHECK (public.is_superadmin());
CREATE POLICY "Superadmin delete timeline_events" ON public.timeline_events FOR DELETE TO authenticated USING (public.is_superadmin());

-- 7. RLS scoped per kelas untuk academic_schedules, gallery_items, academic_announcements, members, works
DROP POLICY IF EXISTS "Admin insert academic_schedules" ON public.academic_schedules;
DROP POLICY IF EXISTS "Admin update academic_schedules" ON public.academic_schedules;
DROP POLICY IF EXISTS "Admin delete academic_schedules" ON public.academic_schedules;
CREATE POLICY "Scoped insert academic_schedules" ON public.academic_schedules FOR INSERT TO authenticated
  WITH CHECK (public.is_superadmin() OR public.current_admin_rombel() = rombel);
CREATE POLICY "Scoped update academic_schedules" ON public.academic_schedules FOR UPDATE TO authenticated
  USING (public.is_superadmin() OR public.current_admin_rombel() = rombel)
  WITH CHECK (public.is_superadmin() OR public.current_admin_rombel() = rombel);
CREATE POLICY "Scoped delete academic_schedules" ON public.academic_schedules FOR DELETE TO authenticated
  USING (public.is_superadmin() OR public.current_admin_rombel() = rombel);

DROP POLICY IF EXISTS "Admin insert gallery_items" ON public.gallery_items;
DROP POLICY IF EXISTS "Admin update gallery_items" ON public.gallery_items;
DROP POLICY IF EXISTS "Admin delete gallery_items" ON public.gallery_items;
CREATE POLICY "Scoped insert gallery_items" ON public.gallery_items FOR INSERT TO authenticated
  WITH CHECK (public.is_superadmin() OR public.current_admin_rombel() = rombel);
CREATE POLICY "Scoped update gallery_items" ON public.gallery_items FOR UPDATE TO authenticated
  USING (public.is_superadmin() OR public.current_admin_rombel() = rombel OR created_by = (SELECT auth.uid()))
  WITH CHECK (public.is_superadmin() OR public.current_admin_rombel() = rombel OR created_by = (SELECT auth.uid()));
CREATE POLICY "Scoped delete gallery_items" ON public.gallery_items FOR DELETE TO authenticated
  USING (public.is_superadmin() OR public.current_admin_rombel() = rombel OR created_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Admin insert academic_announcements" ON public.academic_announcements;
DROP POLICY IF EXISTS "Admin update academic_announcements" ON public.academic_announcements;
DROP POLICY IF EXISTS "Admin delete academic_announcements" ON public.academic_announcements;
CREATE POLICY "Scoped insert academic_announcements" ON public.academic_announcements FOR INSERT TO authenticated
  WITH CHECK (public.is_superadmin() OR (public.is_any_admin() AND category = 'Pengumuman' AND is_internal = FALSE));
CREATE POLICY "Scoped update academic_announcements" ON public.academic_announcements FOR UPDATE TO authenticated
  USING (public.is_superadmin() OR (public.is_any_admin() AND category = 'Pengumuman' AND is_internal = FALSE))
  WITH CHECK (public.is_superadmin() OR (public.is_any_admin() AND category = 'Pengumuman' AND is_internal = FALSE));
CREATE POLICY "Scoped delete academic_announcements" ON public.academic_announcements FOR DELETE TO authenticated
  USING (public.is_superadmin() OR (public.is_any_admin() AND category = 'Pengumuman' AND is_internal = FALSE));

DROP POLICY IF EXISTS "Admin insert members" ON public.members;
DROP POLICY IF EXISTS "Admin update members" ON public.members;
DROP POLICY IF EXISTS "Admin delete members" ON public.members;
CREATE POLICY "Scoped insert members" ON public.members FOR INSERT TO authenticated
  WITH CHECK (public.is_superadmin() OR public.current_admin_rombel() = rombel);
CREATE POLICY "Scoped update members" ON public.members FOR UPDATE TO authenticated
  USING (public.is_superadmin() OR public.current_admin_rombel() = rombel)
  WITH CHECK (public.is_superadmin() OR public.current_admin_rombel() = rombel);
CREATE POLICY "Scoped delete members" ON public.members FOR DELETE TO authenticated
  USING (public.is_superadmin() OR public.current_admin_rombel() = rombel);

DROP POLICY IF EXISTS "Admin insert works" ON public.works;
DROP POLICY IF EXISTS "Admin update works" ON public.works;
DROP POLICY IF EXISTS "Admin delete works" ON public.works;
CREATE POLICY "Scoped insert works" ON public.works FOR INSERT TO authenticated
  WITH CHECK (public.is_superadmin() OR public.current_admin_rombel() = rombel);
CREATE POLICY "Scoped update works" ON public.works FOR UPDATE TO authenticated
  USING (public.is_superadmin() OR public.current_admin_rombel() = rombel)
  WITH CHECK (public.is_superadmin() OR public.current_admin_rombel() = rombel);
CREATE POLICY "Scoped delete works" ON public.works FOR DELETE TO authenticated
  USING (public.is_superadmin() OR public.current_admin_rombel() = rombel);

COMMIT;
