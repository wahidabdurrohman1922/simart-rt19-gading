-- ============================================================================
-- SIMART (Sistem Informasi Manajemen Administrasi RT)
-- Migration 002: Supabase Storage Buckets & Storage RLS Policies
-- ============================================================================

-- 1. Bucket Publik (aset non-sensitif: QRIS aktif, foto berita, galeri, about)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'simart-public',
  'simart-public',
  true,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Bucket Privat (dokumen sensitif warga: foto 4x6 warga, scan KK, surat kematian, bukti kas)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'simart-private',
  'simart-private',
  false,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- STORAGE POLICIES: simart-public
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "simart_public_read" ON storage.objects;
CREATE POLICY "simart_public_read"
ON storage.objects FOR SELECT
USING (bucket_id = 'simart-public');

DROP POLICY IF EXISTS "simart_public_insert" ON storage.objects;
CREATE POLICY "simart_public_insert"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'simart-public'
  AND auth.role() = 'authenticated'
  AND (
    ((storage.foldername(name))[1] IN ('qris', 'about', 'settings') AND public.is_super_admin())
    OR ((storage.foldername(name))[1] = 'berita' AND public.has_permission('berita'))
    OR ((storage.foldername(name))[1] = 'galeri' AND public.has_permission('galeri'))
  )
);

DROP POLICY IF EXISTS "simart_public_update" ON storage.objects;
CREATE POLICY "simart_public_update"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'simart-public'
  AND (
    ((storage.foldername(name))[1] IN ('qris', 'about', 'settings') AND public.is_super_admin())
    OR ((storage.foldername(name))[1] = 'berita' AND public.has_permission('berita'))
    OR ((storage.foldername(name))[1] = 'galeri' AND public.has_permission('galeri'))
  )
);

DROP POLICY IF EXISTS "simart_public_delete" ON storage.objects;
CREATE POLICY "simart_public_delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'simart-public'
  AND (
    ((storage.foldername(name))[1] IN ('qris', 'about', 'settings') AND public.is_super_admin())
    OR ((storage.foldername(name))[1] = 'berita' AND public.has_permission('berita'))
    OR ((storage.foldername(name))[1] = 'galeri' AND public.has_permission('galeri'))
  )
);

-- ----------------------------------------------------------------------------
-- STORAGE POLICIES: simart-private (STRICT PII PROTECTION)
-- Struktur path:
--   warga-photos/<no_kk>/<file>
--   kk-scans/<no_kk>/<file>
--   kematian-docs/<file>
--   keuangan-bukti/<file>
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "simart_private_select" ON storage.objects;
CREATE POLICY "simart_private_select"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'simart-private'
  AND public.current_user_active()
  AND (
    (
      (storage.foldername(name))[1] IN ('warga-photos', 'kk-scans')
      AND (
        public.has_permission('warga')
        OR public.has_permission('keluarga')
        OR (public.has_permission('portal_warga') AND (storage.foldername(name))[2] = public.current_user_no_kk())
      )
    )
    OR ((storage.foldername(name))[1] = 'kematian-docs' AND public.has_permission('kematian'))
    OR ((storage.foldername(name))[1] = 'keuangan-bukti' AND public.has_permission('keuangan'))
  )
);

DROP POLICY IF EXISTS "simart_private_insert" ON storage.objects;
CREATE POLICY "simart_private_insert"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'simart-private'
  AND public.current_user_active()
  AND (
    (
      (storage.foldername(name))[1] IN ('warga-photos', 'kk-scans')
      AND (
        public.has_permission('warga')
        OR public.has_permission('keluarga')
        OR (public.has_permission('portal_warga') AND (storage.foldername(name))[2] = public.current_user_no_kk())
      )
    )
    OR ((storage.foldername(name))[1] = 'kematian-docs' AND public.has_permission('kematian'))
    OR ((storage.foldername(name))[1] = 'keuangan-bukti' AND public.has_permission('keuangan'))
  )
);

DROP POLICY IF EXISTS "simart_private_update" ON storage.objects;
CREATE POLICY "simart_private_update"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'simart-private'
  AND public.current_user_active()
  AND (
    ((storage.foldername(name))[1] IN ('warga-photos', 'kk-scans') AND (public.has_permission('warga') OR public.has_permission('keluarga')))
    OR ((storage.foldername(name))[1] = 'kematian-docs' AND public.has_permission('kematian'))
    OR ((storage.foldername(name))[1] = 'keuangan-bukti' AND public.has_permission('keuangan'))
  )
);

DROP POLICY IF EXISTS "simart_private_delete" ON storage.objects;
CREATE POLICY "simart_private_delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'simart-private'
  AND public.current_user_active()
  AND (
    ((storage.foldername(name))[1] IN ('warga-photos', 'kk-scans') AND (public.has_permission('warga') OR public.has_permission('keluarga')))
    OR ((storage.foldername(name))[1] = 'kematian-docs' AND public.has_permission('kematian'))
    OR ((storage.foldername(name))[1] = 'keuangan-bukti' AND public.has_permission('keuangan'))
  )
);
