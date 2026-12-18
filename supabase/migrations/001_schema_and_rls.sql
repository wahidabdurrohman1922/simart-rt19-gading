-- ============================================================================
-- SIMART (Sistem Informasi Manajemen Administrasi RT)
-- Migration 001: Database Schema, Foreign Keys, Constraints, Indexes,
-- Triggers, Security Helper Functions & Row Level Security (RLS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. GENERIC UPDATED_AT TRIGGER FUNCTION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. CORE CONFIGURATION & PROFILE TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rt_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  app_name text NOT NULL DEFAULT 'SIMART',
  tagline text NOT NULL DEFAULT 'Digitalisasi Administrasi, Membangun Lingkungan Lebih Terorganisir.',
  rt_name text NOT NULL DEFAULT 'RT 004 / RW 002',
  kelurahan text NOT NULL DEFAULT 'Kelurahan Harmoni',
  kecamatan text NOT NULL DEFAULT 'Kecamatan Sejahtera',
  kota text NOT NULL DEFAULT 'Kota Nusantara',
  alamat_sekretariat text NOT NULL DEFAULT 'Jl. Melati Indah No. 12, Blok B, Perumahan Harmoni',
  telepon text NOT NULL DEFAULT '(0274) 555-0148',
  whatsapp text NOT NULL DEFAULT '0812-3456-7890',
  email text NOT NULL DEFAULT 'sekretariat@rt004harmoni.demo.id',
  jam_layanan text NOT NULL DEFAULT 'Senin - Sabtu, 08.00 - 20.00 WIB',
  nama_ketua_rt text NOT NULL DEFAULT 'H. Bambang Sutrisno',
  sambutan_ketua text NOT NULL DEFAULT '',
  visi text NOT NULL DEFAULT '',
  misi jsonb NOT NULL DEFAULT '[]'::jsonb,
  format_nomor_surat text NOT NULL DEFAULT '004/RT04-RW02/XII/2026',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.rt_pengurus (
  id serial PRIMARY KEY,
  nama text NOT NULL,
  jabatan text NOT NULL,
  periode text NOT NULL DEFAULT '2024 - 2027',
  kontak text DEFAULT '',
  urutan integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.app_about (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  app_version text NOT NULL DEFAULT 'v1.0.0 Production',
  release_year text NOT NULL DEFAULT '2026',
  about_app_title text NOT NULL DEFAULT 'Tentang Pembuatan Aplikasi SIMART',
  about_app_description text NOT NULL DEFAULT '',
  tech_stack jsonb NOT NULL DEFAULT '[]'::jsonb,
  programmer_name text NOT NULL DEFAULT '',
  programmer_role text NOT NULL DEFAULT '',
  programmer_bio text NOT NULL DEFAULT '',
  programmer_location text NOT NULL DEFAULT '',
  programmer_email text NOT NULL DEFAULT '',
  programmer_github text NOT NULL DEFAULT '',
  programmer_photo_path text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. POPULATION TABLES (KELUARGA, WARGA, KEMATIAN, MUTASI)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.keluarga (
  id text PRIMARY KEY,
  no_kk text NOT NULL UNIQUE,
  kepala_keluarga text NOT NULL,
  nik_kepala text NOT NULL,
  foto_kepala_path text NOT NULL DEFAULT '',
  alamat text NOT NULL DEFAULT '-',
  rt_rw text NOT NULL DEFAULT 'RT 004 / RW 002',
  status_rumah text NOT NULL DEFAULT 'Milik Sendiri'
    CHECK (status_rumah IN ('Milik Sendiri', 'Kontrak', 'Dinas')),
  jumlah_anggota integer NOT NULL DEFAULT 1 CHECK (jumlah_anggota >= 0),
  tanggal_terdaftar date NOT NULL DEFAULT CURRENT_DATE,
  scan_kk_path text NOT NULL DEFAULT '',
  warga_locked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_keluarga_no_kk ON public.keluarga (no_kk);
CREATE INDEX IF NOT EXISTS idx_keluarga_nik_kepala ON public.keluarga (nik_kepala);

CREATE TABLE IF NOT EXISTS public.warga (
  id text PRIMARY KEY,
  keluarga_id text REFERENCES public.keluarga(id) ON UPDATE CASCADE ON DELETE SET NULL,
  nik text NOT NULL UNIQUE,
  no_kk text NOT NULL,
  nama text NOT NULL,
  jk text NOT NULL DEFAULT 'Laki-laki' CHECK (jk IN ('Laki-laki', 'Perempuan')),
  tempat_lahir text NOT NULL DEFAULT '',
  tgl_lahir date NULL,
  agama text NOT NULL DEFAULT 'Islam',
  status_kawin text NOT NULL DEFAULT 'Belum Kawin',
  pendidikan text NOT NULL DEFAULT 'SMA',
  pekerjaan text NOT NULL DEFAULT '-',
  gol_darah text NOT NULL DEFAULT 'O',
  telepon text NOT NULL DEFAULT '-',
  alamat text NOT NULL DEFAULT '',
  no_rumah text NOT NULL DEFAULT '',
  hubungan text NOT NULL DEFAULT 'Anggota Keluarga',
  status_tinggal text NOT NULL DEFAULT 'Tetap'
    CHECK (status_tinggal IN ('Tetap', 'Kontrak', 'Sementara', 'Meninggal')),
  foto_path text NOT NULL DEFAULT '',
  aktif boolean NOT NULL DEFAULT true,
  warga_locked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_warga_no_kk ON public.warga (no_kk);
CREATE INDEX IF NOT EXISTS idx_warga_keluarga_id ON public.warga (keluarga_id);
CREATE INDEX IF NOT EXISTS idx_warga_aktif ON public.warga (aktif);

-- ----------------------------------------------------------------------------
-- 4. AUTHENTICATED APP USERS & MATRIX PERMISSIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama text NOT NULL,
  email text NOT NULL UNIQUE,
  jabatan text NOT NULL DEFAULT 'Pengguna',
  role text NOT NULL DEFAULT 'Pengguna Kustom'
    CHECK (role IN ('Super Admin', 'Pengguna Kustom', 'Warga')),
  status text NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Nonaktif')),
  warga_id text REFERENCES public.warga(id) ON UPDATE CASCADE ON DELETE SET NULL,
  no_kk text NULL,
  permissions jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_login timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_app_users_role ON public.app_users (role);
CREATE INDEX IF NOT EXISTS idx_app_users_no_kk ON public.app_users (no_kk);

-- ----------------------------------------------------------------------------
-- 5. ADMINISTRATION, FINANCE, CONTENT & LOGGING TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.kematian (
  id text PRIMARY KEY,
  warga_id text REFERENCES public.warga(id) ON UPDATE CASCADE ON DELETE SET NULL,
  keluarga_id text REFERENCES public.keluarga(id) ON UPDATE CASCADE ON DELETE SET NULL,
  no_kk text NOT NULL DEFAULT '',
  nama_warga text NOT NULL,
  nik text NOT NULL,
  tanggal_meninggal date NOT NULL,
  tempat_meninggal text NOT NULL,
  penyebab text NOT NULL DEFAULT '',
  nama_pelapor text NOT NULL,
  surat_kematian_path text NOT NULL DEFAULT '',
  surat_kematian_nama text NOT NULL DEFAULT '',
  created_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kematian_nik ON public.kematian (nik);
CREATE INDEX IF NOT EXISTS idx_kematian_warga_id ON public.kematian (warga_id);

CREATE TABLE IF NOT EXISTS public.mutasi_warga (
  id text PRIMARY KEY,
  warga_id text REFERENCES public.warga(id) ON UPDATE CASCADE ON DELETE SET NULL,
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  nama text NOT NULL,
  jenis text NOT NULL CHECK (jenis IN ('Warga Masuk', 'Warga Keluar', 'Perubahan Alamat')),
  alamat_asal text NOT NULL DEFAULT '',
  alamat_tujuan text NOT NULL DEFAULT '',
  keterangan text NOT NULL DEFAULT '',
  created_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.surat_pengantar (
  id text PRIMARY KEY,
  nomor_surat text NOT NULL DEFAULT '-',
  warga_id text REFERENCES public.warga(id) ON UPDATE CASCADE ON DELETE SET NULL,
  pemohon_user_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  pemohon text NOT NULL,
  nik text NOT NULL,
  jenis text NOT NULL,
  keperluan text NOT NULL,
  tanggal_pengajuan date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'Menunggu'
    CHECK (status IN ('Menunggu', 'Verifikasi', 'Disetujui', 'Diterbitkan', 'Ditolak')),
  catatan text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_surat_status ON public.surat_pengantar (status);
CREATE INDEX IF NOT EXISTS idx_surat_pemohon_user_id ON public.surat_pengantar (pemohon_user_id);

CREATE TABLE IF NOT EXISTS public.keuangan_rt (
  id text PRIMARY KEY,
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  jenis text NOT NULL CHECK (jenis IN ('Masuk', 'Keluar')),
  kategori text NOT NULL,
  nominal bigint NOT NULL CHECK (nominal > 0),
  keterangan text NOT NULL DEFAULT '',
  bukti_path text NOT NULL DEFAULT '',
  bukti_nama text NOT NULL DEFAULT '',
  created_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_keuangan_tanggal ON public.keuangan_rt (tanggal DESC);

CREATE TABLE IF NOT EXISTS public.qris_config (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  merchant_name text NOT NULL DEFAULT 'KAS RT 004 / RW 002 HARMONI',
  nmid text NOT NULL DEFAULT 'ID10260000400201',
  nominal_default bigint NOT NULL DEFAULT 75000 CHECK (nominal_default >= 0),
  keterangan text NOT NULL DEFAULT '',
  image_path text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.iuran_warga (
  id text PRIMARY KEY,
  keluarga_id text REFERENCES public.keluarga(id) ON UPDATE CASCADE ON DELETE CASCADE,
  no_kk text NOT NULL,
  nama_keluarga text NOT NULL,
  jenis_iuran text NOT NULL DEFAULT 'Iuran Kebersihan & Keamanan',
  periode text NOT NULL,
  nominal bigint NOT NULL DEFAULT 75000 CHECK (nominal >= 0),
  status text NOT NULL DEFAULT 'Belum Bayar'
    CHECK (status IN ('Belum Bayar', 'Lunas', 'Tunggakan')),
  tanggal_bayar date NULL,
  updated_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_iuran_kk_periode UNIQUE (no_kk, periode)
);

CREATE INDEX IF NOT EXISTS idx_iuran_periode ON public.iuran_warga (periode);
CREATE INDEX IF NOT EXISTS idx_iuran_no_kk ON public.iuran_warga (no_kk);

CREATE TABLE IF NOT EXISTS public.agenda (
  id text PRIMARY KEY,
  judul text NOT NULL,
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  waktu text NOT NULL DEFAULT '',
  lokasi text NOT NULL,
  penanggung_jawab text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Akan Datang' CHECK (status IN ('Akan Datang', 'Selesai')),
  deskripsi text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pengumuman (
  id text PRIMARY KEY,
  judul text NOT NULL,
  kategori text NOT NULL DEFAULT 'Umum',
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'Publikasi' CHECK (status IN ('Publikasi', 'Arsip')),
  isi text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.berita (
  id text PRIMARY KEY,
  judul text NOT NULL,
  kategori text NOT NULL DEFAULT 'Lingkungan',
  penulis text NOT NULL,
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'Publikasi' CHECK (status IN ('Publikasi', 'Draft')),
  ringkasan text NOT NULL DEFAULT '',
  isi text NOT NULL DEFAULT '',
  warna_cover text NOT NULL DEFAULT 'from-blue-600 to-indigo-700',
  image_path text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.galeri (
  id text PRIMARY KEY,
  judul text NOT NULL,
  album text NOT NULL DEFAULT 'Lingkungan',
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  deskripsi text NOT NULL DEFAULT '',
  warna text NOT NULL DEFAULT 'from-sky-500 to-blue-700',
  image_path text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pengaduan (
  id text PRIMARY KEY,
  pelapor_user_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  pelapor text NOT NULL,
  kategori text NOT NULL DEFAULT 'Fasilitas Umum',
  judul text NOT NULL,
  tanggal date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'Menunggu' CHECK (status IN ('Menunggu', 'Diproses', 'Selesai')),
  isi text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pengaduan_pelapor_user_id ON public.pengaduan (pelapor_user_id);

CREATE TABLE IF NOT EXISTS public.pengaduan_tindak_lanjut (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pengaduan_id text NOT NULL REFERENCES public.pengaduan(id) ON DELETE CASCADE,
  waktu timestamptz NOT NULL DEFAULT now(),
  oleh text NOT NULL,
  catatan text NOT NULL,
  created_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_tindak_lanjut_pengaduan ON public.pengaduan_tindak_lanjut (pengaduan_id);

CREATE TABLE IF NOT EXISTS public.pesan_kontak (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL,
  email text NOT NULL DEFAULT '',
  pesan text NOT NULL,
  status text NOT NULL DEFAULT 'Baru' CHECK (status IN ('Baru', 'Dibaca', 'Selesai')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id text PRIMARY KEY,
  waktu timestamptz NOT NULL DEFAULT now(),
  user_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  user_label text NOT NULL,
  modul text NOT NULL,
  tindakan text NOT NULL,
  detail text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_waktu ON public.audit_logs (waktu DESC);

-- ----------------------------------------------------------------------------
-- 6. SECURITY DEFINER RBAC HELPER FUNCTIONS (PREVENT RLS RECURSION)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_active()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.app_users
    WHERE id = auth.uid() AND status = 'Aktif'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.app_users
    WHERE id = auth.uid() AND role = 'Super Admin' AND status = 'Aktif'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_permission(perm_key text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.app_users
    WHERE id = auth.uid()
      AND status = 'Aktif'
      AND (
        role = 'Super Admin'
        OR COALESCE((permissions ->> perm_key)::boolean, false) = true
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.current_user_no_kk()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT no_kk FROM public.app_users
  WHERE id = auth.uid() AND status = 'Aktif'
  LIMIT 1;
$$;

-- Safe public stats RPC (aggregate counts only, zero PII exposed)
CREATE OR REPLACE FUNCTION public.get_public_rt_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'warga_aktif', (SELECT count(*) FROM public.warga WHERE aktif = true),
    'keluarga', (SELECT count(*) FROM public.keluarga),
    'pengurus', (SELECT count(*) FROM public.rt_pengurus),
    'agenda', (SELECT count(*) FROM public.agenda)
  );
$$;

-- Safe check whether initial Super Admin bootstrap is needed
CREATE OR REPLACE FUNCTION public.system_needs_bootstrap()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (SELECT 1 FROM public.app_users WHERE role = 'Super Admin');
$$;

-- Trigger: first Auth user automatically becomes Super Admin; subsequent signups default to restricted user
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_has_super_admin boolean;
  v_nama text;
  v_jabatan text;
BEGIN
  SELECT EXISTS (SELECT 1 FROM public.app_users WHERE role = 'Super Admin') INTO v_has_super_admin;

  v_nama := COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'nama', ''), split_part(NEW.email, '@', 1));
  v_jabatan := COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'jabatan', ''), CASE WHEN NOT v_has_super_admin THEN 'Administrator Utama RT' ELSE 'Pengguna Terdaftar' END);

  INSERT INTO public.app_users (id, nama, email, jabatan, role, status, permissions)
  VALUES (
    NEW.id,
    v_nama,
    NEW.email,
    v_jabatan,
    CASE WHEN NOT v_has_super_admin THEN 'Super Admin' ELSE 'Pengguna Kustom' END,
    'Aktif',
    CASE
      WHEN NOT v_has_super_admin THEN '{
        "dashboard": true, "kematian": true, "warga": true, "keluarga": true,
        "mutasi": true, "surat": true, "pengaduan": true, "keuangan": true,
        "iuran": true, "agenda": true, "pengumuman": true, "berita": true,
        "galeri": true, "laporan": true, "portal_warga": true
      }'::jsonb
      ELSE '{}'::jsonb
    END
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- ----------------------------------------------------------------------------
-- 7. SERVER-SIDE LOCK & DATA INTEGRITY TRIGGERS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_warga_lock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW; -- SQL Editor / service_role migration
  END IF;

  IF OLD.warga_locked = true AND NOT (
    public.is_super_admin()
    OR public.has_permission('warga')
    OR public.has_permission('keluarga')
    OR public.has_permission('kematian')
  ) THEN
    RAISE EXCEPTION 'Data warga sudah dikunci (1x pengisian) dan hanya dapat diubah oleh Ketua RT atau Super Admin.';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_keluarga_lock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  IF OLD.warga_locked = true AND NOT (
    public.is_super_admin()
    OR public.has_permission('keluarga')
    OR public.has_permission('warga')
    OR public.has_permission('kematian')
  ) THEN
    RAISE EXCEPTION 'Data Kartu Keluarga sudah dikunci (1x pengisian) dan hanya dapat diubah oleh Ketua RT atau Super Admin.';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_surat_warga_rules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  IF NOT public.has_permission('surat') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'Menunggu';
      NEW.nomor_surat := '-';
      NEW.catatan := '';
      NEW.pemohon_user_id := auth.uid();
    ELSIF TG_OP = 'UPDATE' THEN
      RAISE EXCEPTION 'Hanya pengelola Surat Menyurat atau Super Admin yang dapat memproses status surat.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Updated_at triggers
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'rt_settings','rt_pengurus','app_about','keluarga','warga','app_users',
    'kematian','mutasi_warga','surat_pengantar','keuangan_rt','qris_config',
    'iuran_warga','agenda','pengumuman','berita','galeri','pengaduan'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_updated_%I ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_updated_%I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

DROP TRIGGER IF EXISTS trg_enforce_warga_lock ON public.warga;
CREATE TRIGGER trg_enforce_warga_lock
BEFORE UPDATE ON public.warga
FOR EACH ROW EXECUTE FUNCTION public.enforce_warga_lock();

DROP TRIGGER IF EXISTS trg_enforce_keluarga_lock ON public.keluarga;
CREATE TRIGGER trg_enforce_keluarga_lock
BEFORE UPDATE ON public.keluarga
FOR EACH ROW EXECUTE FUNCTION public.enforce_keluarga_lock();

DROP TRIGGER IF EXISTS trg_enforce_surat_warga ON public.surat_pengantar;
CREATE TRIGGER trg_enforce_surat_warga
BEFORE INSERT OR UPDATE ON public.surat_pengantar
FOR EACH ROW EXECUTE FUNCTION public.enforce_surat_warga_rules();

-- ----------------------------------------------------------------------------
-- 8. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE public.rt_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rt_pengurus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_about ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.keluarga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.warga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kematian ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mutasi_warga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surat_pengantar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.keuangan_rt ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qris_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iuran_warga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agenda ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengumuman ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.berita ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galeri ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengaduan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengaduan_tindak_lanjut ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pesan_kontak ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 9. RLS POLICIES PER TABLE
-- ----------------------------------------------------------------------------

-- rt_settings: Public read, Super Admin write
DROP POLICY IF EXISTS "rt_settings_public_read" ON public.rt_settings;
CREATE POLICY "rt_settings_public_read" ON public.rt_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "rt_settings_super_admin_all" ON public.rt_settings;
CREATE POLICY "rt_settings_super_admin_all" ON public.rt_settings FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- rt_pengurus: Public read, Super Admin write
DROP POLICY IF EXISTS "rt_pengurus_public_read" ON public.rt_pengurus;
CREATE POLICY "rt_pengurus_public_read" ON public.rt_pengurus FOR SELECT USING (true);
DROP POLICY IF EXISTS "rt_pengurus_super_admin_all" ON public.rt_pengurus;
CREATE POLICY "rt_pengurus_super_admin_all" ON public.rt_pengurus FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- app_about: STRICTLY Super Admin only
DROP POLICY IF EXISTS "app_about_super_admin_all" ON public.app_about;
CREATE POLICY "app_about_super_admin_all" ON public.app_about FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- app_users: User can read own profile; Super Admin manages all users & matrix
DROP POLICY IF EXISTS "app_users_self_read" ON public.app_users;
CREATE POLICY "app_users_self_read" ON public.app_users FOR SELECT USING (id = auth.uid() OR public.is_super_admin());
DROP POLICY IF EXISTS "app_users_super_admin_insert" ON public.app_users;
CREATE POLICY "app_users_super_admin_insert" ON public.app_users FOR INSERT WITH CHECK (public.is_super_admin());
DROP POLICY IF EXISTS "app_users_super_admin_update" ON public.app_users;
CREATE POLICY "app_users_super_admin_update" ON public.app_users FOR UPDATE USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());
DROP POLICY IF EXISTS "app_users_super_admin_delete" ON public.app_users;
CREATE POLICY "app_users_super_admin_delete" ON public.app_users FOR DELETE USING (public.is_super_admin());

-- keluarga: Authorized CMS roles OR own household for Portal Warga
DROP POLICY IF EXISTS "keluarga_select" ON public.keluarga;
CREATE POLICY "keluarga_select" ON public.keluarga FOR SELECT USING (
  public.has_permission('keluarga')
  OR public.has_permission('warga')
  OR public.has_permission('kematian')
  OR public.has_permission('iuran')
  OR public.has_permission('laporan')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk())
);
DROP POLICY IF EXISTS "keluarga_insert" ON public.keluarga;
CREATE POLICY "keluarga_insert" ON public.keluarga FOR INSERT WITH CHECK (
  public.has_permission('keluarga')
  OR public.has_permission('warga')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk())
);
DROP POLICY IF EXISTS "keluarga_update" ON public.keluarga;
CREATE POLICY "keluarga_update" ON public.keluarga FOR UPDATE USING (
  public.has_permission('keluarga')
  OR public.has_permission('warga')
  OR public.has_permission('kematian')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk() AND warga_locked = false)
) WITH CHECK (
  public.has_permission('keluarga')
  OR public.has_permission('warga')
  OR public.has_permission('kematian')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk())
);
DROP POLICY IF EXISTS "keluarga_delete" ON public.keluarga;
CREATE POLICY "keluarga_delete" ON public.keluarga FOR DELETE USING (
  public.has_permission('keluarga') OR public.has_permission('warga')
);

-- warga: Authorized CMS roles OR own household for Portal Warga
DROP POLICY IF EXISTS "warga_select" ON public.warga;
CREATE POLICY "warga_select" ON public.warga FOR SELECT USING (
  public.has_permission('warga')
  OR public.has_permission('keluarga')
  OR public.has_permission('kematian')
  OR public.has_permission('surat')
  OR public.has_permission('laporan')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk())
);
DROP POLICY IF EXISTS "warga_insert" ON public.warga;
CREATE POLICY "warga_insert" ON public.warga FOR INSERT WITH CHECK (
  public.has_permission('warga')
  OR public.has_permission('keluarga')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk())
);
DROP POLICY IF EXISTS "warga_update" ON public.warga;
CREATE POLICY "warga_update" ON public.warga FOR UPDATE USING (
  public.has_permission('warga')
  OR public.has_permission('keluarga')
  OR public.has_permission('kematian')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk() AND warga_locked = false)
) WITH CHECK (
  public.has_permission('warga')
  OR public.has_permission('keluarga')
  OR public.has_permission('kematian')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk())
);
DROP POLICY IF EXISTS "warga_delete" ON public.warga;
CREATE POLICY "warga_delete" ON public.warga FOR DELETE USING (
  public.has_permission('warga') OR public.has_permission('keluarga')
);

-- kematian
DROP POLICY IF EXISTS "kematian_select" ON public.kematian;
CREATE POLICY "kematian_select" ON public.kematian FOR SELECT USING (public.has_permission('kematian') OR public.has_permission('laporan'));
DROP POLICY IF EXISTS "kematian_write" ON public.kematian;
CREATE POLICY "kematian_write" ON public.kematian FOR ALL USING (public.has_permission('kematian')) WITH CHECK (public.has_permission('kematian'));

-- mutasi_warga
DROP POLICY IF EXISTS "mutasi_all" ON public.mutasi_warga;
CREATE POLICY "mutasi_all" ON public.mutasi_warga FOR ALL USING (public.has_permission('mutasi')) WITH CHECK (public.has_permission('mutasi'));

-- surat_pengantar
DROP POLICY IF EXISTS "surat_select" ON public.surat_pengantar;
CREATE POLICY "surat_select" ON public.surat_pengantar FOR SELECT USING (
  public.has_permission('surat')
  OR public.has_permission('laporan')
  OR (public.has_permission('portal_warga') AND pemohon_user_id = auth.uid())
);
DROP POLICY IF EXISTS "surat_insert" ON public.surat_pengantar;
CREATE POLICY "surat_insert" ON public.surat_pengantar FOR INSERT WITH CHECK (
  public.has_permission('surat')
  OR (public.has_permission('portal_warga') AND pemohon_user_id = auth.uid())
);
DROP POLICY IF EXISTS "surat_update" ON public.surat_pengantar;
CREATE POLICY "surat_update" ON public.surat_pengantar FOR UPDATE USING (public.has_permission('surat')) WITH CHECK (public.has_permission('surat'));
DROP POLICY IF EXISTS "surat_delete" ON public.surat_pengantar;
CREATE POLICY "surat_delete" ON public.surat_pengantar FOR DELETE USING (public.has_permission('surat'));

-- keuangan_rt
DROP POLICY IF EXISTS "keuangan_select" ON public.keuangan_rt;
CREATE POLICY "keuangan_select" ON public.keuangan_rt FOR SELECT USING (public.has_permission('keuangan') OR public.has_permission('laporan'));
DROP POLICY IF EXISTS "keuangan_write" ON public.keuangan_rt;
CREATE POLICY "keuangan_write" ON public.keuangan_rt FOR ALL USING (public.has_permission('keuangan')) WITH CHECK (public.has_permission('keuangan'));

-- qris_config: Active authenticated users can view; ONLY Super Admin can edit
DROP POLICY IF EXISTS "qris_auth_read" ON public.qris_config;
CREATE POLICY "qris_auth_read" ON public.qris_config FOR SELECT USING (public.current_user_active());
DROP POLICY IF EXISTS "qris_super_admin_write" ON public.qris_config;
CREATE POLICY "qris_super_admin_write" ON public.qris_config FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- iuran_warga
DROP POLICY IF EXISTS "iuran_select" ON public.iuran_warga;
CREATE POLICY "iuran_select" ON public.iuran_warga FOR SELECT USING (
  public.has_permission('iuran')
  OR public.has_permission('laporan')
  OR (public.has_permission('portal_warga') AND no_kk = public.current_user_no_kk())
);
DROP POLICY IF EXISTS "iuran_write" ON public.iuran_warga;
CREATE POLICY "iuran_write" ON public.iuran_warga FOR ALL USING (public.has_permission('iuran')) WITH CHECK (public.has_permission('iuran'));

-- agenda: Public read, module permission write
DROP POLICY IF EXISTS "agenda_public_read" ON public.agenda;
CREATE POLICY "agenda_public_read" ON public.agenda FOR SELECT USING (true);
DROP POLICY IF EXISTS "agenda_write" ON public.agenda;
CREATE POLICY "agenda_write" ON public.agenda FOR ALL USING (public.has_permission('agenda')) WITH CHECK (public.has_permission('agenda'));

-- pengumuman: Public read only Publikasi, module permission reads/writes all
DROP POLICY IF EXISTS "pengumuman_read" ON public.pengumuman;
CREATE POLICY "pengumuman_read" ON public.pengumuman FOR SELECT USING (status = 'Publikasi' OR public.has_permission('pengumuman'));
DROP POLICY IF EXISTS "pengumuman_write" ON public.pengumuman;
CREATE POLICY "pengumuman_write" ON public.pengumuman FOR ALL USING (public.has_permission('pengumuman')) WITH CHECK (public.has_permission('pengumuman'));

-- berita: Public read only Publikasi, module permission reads/writes all
DROP POLICY IF EXISTS "berita_read" ON public.berita;
CREATE POLICY "berita_read" ON public.berita FOR SELECT USING (status = 'Publikasi' OR public.has_permission('berita'));
DROP POLICY IF EXISTS "berita_write" ON public.berita;
CREATE POLICY "berita_write" ON public.berita FOR ALL USING (public.has_permission('berita')) WITH CHECK (public.has_permission('berita'));

-- galeri: Public read, module permission write
DROP POLICY IF EXISTS "galeri_public_read" ON public.galeri;
CREATE POLICY "galeri_public_read" ON public.galeri FOR SELECT USING (true);
DROP POLICY IF EXISTS "galeri_write" ON public.galeri;
CREATE POLICY "galeri_write" ON public.galeri FOR ALL USING (public.has_permission('galeri')) WITH CHECK (public.has_permission('galeri'));

-- pengaduan & pengaduan_tindak_lanjut
DROP POLICY IF EXISTS "pengaduan_select" ON public.pengaduan;
CREATE POLICY "pengaduan_select" ON public.pengaduan FOR SELECT USING (
  public.has_permission('pengaduan')
  OR (public.has_permission('portal_warga') AND pelapor_user_id = auth.uid())
);
DROP POLICY IF EXISTS "pengaduan_insert" ON public.pengaduan;
CREATE POLICY "pengaduan_insert" ON public.pengaduan FOR INSERT WITH CHECK (
  public.has_permission('pengaduan')
  OR (public.has_permission('portal_warga') AND pelapor_user_id = auth.uid())
);
DROP POLICY IF EXISTS "pengaduan_update_delete" ON public.pengaduan;
CREATE POLICY "pengaduan_update_delete" ON public.pengaduan FOR UPDATE USING (public.has_permission('pengaduan')) WITH CHECK (public.has_permission('pengaduan'));
DROP POLICY IF EXISTS "pengaduan_delete" ON public.pengaduan;
CREATE POLICY "pengaduan_delete" ON public.pengaduan FOR DELETE USING (public.has_permission('pengaduan'));

DROP POLICY IF EXISTS "tindak_lanjut_select" ON public.pengaduan_tindak_lanjut;
CREATE POLICY "tindak_lanjut_select" ON public.pengaduan_tindak_lanjut FOR SELECT USING (
  public.has_permission('pengaduan')
  OR EXISTS (
    SELECT 1 FROM public.pengaduan p
    WHERE p.id = pengaduan_id AND p.pelapor_user_id = auth.uid()
  )
);
DROP POLICY IF EXISTS "tindak_lanjut_write" ON public.pengaduan_tindak_lanjut;
CREATE POLICY "tindak_lanjut_write" ON public.pengaduan_tindak_lanjut FOR ALL USING (public.has_permission('pengaduan')) WITH CHECK (public.has_permission('pengaduan'));

-- pesan_kontak: Public insert, admin/pengaduan read
DROP POLICY IF EXISTS "pesan_kontak_public_insert" ON public.pesan_kontak;
CREATE POLICY "pesan_kontak_public_insert" ON public.pesan_kontak FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "pesan_kontak_admin_read" ON public.pesan_kontak;
CREATE POLICY "pesan_kontak_admin_read" ON public.pesan_kontak FOR SELECT USING (public.is_super_admin() OR public.has_permission('pengaduan'));
DROP POLICY IF EXISTS "pesan_kontak_admin_update" ON public.pesan_kontak;
CREATE POLICY "pesan_kontak_admin_update" ON public.pesan_kontak FOR UPDATE USING (public.is_super_admin() OR public.has_permission('pengaduan'));

-- audit_logs: Active users can insert; ONLY Super Admin can read; NO update/delete
DROP POLICY IF EXISTS "audit_logs_super_admin_read" ON public.audit_logs;
CREATE POLICY "audit_logs_super_admin_read" ON public.audit_logs FOR SELECT USING (public.is_super_admin());
DROP POLICY IF EXISTS "audit_logs_active_insert" ON public.audit_logs;
CREATE POLICY "audit_logs_active_insert" ON public.audit_logs FOR INSERT WITH CHECK (public.current_user_active());
