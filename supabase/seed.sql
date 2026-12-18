-- ============================================================================
-- SIMART (Sistem Informasi Manajemen Administrasi RT)
-- Seed Data Awal (Opsional untuk mengisi data awal RT pada database baru)
-- Jalankan di Supabase SQL Editor setelah menjalankan 001 & 002 migrations.
-- ============================================================================

INSERT INTO public.rt_settings (
  id, app_name, tagline, rt_name, kelurahan, kecamatan, kota,
  alamat_sekretariat, telepon, whatsapp, email, jam_layanan, nama_ketua_rt,
  sambutan_ketua, visi, misi, format_nomor_surat
) VALUES (
  1,
  'SIMART',
  'Digitalisasi Administrasi, Membangun Lingkungan Lebih Terorganisir.',
  'RT 019 / RW 002',
  'Desa Purwodadi',
  'Kec. Tebing Tinggi',
  'Kota Nusantara',
  'Jl. Kelapa Gading, TSM Blok.E, Dsn.Rimbo Asri',
  '(0877) 5444-7272',
  '0877-5444-7272',
  'wahid.abdur.rohman1922@gmail.com',
  'Senin - Sabtu, 08.00 - 20.00 WIB',
  'Sutarman',
  'Selamat datang di portal digital resmi RT 019 / RW 002. Melalui SIMART, kami berkomitmen menghadirkan pelayanan administrasi yang cepat, transparan, dan modern bagi seluruh warga lingkungan kita.',
  'Mewujudkan lingkungan RT 019 yang aman, guyub, transparan, dan terdigitalisasi secara profesional.',
  '[
    "Menyediakan layanan surat menyurat warga secara cepat dan terdokumentasi.",
    "Menjaga transparansi pengelolaan kas dan iuran lingkungan setiap bulan.",
    "Mendorong partisipasi warga dalam kegiatan sosial, kebersihan, dan keamanan."
  ]'::jsonb,
  '019/RT019-RW002/XII/2026'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.rt_pengurus (nama, jabatan, periode, kontak, urutan)
SELECT * FROM (VALUES
  ('H. Bambang Sutrisno', 'Ketua RT 019', '2024 - 2027', '0812-1000-0001', 1),
  ('Rina Kusuma, S.E.', 'Sekretaris RT', '2024 - 2027', '0812-1000-0002', 2),
  ('Dedi Prasetyo', 'Bendahara RT', '2024 - 2027', '0812-1000-0003', 3),
  ('Slamet Riyadi', 'Seksi Keamanan', '2024 - 2027', '0812-1000-0004', 4),
  ('Siti Aminah', 'Seksi Kebersihan & PKK', '2024 - 2027', '0812-1000-0005', 5),
  ('Fajar Nugroho', 'Seksi Pemuda & Olahraga', '2024 - 2027', '0812-1000-0006', 6)
) AS v(nama, jabatan, periode, kontak, urutan)
WHERE NOT EXISTS (SELECT 1 FROM public.rt_pengurus);

