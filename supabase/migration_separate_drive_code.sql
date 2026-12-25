-- ============================================================================
-- MIGRATION: PISAHKAN KODE AKSES GOOGLE DRIVE INTERNAL DARI FORM /submit
-- Project: SYNTAX '26 (PPG Calon Guru Informatika & PPLG Gel. 2 UPI)
-- Backward-compatible: jika internal_drive_code dikosongkan (NULL/''),
-- fungsi get_internal_announcements otomatis memakai submission_code.
-- ============================================================================

BEGIN;

ALTER TABLE public.app_secrets
  ADD COLUMN IF NOT EXISTS internal_drive_code TEXT;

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
  SELECT COALESCE(NULLIF(TRIM(s.internal_drive_code), ''), s.submission_code)
    INTO v_expected
  FROM public.app_secrets s
  WHERE s.id = 1;

  IF p_code IS NULL OR LOWER(TRIM(p_code)) <> LOWER(TRIM(COALESCE(v_expected, ''))) THEN
    RAISE EXCEPTION 'Kode akses Drive internal tidak cocok';
  END IF;

  RETURN QUERY
  SELECT a.id, a.title, a.content, a.category, a.url, a.is_internal, a.is_pinned, a.published_at
  FROM public.academic_announcements a
  WHERE a.is_internal = TRUE
  ORDER BY a.is_pinned DESC, a.published_at ASC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_internal_announcements(TEXT) TO anon, authenticated;

COMMIT;
