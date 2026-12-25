-- ============================================================================
-- MIGRATION: BATAS UPLOAD STORAGE & PANJANG PESAN GUESTBOOK
-- Project: SYNTAX '26 (PPG Calon Guru Informatika & PPLG Gel. 2 UPI)
-- Backward-compatible: constraint guestbook memakai NOT VALID agar data lama aman.
-- ============================================================================

BEGIN;

-- 1. Batasi bucket 'uploads' hanya menerima gambar & maksimal 15 MB
UPDATE storage.buckets
SET
  file_size_limit = 15728640, -- 15 MB
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/heic',
    'image/heif'
  ]
WHERE id = 'uploads';

-- 2. Batasi panjang nama & pesan di tabel guestbook untuk mengurangi spam
ALTER TABLE public.guestbook
  DROP CONSTRAINT IF EXISTS guestbook_sender_name_len,
  DROP CONSTRAINT IF EXISTS guestbook_message_len;

ALTER TABLE public.guestbook
  ADD CONSTRAINT guestbook_sender_name_len CHECK (char_length(sender_name) <= 120) NOT VALID,
  ADD CONSTRAINT guestbook_message_len CHECK (char_length(message) >= 5 AND char_length(message) <= 1000) NOT VALID;

COMMIT;