INSERT INTO public.app_about (
  id, app_version, release_year, about_app_title, about_app_description, tech_stack,
  programmer_name, programmer_role, programmer_bio, programmer_location, programmer_email, programmer_github
) VALUES (
  1,
  'v1.0.0 Production',
  '2026',
  'Tentang Pembuatan Aplikasi SIMART',
  'SIMART (Sistem Informasi Manajemen Administrasi RT) dirancang untuk mendigitalisasi tata kelola administrasi Rukun Tetangga secara terpadu, mulai dari kependudukan, surat pengantar, transparansi kas & iuran, hingga portal mandiri warga.',
  '["React.js", "Tailwind CSS", "Recharts", "Supabase PostgreSQL & RLS", "Responsive SaaS UI"]'::jsonb,
  'Wahid Abdurrohman',
  'Design, IT and Programmer Full Stack Developer',
  'Pengembang perangkat lunak yang berfokus pada sistem informasi pemerintahan digital, arsitektur frontend modern, serta pengalaman pengguna yang bersih dan mudah diakses seluruh kalangan.',
  'Sleman, Yogyakarta, Indonesia',
  'wahid.abdur.rohman1922@gmail.com',
  'github.com/wahidabdurrohman1922'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.qris_config (id, merchant_name, nmid, nominal_default, keterangan, is_active)
VALUES (
  1,
  'KAS RT 019 / RW 002 PURWODADI',
  'ID10260000400201',
  75000,
  'Scan QRIS resmi RT 019 untuk pembayaran iuran bulanan. Simpan bukti transfer untuk verifikasi Bendahara RT.',
  true
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.keluarga (id, no_kk, kepala_keluarga, nik_kepala, alamat, rt_rw, status_rumah, jumlah_anggota, tanggal_terdaftar, warga_locked) VALUES
('KK-01', '3372011001200001', 'Budi Santoso', '3372011205850001', 'Jl. Melati Indah Blok A No. 01', 'RT 019 / RW 002', 'Milik Sendiri', 3, '2020-01-10', false),
('KK-02', '3372011001200002', 'Hendra Wijaya', '3372011402800004', 'Jl. Melati Indah Blok A No. 04', 'RT 019 / RW 002', 'Milik Sendiri', 2, '2019-06-15', true),
('KK-03', '3372011001200003', 'Agus Setiawan', '3372010509920006', 'Jl. Melati Indah Blok B No. 07', 'RT 019 / RW 002', 'Kontrak', 2, '2025-11-18', true),
('KK-04', '33720110012000₀₄', 'Sutarman', '3372₀₁₁₁₀₁₇₅₀₀₀₈', 'Jl. Melati Indah Blok B No. 12', 'RT ０１９ / RW ００２', 'Milik Sendiri', 3, '２０１８-０３-０１', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.warga (id, keluarga_id, nik, no_kk, nama, jk, tempat_lahir, tgl_lahir, agama, status_kawin, pendidikan, pekerjaan, gol_darah, telepon, alamat, no_rumah, hubungan, status_tinggal, aktif, warga_locked) VALUES
('WRG-001', 'KK-01', '3372011205850001', '3372011001200001', 'Budi Santoso', 'Laki-laki', 'Sleman', '1985-05-12', 'Islam', 'Kawin', 'S1', 'Karyawan Swasta', 'O', '0812-3000-0101', 'Jl. Melati Indah Blok A', 'A-01', 'Kepala Keluarga', 'Tetap', true, false),
('WRG-002', 'KK-01', '3372015508880002', '3372011001200001', 'Dewi Lestari', 'Perempuan', 'Bantul', '1988-08-15', 'Islam', 'Kawin', 'D3', 'Ibu Rumah Tangga', 'A', '0812-3000-0102', 'Jl. Melati Indah Blok A', 'A-01', 'Istri', 'Tetap', true, false),
('WRG-003', 'KK-01', '3372012003120003', '3372011001200001', 'Raka Pratama', 'Laki-laki', 'Yogyakarta', '2012-03-20', 'Islam', 'Belum Kawin', 'SMP', 'Pelajar', 'O', '-', 'Jl. Melati Indah Blok A', 'A-01', 'Anak', 'Tetap', true, false),
('WRG-004', 'KK-02', '3372011402800004', '3372011001200002', 'Hendra Wijaya', 'Laki-laki', 'Magelang', '1980-02-14', 'Kristen', 'Kawin', 'S1', 'Wiraswasta', 'B', '0812-3000-0104', 'Jl. Melati Indah Blok A', 'A-04', 'Kepala Keluarga', 'Tetap', true, true),
('WRG-005', 'KK-02', '3372014911830005', '3372011001200002', 'Sari Wulandari', 'Perempuan', 'Klaten', '1983-11-09', 'Kristen', 'Kawin', 'S1', 'Guru', 'AB', '0812-3000-0105', 'Jl. Melati Indah Blok A', 'A-04', 'Istri', 'Tetap', true, true),
('WRG-006', 'KK-03', '3372010509920006', '3372011001200003', 'Agus Setiawan', 'Laki-laki', 'Solo', '1992-09-05', 'Islam', 'Kawin', 'S1', 'Desainer Grafis', 'A', '0812-3000-0106', 'Jl. Melati Indah Blok B', 'B-07', 'Kepala Keluarga', 'Kontrak', true, true),
('WRG-007', 'KK-03', '3372015204940007', '3372011001200003', 'Nadia Putri', 'Perempuan', 'Semarang', '1994-04-12', 'Islam', 'Kawin', 'S1', 'Akuntan', 'B', '0812-3000-0107', 'Jl. Melati Indah Blok B', 'B-07', 'Istri', 'Kontrak', true, true),
('WRG-008', 'KK-04', '3372011101750008', '3372011001200004', 'Sutarman', 'Laki-laki', 'Yogyakarta', '1975-01-11', 'Islam', 'Kawin', 'S2', 'PNS', 'O', '0812-1000-0001', 'Jl. Melati Indah Blok B', 'B-12', 'Kepala Keluarga', 'Tetap', true, true),
('WRG-009', 'KK-04', '3372016107780009', '3372011001200004', 'Hj. Endang Rahayu', 'Perempuan', 'Purworejo', '1978-07-21', 'Islam', 'Kawin', 'S1', 'Wirausaha', 'A', '0812-3000-0109', 'Jl. Melati Indah Blok B', 'B-12', 'Istri', 'Tetap', true, true),
('WRG-010', 'KK-04', '3372012306990010', '33720110012000₀₄', 'Dimas Saputra', 'Laki-laki', 'Yogyakarta', '1999-₀6-23', 'Islam', 'Belum Kawin', 'SMA', 'Mahasiswa', 'O', '₀8₁₂-3₀₀₀-₀₁₁₀', 'Jl. Melati Indah Blok B', 'B-₁₂', 'Anak', 'Tetap', true, true),
('WRG-₀₁₁',
'KK-₀₁',
'3372₀₁₀₂₀₄₅₀₀₀₁₁',
'3372₀₁₁₀₀₁₂₀₀₀₀₁',
'H. Suryadi (Alm.)',
'Laki-laki',
'Sleman',
'１９５０-０４-０２',
'Islam',
'Cerai Mati',
'SMA',
'Pensiunan',
'O',
'-',
'Jl. Melati Indah Blok A',
'A-０１',
'Orang Tua',
'Meninggal',
false,
false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.kematian (id, warga_id, keluarga_id, no_kk, nama_warga, nik, tanggal_meninggal, tempat_meninggal, penyebab, nama_pelapor, surat_kematian_nama) VALUES
('KMT-01', 'WRG-011', 'KK-01', '3372011001200001', 'H. Suryadi (Alm.)', '3372010204500011', '2026-11-22', 'RSUP Dr. Sardjito Yogyakarta', 'Sakit usia lanjut', 'Budi Santoso', 'SKK-20261122-Suryadi.pdf')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.mutasi_warga (id, tanggal, nama, jenis, alamat_asal, alamat_tujuan, keterangan) VALUES
('MUT-01', '2026-11-18', 'Agus Setiawan & Keluarga', 'Warga Masuk', 'Kel. Sumber, Solo', 'Blok B No. 07', 'Pindah domisili kerja (kontrak 2 tahun)'),
('MUT-02', '2026-10-04', 'Yusuf Kurniawan', 'Warga Keluar', 'Blok C No. 02', 'Jakarta Selatan', 'Mutasi tugas kantor pusat'),
('MUT-03', '2026-09-12', 'Hendra Wijaya', 'Perubahan Alamat', 'Blok C No. 05', 'Blok A No. 04', 'Pindah ke rumah baru dalam satu RT')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.surat_pengantar (id, nomor_surat, warga_id, pemohon, nik, jenis, keperluan, tanggal_pengajuan, status, catatan) VALUES
('SRT-001', '001/RT04/XII/2026', 'WRG-001', 'Budi Santoso', '3372011205850001', 'Surat Pengantar Pembuatan KK / NIK', 'Pembaruan data Kartu Keluarga dan penambahan anggota keluarga', '2026-12-10', 'Diterbitkan', 'Disetujui Ketua RT'),
('SRT-002', '-', 'WRG-006', 'Agus Setiawan', '3372010509920006', 'Surat Pengantar Domisili', 'Pendaftaran sekolah anak dan administrasi pembukaan rekening bank', '2026-12-14', 'Menunggu', ''),
('SRT-003', '-', 'WRG-004', 'Hendra Wijaya', '3372011402800004', 'Surat Pengantar Usaha / Keramaian / Kegiatan Warga', 'Keterangan izin lingkungan untuk usaha mikro kuliner rumahan', '2026-12-15', 'Verifikasi', 'Berkas KTP sudah sesuai'),
('SRT-004', '002/RT04/XII/2026', 'WRG-010', 'Dimas Saputra', '3372012306990010', 'Surat Pengantar Keterangan Tidak Mampu (SKTM)', 'Pengajuan keringanan biaya UKT dan beasiswa kuliah', '2026-12-08', 'Disetujui', 'Siap cetak')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.keuangan_rt (id, tanggal, jenis, kategori, nominal, keterangan, bukti_nama) VALUES
('TRX-01', '2026-12-01', 'Masuk', 'Iuran Bulanan', 3450000, 'Rekap iuran kebersihan & keamanan warga', 'BKT-20261201.pdf'),
('TRX-02', '2026-12-05', 'Keluar', 'Keamanan', 1200000, 'Honor petugas ronda malam bulan Desember', 'KW-20261205.jpg'),
('TRX-03', '2026-12-07', 'Keluar', 'Kebersihan', 650000, 'Retribusi pengangkutan sampah lingkungan', 'KW-20261207.jpg'),
('TRX-04', '2026-12-10', 'Masuk', 'Donasi', 1000000, 'Sumbangan perbaikan lampu jalan Blok B', 'TRF-20261210.png'),
('TRX-05', '2026-12-12', 'Keluar', 'Infrastruktur', 850000, 'Pembelian 4 unit lampu LED PJU & kabel', 'NT-20261212.jpg')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.iuran_warga (id, keluarga_id, no_kk, nama_keluarga, jenis_iuran, periode, nominal, status, tanggal_bayar) VALUES
('IUR-01', 'KK-01', '3372011001200001', 'Budi Santoso', 'Iuran Kebersihan & Keamanan', 'Desember 2026', 75000, 'Belum Bayar', NULL),
('IUR-02', 'KK-01', '3372011001200001', 'Budi Santoso', 'Iuran Kebersihan & Keamanan', 'November 2026', 75000, 'Lunas', '2026-11-05'),
('IUR-03', 'KK-02', '3372011001200002', 'Hendra Wijaya', 'Iuran Kebersihan & Keamanan', 'Desember 2026', 75000, 'Lunas', '2026-12-03'),
('IUR-04', 'KK-03', '3372011001200003', 'Agus Setiawan', 'Iuran Kebersihan & Keamanan', 'Desember 2026', 75000, 'Tunggakan', NULL),
('IUR-05', 'KK-04', '3372011001200004', 'H. Bambang Sutrisno', 'Iuran Kebersihan & Keamanan', 'Desember 2026', 75000, 'Lunas', '2026-12-02'),
('IUR-06', 'KK-02', '3372011001200002', 'Hendra Wijaya', 'Iuran Kebersihan & Keamanan', 'November 2026', 75000, 'Lunas', '2026-11-04'),
('IUR-07', 'KK-03', '3372011001200003', 'Agus Setiawan', 'Iuran Kebersihan & Keamanan', 'November 2026', 75000, 'Lunas', '2026-11-09'),
('IUR-08', 'KK-04', '3372011001200004', 'H. Bambang Sutrisno', 'Iuran Kebersihan & Keamanan', 'November 2026', 75000, 'Lunas', '2026-11-02')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.agenda (id, judul, tanggal, waktu, lokasi, penanggung_jawab, status, deskripsi) VALUES
('AGD-01', 'Kerja Bakti Pembersihan Saluran Air', '2026-12-20', '07.00 - 10.00 WIB', 'Sepanjang Jalan Blok A & B', 'Seksi Kebersihan', 'Akan Datang', 'Antisipasi musim hujan dengan membersihkan selokan dan memangkas ranting pohon.'),
('AGD-02', 'Rapat Koordinasi Akhir Tahun & Laporan Kas', '2026-12-27', '19.30 - 21.30 WIB', 'Balai Warga RT 004', 'Ketua & Bendahara RT', 'Akan Datang', 'Penyampaian laporan keuangan tahunan dan rencana program kerja 2027.'),
('AGD-03', 'Posyandu Balita & Lansia Bulanan', '2026-12-10', '08.30 - 11.00 WIB', 'Pendopo Blok B', 'Ibu-ibu PKK', 'Selesai', 'Pemeriksaan kesehatan rutin, penimbangan balita, dan pembagian PMT.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.pengumuman (id, judul, kategori, tanggal, status, isi) VALUES
('PNG-01', 'Jadwal Pemadaman Listrik Terencana PLN Wilayah Timur', 'Penting', '2026-12-15', 'Publikasi', 'Diberitahukan kepada seluruh warga RT 004 bahwa pada hari Jumat pukul 09.00-13.00 WIB akan dilakukan pemeliharaan jaringan listrik oleh PLN.'),
('PNG-02', 'Batas Waktu Pembayaran Iuran Lingkungan Desember 2026', 'Keuangan', '2026-12-12', 'Publikasi', 'Mohon seluruh kepala keluarga menyelesaikan iuran kebersihan & keamanan sebelum tanggal 25 Desember 2026 melalui Bendahara atau QRIS resmi RT.'),
('PNG-03', 'Imbauan Keamanan Pintu Gerbang Malam Hari', 'Keamanan', '2026-12-05', 'Arsip', 'Mulai pukul 22.30 WIB akses gerbang utara ditutup sementara, akses keluar masuk difokuskan melalui pos jaga utama.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.berita (id, judul, kategori, penulis, tanggal, status, ringkasan, isi, warna_cover) VALUES
('BRT-01', 'Warga RT 004 Resmikan Program Bank Sampah Digital', 'Lingkungan', 'Rina Kusuma', '2026-12-11', 'Publikasi', 'Inovasi pemilahan sampah rumah tangga kini dicatat secara transparan untuk mendukung kas kebersihan lingkungan.', 'Sebanyak 42 kepala keluarga berpartisipasi aktif dalam peluncuran Bank Sampah Harmoni. Hasil penjualan sampah terpilah akan dikembalikan menjadi tabungan warga dan dana penghijauan taman RT.', 'from-blue-600 to-indigo-700'),
('BRT-02', 'Pemasangan 4 Titik Lampu LED PJU Hemat Energi di Blok B', 'Infrastruktur', 'H. Bambang Sutrisno', '2026-12-06', 'Publikasi', 'Penerangan jalan lingkungan ditingkatkan demi keamanan dan kenyamanan warga saat beraktivitas di malam hari.', 'Menggunakan alokasi kas infrastruktur dan donasi swadaya warga, pengurus RT telah menyelesaikan pemasangan empat titik lampu LED berdaya rendah namun terang maksimal.', 'from-emerald-600 to-teal-700'),
('BRT-03', 'Persiapan Lomba Kebersihan Antar-RT Tingkat Kelurahan', 'Kegiatan', 'Siti Aminah', '2026-12-14', 'Draft', 'Tim PKK dan Karang Taruna menyusun konsep taman toga serta mural edukatif di sudut jalan utama.', 'Draft artikel persiapan lomba kebersihan kelurahan tahun 2027 yang melibatkan seluruh blok perumahan.', 'from-amber-500 to-orange-600')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.galeri (id, judul, album, tanggal, deskripsi, warna) VALUES
('GAL-01', 'Kerja Bakti Minggu Pagi', 'Lingkungan', '2026-11-24', 'Gotong royong pengecatan trotoar dan penanaman tanaman hias.', 'from-sky-500 to-blue-700'),
('GAL-02', 'Rapat Bulanan Pengurus & Warga', 'Musyawarah', '2026-11-15', 'Diskusi terbuka mengenai digitalisasi administrasi menggunakan SIMART.', 'from-indigo-500 to-purple-700'),
('GAL-03', 'Kegiatan Posyandu Ceria', 'Sosial', '2026-12-10', 'Pelayanan cek tekanan darah lansia dan imunisasi balita.', 'from-emerald-500 to-green-700'),
('GAL-04', 'Senam Sehat Minggu Pagi', 'Olahraga', '2026-12-01', 'Senam bersama di lapangan serbaguna diikuti 50+ warga.', 'from-rose-500 to-pink-700')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.pengaduan (id, pelapor, kategori, judul, tanggal, status, isi) VALUES
('ADU-01', 'Budi Santoso', 'Fasilitas Umum', 'Lampu PJU dekat pertigaan Blok A berkedip', '2026-12-13', 'Diproses', 'Lampu jalan nomor 3 di pertigaan Blok A mulai berkedip sejak 2 hari lalu, mohon pengecekan.'),
('ADU-02', 'Agus Setiawan', 'Kebersihan', 'Usulan penambahan tempat sampah terpilah di taman', '2026-12-09', 'Selesai', 'Agar pengunjung taman bermain anak tidak membuang sampah plastik sembarangan.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.pengaduan_tindak_lanjut (pengaduan_id, waktu, oleh, catatan)
SELECT * FROM (VALUES
  ('ADU-01', '2026-12-13 19:20:00+07'::timestamptz, 'Sekretaris RT', 'Laporan diterima dan diteruskan ke Seksi Infrastruktur.'),
  ('ADU-01', '2026-12-14 09:00:00+07'::timestamptz, 'Seksi Keamanan', 'Teknisi dijadwalkan mengganti driver LED sore ini.'),
  ('ADU-02', '2026-12-09 14:15:00+07'::timestamptz, 'Ketua RT', 'Usulan disetujui menggunakan kas kebersihan.'),
  ('ADU-02', '2026-12-11 10:30:00+07'::timestamptz, 'Seksi Kebersihan', '2 unit tempat sampah organik & anorganik sudah terpasang.')
) AS v(pengaduan_id, waktu, oleh, catatan)
WHERE NOT EXISTS (SELECT 1 FROM public.pengaduan_tindak_lanjut);
