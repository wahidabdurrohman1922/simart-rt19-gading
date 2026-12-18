import React, { createContext, useContext, useState, useMemo, useEffect, useRef } from 'react';
import {
  LayoutDashboard, Users, Home, ArrowLeftRight, FileText, Wallet, Receipt,
  Calendar, Megaphone, Newspaper, Image, MessageSquareWarning, BarChart3,
  UserCog, History, Settings, LogOut, Menu, X, Sun, Moon, Search, Plus,
  Edit3, Trash2, Eye, Download, Upload, CheckCircle2, XCircle, Clock,
  AlertTriangle, Shield, ShieldCheck, Phone, Mail, MapPin, ChevronRight,
  ChevronLeft, Printer, Building2, Lock, Info, Check, ArrowRight, Send,
  Camera, Code2, Layers, Globe, ShieldAlert, PanelLeftClose, PanelLeftOpen,
  Award, QrCode, ZoomIn, ZoomOut, RotateCcw, UserX,
  Crop, Crosshair, Move, ArrowUp, ArrowDown, ArrowLeft
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  fetchPublicData,
  fetchAuthenticatedData,
  mapAppUserFromDb,
  dbInsertAuditLog,
  dbSaveSettings,
  dbSaveAbout,
  dbSaveQris,
  dbUpsertWarga,
  dbDeleteWarga,
  dbUpsertKeluarga,
  dbDeleteKeluarga,
  dbUpsertKematian,
  dbDeleteKematian,
  dbInsertMutasi,
  dbUpsertSurat,
  dbInsertKeuangan,
  dbUpsertIuran,
  dbInsertAgenda,
  dbDeleteAgenda,
  dbInsertPengumuman,
  dbDeletePengumuman,
  dbInsertBerita,
  dbDeleteBerita,
  dbInsertGaleri,
  dbDeleteGaleri,
  dbInsertPengaduan,
  dbUpdatePengaduanStatus,
  dbInsertTindakLanjut,
  dbInsertPesanKontak,
  dbAdminCreateUser,
  dbAdminUpdateUserMatrix,
  dbAdminDeleteUser,
} from './services/simartDb';

declare global {
  interface Window {
    html2canvas?: any;
    jspdf?: any;
  }
}

// ============================================================================
// 1. INITIAL DEMO DATA (REALISTIC DUMMY DATA - NO REAL PERSONAL DATA)
// ============================================================================

const INITIAL_SETTINGS = {
  appName: 'SIMART',
  tagline: 'Digitalisasi Administrasi, Membangun Lingkungan Lebih Terorganisir.',
  rtName: 'RT 004 / RW 002',
  kelurahan: 'Kelurahan Harmoni',
  kecamatan: 'Kecamatan Sejahtera',
  kota: 'Kota Nusantara',
  alamatSekretariat: 'Jl. Melati Indah No. 12, Blok B, Perumahan Harmoni',
  telepon: '(0274) 555-0148',
  whatsapp: '0812-3456-7890',
  email: 'sekretariat@rt004harmoni.demo.id',
  jamLayanan: 'Senin - Sabtu, 08.00 - 20.00 WIB',
  namaKetuaRt: 'H. Bambang Sutrisno',
  sambutanKetua:
    'Selamat datang di portal digital resmi RT 004 / RW 002. Melalui SIMART, kami berkomitmen menghadirkan pelayanan administrasi yang cepat, transparan, dan modern bagi seluruh warga lingkungan kita.',
  visi: 'Mewujudkan lingkungan RT 004 yang aman, guyub, transparan, dan terdigitalisasi secara profesional.',
  misi: [
    'Menyediakan layanan surat menyurat warga secara cepat dan terdokumentasi.',
    'Menjaga transparansi pengelolaan kas dan iuran lingkungan setiap bulan.',
    'Mendorong partisipasi warga dalam kegiatan sosial, kebersihan, dan keamanan.',
  ],
  formatNomorSurat: '004/RT04-RW02/XII/2026',
  pengurus: [
    { id: 1, nama: 'H. Bambang Sutrisno', jabatan: 'Ketua RT 004', periode: '2024 - 2027', kontak: '0812-1000-0001' },
    { id: 2, nama: 'Rina Kusuma, S.E.', jabatan: 'Sekretaris RT', periode: '2024 - 2027', kontak: '0812-1000-0002' },
    { id: 3, nama: 'Dedi Prasetyo', jabatan: 'Bendahara RT', periode: '2024 - 2027', kontak: '0812-1000-0003' },
    { id: 4, nama: 'Slamet Riyadi', jabatan: 'Seksi Keamanan', periode: '2024 - 2027', kontak: '0812-1000-0004' },
    { id: 5, nama: 'Siti Aminah', jabatan: 'Seksi Kebersihan & PKK', periode: '2024 - 2027', kontak: '0812-1000-0005' },
    { id: 6, nama: 'Fajar Nugroho', jabatan: 'Seksi Pemuda & Olahraga', periode: '2024 - 2027', kontak: '0812-1000-0006' },
  ],
};

const INITIAL_ABOUT = {
  appVersion: 'v1.0.0 Prototype',
  releaseYear: '2026',
  aboutAppTitle: 'Tentang Pembuatan Aplikasi SIMART',
  aboutAppDescription:
    'SIMART (Sistem Informasi Manajemen Administrasi RT) dirancang untuk mendigitalisasi tata kelola administrasi Rukun Tetangga secara terpadu, mulai dari kependudukan, surat pengantar, transparansi kas & iuran, hingga portal mandiri warga.',
  techStack: ['React.js', 'Tailwind CSS', 'Recharts', 'Supabase Ready', 'Responsive SaaS UI'],
  programmerName: 'Arif Rahman Hakim, S.Kom.',
  programmerRole: 'Lead Product Designer & Fullstack Engineer',
  programmerBio:
    'Pengembang perangkat lunak yang berfokus pada sistem informasi pemerintahan digital, arsitektur frontend modern, serta pengalaman pengguna yang bersih dan mudah diakses seluruh kalangan.',
  programmerLocation: 'Yogyakarta, Indonesia',
  programmerEmail: 'developer@simart.demo.id',
  programmerGithub: 'github.com/simart-dev',
  programmerPhoto: '',
};

const INITIAL_WARGA = [
  { id: 'WRG-001', nik: '3372011205850001', noKk: '3372011001200001', nama: 'Budi Santoso', jk: 'Laki-laki', tempatLahir: 'Sleman', tglLahir: '1985-05-12', agama: 'Islam', statusKawin: 'Kawin', pendidikan: 'S1', pekerjaan: 'Karyawan Swasta', golDarah: 'O', telepon: '0812-3000-0101', alamat: 'Jl. Melati Indah Blok A', noRumah: 'A-01', hubungan: 'Kepala Keluarga', statusTinggal: 'Tetap', foto: '', aktif: true, wargaLocked: false },
  { id: 'WRG-002', nik: '3372015508880002', noKk: '3372011001200001', nama: 'Dewi Lestari', jk: 'Perempuan', tempatLahir: 'Bantul', tglLahir: '1988-08-15', agama: 'Islam', statusKawin: 'Kawin', pendidikan: 'D3', pekerjaan: 'Ibu Rumah Tangga', golDarah: 'A', telepon: '0812-3000-0102', alamat: 'Jl. Melati Indah Blok A', noRumah: 'A-01', hubungan: 'Istri', statusTinggal: 'Tetap', foto: '', aktif: true, wargaLocked: false },
  { id: 'WRG-003', nik: '3372012003120003', noKk: '3372011001200001', nama: 'Raka Pratama', jk: 'Laki-laki', tempatLahir: 'Yogyakarta', tglLahir: '2012-03-20', agama: 'Islam', statusKawin: 'Belum Kawin', pendidikan: 'SMP', pekerjaan: 'Pelajar', golDarah: 'O', telepon: '-', alamat: 'Jl. Melati Indah Blok A', noRumah: 'A-01', hubungan: 'Anak', statusTinggal: 'Tetap', foto: '', aktif: true, wargaLocked: false },
  { id: 'WRG-004', nik: '3372011402800004', noKk: '3372011001200002', nama: 'Hendra Wijaya', jk: 'Laki-laki', tempatLahir: 'Magelang', tglLahir: '1980-02-14', agama: 'Kristen', statusKawin: 'Kawin', pendidikan: 'S1', pekerjaan: 'Wiraswasta', golDarah: 'B', telepon: '0812-3000-0104', alamat: 'Jl. Melati Indah Blok A', noRumah: 'A-04', hubungan: 'Kepala Keluarga', statusTinggal: 'Tetap', foto: '', aktif: true, wargaLocked: true },
  { id: 'WRG-005', nik: '3372014911830005', noKk: '3372011001200002', nama: 'Sari Wulandari', jk: 'Perempuan', tempatLahir: 'Klaten', tglLahir: '1983-11-09', agama: 'Kristen', statusKawin: 'Kawin', pendidikan: 'S1', pekerjaan: 'Guru', golDarah: 'AB', telepon: '0812-3000-0105', alamat: 'Jl. Melati Indah Blok A', noRumah: 'A-04', hubungan: 'Istri', statusTinggal: 'Tetap', foto: '', aktif: true, wargaLocked: true },
  { id: 'WRG-006', nik: '3372010509920006', noKk: '3372011001200003', nama: 'Agus Setiawan', jk: 'Laki-laki', tempatLahir: 'Solo', tglLahir: '1992-09-05', agama: 'Islam', statusKawin: 'Kawin', pendidikan: 'S1', pekerjaan: 'Desainer Grafis', golDarah: 'A', telepon: '0812-3000-0106', alamat: 'Jl. Melati Indah Blok B', noRumah: 'B-07', hubungan: 'Kepala Keluarga', statusTinggal: 'Kontrak', foto: '', aktif: true, wargaLocked: true },
  { id: 'WRG-007', nik: '3372015204940007', noKk: '3372011001200003', nama: 'Nadia Putri', jk: 'Perempuan', tempatLahir: 'Semarang', tglLahir: '1994-04-12', agama: 'Islam', statusKawin: 'Kawin', pendidikan: 'S1', pekerjaan: 'Akuntan', golDarah: 'B', telepon: '0812-3000-0107', alamat: 'Jl. Melati Indah Blok B', noRumah: 'B-07', hubungan: 'Istri', statusTinggal: 'Kontrak', foto: '', aktif: true, wargaLocked: true },
  { id: 'WRG-008', nik: '3372011101750008', noKk: '3372011001200004', nama: 'H. Bambang Sutrisno', jk: 'Laki-laki', tempatLahir: 'Yogyakarta', tglLahir: '1975-01-11', agama: 'Islam', statusKawin: 'Kawin', pendidikan: 'S2', pekerjaan: 'PNS', golDarah: 'O', telepon: '0812-1000-0001', alamat: 'Jl. Melati Indah Blok B', noRumah: 'B-12', hubungan: 'Kepala Keluarga', statusTinggal: 'Tetap', foto: '', aktif: true, wargaLocked: true },
  { id: 'WRG-009', nik: '3372016107780009', noKk: '3372011001200004', nama: 'Hj. Endang Rahayu', jk: 'Perempuan', tempatLahir: 'Purworejo', tglLahir: '1978-07-21', agama: 'Islam', statusKawin: 'Kawin', pendidikan: 'S1', pekerjaan: 'Wirausaha', golDarah: 'A', telepon: '0812-3000-0109', alamat: 'Jl. Melati Indah Blok B', noRumah: 'B-12', hubungan: 'Istri', statusTinggal: 'Tetap', foto: '', aktif: true, wargaLocked: true },
  { id: 'WRG-010', nik: '3372012306990010', noKk: '3372011001200004', nama: 'Dimas Saputra', jk: 'Laki-laki', tempatLahir: 'Yogyakarta', tglLahir: '1999-06-23', agama: 'Islam', statusKawin: 'Belum Kawin', pendidikan: 'SMA', pekerjaan: 'Mahasiswa', golDarah: 'O', telepon: '0812-3000-0110', alamat: 'Jl. Melati Indah Blok B', noRumah: 'B-12', hubungan: 'Anak', statusTinggal: 'Tetap', foto: '', aktif: true, wargaLocked: true },
  { id: 'WRG-011', nik: '3372010204500011', noKk: '3372011001200001', nama: 'H. Suryadi (Alm.)', jk: 'Laki-laki', tempatLahir: 'Sleman', tglLahir: '1950-04-02', agama: 'Islam', statusKawin: 'Cerai Mati', pendidikan: 'SMA', pekerjaan: 'Pensiunan', golDarah: 'O', telepon: '-', alamat: 'Jl. Melati Indah Blok A', noRumah: 'A-01', hubungan: 'Orang Tua', statusTinggal: 'Meninggal', foto: '', aktif: false, wargaLocked: false },
];

const INITIAL_KEMATIAN = [
  {
    id: 'KMT-01',
    wargaId: 'WRG-011',
    noKk: '3372011001200001',
    namaWarga: 'H. Suryadi (Alm.)',
    nik: '3372010204500011',
    tanggalMeninggal: '2026-11-22',
    tempatMeninggal: 'RSUP Dr. Sardjito Yogyakarta',
    penyebab: 'Sakit usia lanjut',
    namaPelapor: 'Budi Santoso',
    suratKematian: '',
    suratKematianNama: 'SKK-20261122-Suryadi.pdf',
  },
];

const INITIAL_KELUARGA = [
  { id: 'KK-01', noKk: '3372011001200001', kepalaKeluarga: 'Budi Santoso', nikKepala: '3372011205850001', fotoKepala: '', alamat: 'Jl. Melati Indah Blok A No. 01', rtRw: 'RT 004 / RW 002', statusRumah: 'Milik Sendiri', jumlahAnggota: 3, tanggalTerdaftar: '2020-01-10', scanKk: '', wargaLocked: false },
  { id: 'KK-02', noKk: '3372011001200002', kepalaKeluarga: 'Hendra Wijaya', nikKepala: '3372011402800004', fotoKepala: '', alamat: 'Jl. Melati Indah Blok A No. 04', rtRw: 'RT 004 / RW 002', statusRumah: 'Milik Sendiri', jumlahAnggota: 2, tanggalTerdaftar: '2019-06-15', scanKk: '', wargaLocked: true },
  { id: 'KK-03', noKk: '3372011001200003', kepalaKeluarga: 'Agus Setiawan', nikKepala: '3372010509920006', fotoKepala: '', alamat: 'Jl. Melati Indah Blok B No. 07', rtRw: 'RT 004 / RW 002', statusRumah: 'Kontrak', jumlahAnggota: 2, tanggalTerdaftar: '2025-11-18', scanKk: '', wargaLocked: true },
  { id: 'KK-04', noKk: '3372011001200004', kepalaKeluarga: 'H. Bambang Sutrisno', nikKepala: '3372011101750008', fotoKepala: '', alamat: 'Jl. Melati Indah Blok B No. 12', rtRw: 'RT 004 / RW 002', statusRumah: 'Milik Sendiri', jumlahAnggota: 3, tanggalTerdaftar: '2018-03-01', scanKk: '', wargaLocked: true },
];

const INITIAL_MUTASI = [
  { id: 'MUT-01', tanggal: '2026-11-18', nama: 'Agus Setiawan & Keluarga', jenis: 'Warga Masuk', alamatAsal: 'Kel. Sumber, Solo', alamatTujuan: 'Blok B No. 07', keterangan: 'Pindah domisili kerja (kontrak 2 tahun)' },
  { id: 'MUT-02', tanggal: '2026-10-04', nama: 'Yusuf Kurniawan', jenis: 'Warga Keluar', alamatAsal: 'Blok C No. 02', alamatTujuan: 'Jakarta Selatan', keterangan: 'Mutasi tugas kantor pusat' },
  { id: 'MUT-03', tanggal: '2026-09-12', nama: 'Hendra Wijaya', jenis: 'Perubahan Alamat', alamatAsal: 'Blok C No. 05', alamatTujuan: 'Blok A No. 04', keterangan: 'Pindah ke rumah baru dalam satu RT' },
];

const JENIS_SURAT_OPTIONS = [
  {
    kode: 'DOMISILI',
    nama: 'Surat Pengantar Domisili',
    deskripsi:
      'Bukti bahwa seseorang benar tinggal atau berdomisili di wilayah RT tersebut (misalnya untuk pendaftaran sekolah, pendatang baru, atau keperluan administrasi tertentu).',
    perihalDefault: 'menerangkan bahwa yang bersangkutan benar-benar berdomisili dan bertempat tinggal di lingkungan wilayah kami',
  },
  {
    kode: 'NIKAH',
    nama: 'Surat Pengantar Nikah',
    deskripsi:
      'Syarat awal mengurus berkas pernikahan ke kelurahan/desa dan KUA.',
    perihalDefault: 'memberikan pengantar untuk keperluan pengurusan berkas administrasi pernikahan ke Kelurahan/Desa dan KUA',
  },
  {
    kode: 'SKTM',
    nama: 'Surat Pengantar Keterangan Tidak Mampu (SKTM)',
    deskripsi:
      'Keterangan awal kondisi ekonomi warga yang biasa dipakai untuk pengajuan bantuan, beasiswa, atau keringanan biaya.',
    perihalDefault: 'menerangkan bahwa yang bersangkutan tergolong keluarga kurang mampu secara ekonomi untuk keperluan pengajuan bantuan/beasiswa/keringanan biaya',
  },
  {
    kode: 'KELAHIRAN_KEMATIAN',
    nama: 'Surat Pengantar Kelahiran / Kematian',
    deskripsi:
      'Digunakan untuk pencatatan peristiwa kelahiran atau kematian (terutama jika terjadi di rumah/bukan fasilitas kesehatan, atau untuk keperluan pemakaman/TPU).',
    perihalDefault: 'memberikan pengantar pencatatan peristiwa kelahiran / kematian warga untuk keperluan administrasi kependudukan maupun pemakaman/TPU',
  },
  {
    kode: 'KK_NIK',
    nama: 'Surat Pengantar Pembuatan KK / NIK',
    deskripsi:
      'Diperlukan pada kondisi tertentu, seperti penduduk baru yang belum memiliki NIK/e-KTP atau pembuatan KK awal.',
    perihalDefault: 'memberikan pengantar permohonan penerbitan Kartu Keluarga (KK) baru maupun perekaman NIK / e-KTP di Kelurahan/Dukcapil',
  },
  {
    kode: 'USAHA_KERAMAIAN',
    nama: 'Surat Pengantar Usaha / Keramaian / Kegiatan Warga',
    deskripsi:
      'Keterangan atau izin lingkungan awal untuk membuka usaha mikro, mengadakan acara/mengumpulkan orang banyak, atau kegiatan sosial di lingkungan setempat.',
    perihalDefault: 'memberikan keterangan izin lingkungan awal untuk kegiatan usaha mikro / acara keramaian / kegiatan sosial warga di lingkungan setempat',
  },
];

const INITIAL_SURAT = [
  { id: 'SRT-001', nomorSurat: '001/RT04/XII/2026', pemohon: 'Budi Santoso', nik: '3372011205850001', jenis: 'Surat Pengantar Pembuatan KK / NIK', keperluan: 'Pembaruan data Kartu Keluarga dan penambahan anggota keluarga', tanggalPengajuan: '2026-12-10', status: 'Diterbitkan', catatan: 'Disetujui Ketua RT' },
  { id: 'SRT-002', nomorSurat: '-', pemohon: 'Agus Setiawan', nik: '3372010509920006', jenis: 'Surat Pengantar Domisili', keperluan: 'Pendaftaran sekolah anak dan administrasi pembukaan rekening bank', tanggalPengajuan: '2026-12-14', status: 'Menunggu', catatan: '' },
  { id: 'SRT-003', nomorSurat: '-', pemohon: 'Hendra Wijaya', nik: '3372011402800004', jenis: 'Surat Pengantar Usaha / Keramaian / Kegiatan Warga', keperluan: 'Keterangan izin lingkungan untuk usaha mikro kuliner rumahan', tanggalPengajuan: '2026-12-15', status: 'Verifikasi', catatan: 'Berkas KTP sudah sesuai' },
  { id: 'SRT-004', nomorSurat: '002/RT04/XII/2026', pemohon: 'Dimas Saputra', nik: '3372012306990010', jenis: 'Surat Pengantar Keterangan Tidak Mampu (SKTM)', keperluan: 'Pengajuan keringanan biaya UKT dan beasiswa kuliah', tanggalPengajuan: '2026-12-08', status: 'Disetujui', catatan: 'Siap cetak' },
];

const INITIAL_KEUANGAN = [
  { id: 'TRX-01', tanggal: '2026-12-01', jenis: 'Masuk', kategori: 'Iuran Bulanan', nominal: 3450000, keterangan: 'Rekap iuran kebersihan & keamanan warga', bukti: 'BKT-20261201.pdf' },
  { id: 'TRX-02', tanggal: '2026-12-05', jenis: 'Keluar', kategori: 'Keamanan', nominal: 1200000, keterangan: 'Honor petugas ronda malam bulan Desember', bukti: 'KW-20261205.jpg' },
  { id: 'TRX-03', tanggal: '2026-12-07', jenis: 'Keluar', kategori: 'Kebersihan', nominal: 650000, keterangan: 'Retribusi pengangkutan sampah lingkungan', bukti: 'KW-20261207.jpg' },
  { id: 'TRX-04', tanggal: '2026-12-10', jenis: 'Masuk', kategori: 'Donasi', nominal: 1000000, keterangan: 'Sumbangan perbaikan lampu jalan Blok B', bukti: 'TRF-20261210.png' },
  { id: 'TRX-05', tanggal: '2026-12-12', jenis: 'Keluar', kategori: 'Infrastruktur', nominal: 850000, keterangan: 'Pembelian 4 unit lampu LED PJU & kabel', bukti: 'NT-20261212.jpg' },
];

const INITIAL_IURAN = [
  { id: 'IUR-01', noKk: '3372011001200001', namaKeluarga: 'Budi Santoso', jenisIuran: 'Iuran Kebersihan & Keamanan', periode: 'Desember 2026', nominal: 75000, status: 'Belum Bayar', tanggalBayar: '-' },
  { id: 'IUR-02', noKk: '3372011001200001', namaKeluarga: 'Budi Santoso', jenisIuran: 'Iuran Kebersihan & Keamanan', periode: 'November 2026', nominal: 75000, status: 'Lunas', tanggalBayar: '2026-11-05' },
  { id: 'IUR-03', noKk: '3372011001200002', namaKeluarga: 'Hendra Wijaya', jenisIuran: 'Iuran Kebersihan & Keamanan', periode: 'Desember 2026', nominal: 75000, status: 'Lunas', tanggalBayar: '2026-12-03' },
  { id: 'IUR-04', noKk: '3372011001200003', namaKeluarga: 'Agus Setiawan', jenisIuran: 'Iuran Kebersihan & Keamanan', periode: 'Desember 2026', nominal: 75000, status: 'Tunggakan', tanggalBayar: '-' },
  { id: 'IUR-05', noKk: '3372011001200004', namaKeluarga: 'H. Bambang Sutrisno', jenisIuran: 'Iuran Kebersihan & Keamanan', periode: 'Desember 2026', nominal: 75000, status: 'Lunas', tanggalBayar: '2026-12-02' },
  { id: 'IUR-06', noKk: '3372011001200002', namaKeluarga: 'Hendra Wijaya', jenisIuran: 'Iuran Kebersihan & Keamanan', periode: 'November 2026', nominal: 75000, status: 'Lunas', tanggalBayar: '2026-11-04' },
  { id: 'IUR-07', noKk: '3372011001200003', namaKeluarga: 'Agus Setiawan', jenisIuran: 'Iuran Kebersihan & Keamanan', periode: 'November 2026', nominal: 75000, status: 'Lunas', tanggalBayar: '2026-11-09' },
  { id: 'IUR-08', noKk: '3372011001200004', namaKeluarga: 'H. Bambang Sutrisno', jenisIuran: 'Iuran Kebersihan & Keamanan', periode: 'November 2026', nominal: 75000, status: 'Lunas', tanggalBayar: '2026-11-02' },
];

const INITIAL_QRIS = {
  merchantName: 'KAS RT 004 / RW 002 HARMONI',
  nmid: 'ID10260000400201',
  nominalDefault: 75000,
  keterangan: 'Scan QRIS resmi RT 004 untuk pembayaran iuran bulanan. Simpan bukti transfer untuk verifikasi Bendahara RT.',
  imageUrl: '',
  isActive: true,
  updatedAt: '2026-12-16',
};

const INITIAL_AGENDA = [
  { id: 'AGD-01', judul: 'Kerja Bakti Pembersihan Saluran Air', tanggal: '2026-12-20', waktu: '07.00 - 10.00 WIB', lokasi: 'Sepanjang Jalan Blok A & B', penanggungJawab: 'Seksi Kebersihan', status: 'Akan Datang', deskripsi: 'Antisipasi musim hujan dengan membersihkan selokan dan memangkas ranting pohon.' },
  { id: 'AGD-02', judul: 'Rapat Koordinasi Akhir Tahun & Laporan Kas', tanggal: '2026-12-27', waktu: '19.30 - 21.30 WIB', lokasi: 'Balai Warga RT 004', penanggungJawab: 'Ketua & Bendahara RT', status: 'Akan Datang', deskripsi: 'Penyampaian laporan keuangan tahunan dan rencana program kerja 2027.' },
  { id: 'AGD-03', judul: 'Posyandu Balita & Lansia Bulanan', tanggal: '2026-12-10', waktu: '08.30 - 11.00 WIB', lokasi: 'Pendopo Blok B', penanggungJawab: 'Ibu-ibu PKK', status: 'Selesai', deskripsi: 'Pemeriksaan kesehatan rutin, penimbangan balita, dan pembagian PMT.' },
];

const INITIAL_PENGUMUMAN = [
  { id: 'PNG-01', judul: 'Jadwal Pemadaman Listrik Terencana PLN Wilayah Timur', kategori: 'Penting', tanggal: '2026-12-15', status: 'Publikasi', isi: 'Diberitahukan kepada seluruh warga RT 004 bahwa pada hari Jumat pukul 09.00-13.00 WIB akan dilakukan pemeliharaan jaringan listrik oleh PLN.' },
  { id: 'PNG-02', judul: 'Batas Waktu Pembayaran Iuran Lingkungan Desember 2026', kategori: 'Keuangan', tanggal: '2026-12-12', status: 'Publikasi', isi: 'Mohon seluruh kepala keluarga menyelesaikan iuran kebersihan & keamanan sebelum tanggal 25 Desember 2026 melalui Bendahara atau QRIS resmi RT.' },
  { id: 'PNG-03', judul: 'Imbauan Keamanan Pintu Gerbang Malam Hari', kategori: 'Keamanan', tanggal: '2026-12-05', status: 'Arsip', isi: 'Mulai pukul 22.30 WIB akses gerbang utara ditutup sementara, akses keluar masuk difokuskan melalui pos jaga utama.' },
];

const INITIAL_BERITA = [
  { id: 'BRT-01', judul: 'Warga RT 004 Resmikan Program Bank Sampah Digital', kategori: 'Lingkungan', penulis: 'Rina Kusuma', tanggal: '2026-12-11', status: 'Publikasi', ringkasan: 'Inovasi pemilahan sampah rumah tangga kini dicatat secara transparan untuk mendukung kas kebersihan lingkungan.', isi: 'Sebanyak 42 kepala keluarga berpartisipasi aktif dalam peluncuran Bank Sampah Harmoni. Hasil penjualan sampah terpilah akan dikembalikan menjadi tabungan warga dan dana penghijauan taman RT.', warnaCover: 'from-blue-600 to-indigo-700' },
  { id: 'BRT-02', judul: 'Pemasangan 4 Titik Lampu LED PJU Hemat Energi di Blok B', kategori: 'Infrastruktur', penulis: 'H. Bambang Sutrisno', tanggal: '2026-12-06', status: 'Publikasi', ringkasan: 'Penerangan jalan lingkungan ditingkatkan demi keamanan dan kenyamanan warga saat beraktivitas di malam hari.', isi: 'Menggunakan alokasi kas infrastruktur dan donasi swadaya warga, pengurus RT telah menyelesaikan pemasangan empat titik lampu LED berdaya rendah namun terang maksimal.', warnaCover: 'from-emerald-600 to-teal-700' },
  { id: 'BRT-03', judul: 'Persiapan Lomba Kebersihan Antar-RT Tingkat Kelurahan', kategori: 'Kegiatan', penulis: 'Siti Aminah', tanggal: '2026-12-14', status: 'Draft', ringkasan: 'Tim PKK dan Karang Taruna menyusun konsep taman toga serta mural edukatif di sudut jalan utama.', isi: 'Draft artikel persiapan lomba kebersihan kelurahan tahun 2027 yang melibatkan seluruh blok perumahan.', warnaCover: 'from-amber-500 to-orange-600' },
];

const INITIAL_GALERI = [
  { id: 'GAL-01', judul: 'Kerja Bakti Minggu Pagi', album: 'Lingkungan', tanggal: '2026-11-24', deskripsi: 'Gotong royong pengecatan trotoar dan penanaman tanaman hias.', warna: 'from-sky-500 to-blue-700' },
  { id: 'GAL-02', judul: 'Rapat Bulanan Pengurus & Warga', album: 'Musyawarah', tanggal: '2026-11-15', deskripsi: 'Diskusi terbuka mengenai digitalisasi administrasi menggunakan SIMART.', warna: 'from-indigo-500 to-purple-700' },
  { id: 'GAL-03', judul: 'Kegiatan Posyandu Ceria', album: 'Sosial', tanggal: '2026-12-10', deskripsi: 'Pelayanan cek tekanan darah lansia dan imunisasi balita.', warna: 'from-emerald-500 to-green-700' },
  { id: 'GAL-04', judul: 'Senam Sehat Minggu Pagi', album: 'Olahraga', tanggal: '2026-12-01', deskripsi: 'Senam bersama di lapangan serbaguna diikuti 50+ warga.', warna: 'from-rose-500 to-pink-700' },
];

const INITIAL_PENGADUAN = [
  {
    id: 'ADU-01',
    pelapor: 'Budi Santoso',
    kategori: 'Fasilitas Umum',
    judul: 'Lampu PJU dekat pertigaan Blok A berkedip',
    tanggal: '2026-12-13',
    status: 'Diproses',
    isi: 'Lampu jalan nomor 3 di pertigaan Blok A mulai berkedip sejak 2 hari lalu, mohon pengecekan.',
    tindakLanjut: [
      { waktu: '2026-12-13 19:20', oleh: 'Sekretaris RT', catatan: 'Laporan diterima dan diteruskan ke Seksi Infrastruktur.' },
      { waktu: '2026-12-14 09:00', oleh: 'Seksi Keamanan', catatan: 'Teknisi dijadwalkan mengganti driver LED sore ini.' },
    ],
  },
  {
    id: 'ADU-02',
    pelapor: 'Agus Setiawan',
    kategori: 'Kebersihan',
    judul: 'Usulan penambahan tempat sampah terpilah di taman',
    tanggal: '2026-12-09',
    status: 'Selesai',
    isi: 'Agar pengunjung taman bermain anak tidak membuang sampah plastik sembarangan.',
    tindakLanjut: [
      { waktu: '2026-12-09 14:15', oleh: 'Ketua RT', catatan: 'Usulan disetujui menggunakan kas kebersihan.' },
      { waktu: '2026-12-11 10:30', oleh: 'Seksi Kebersihan', catatan: '2 unit tempat sampah organik & anorganik sudah terpasang.' },
    ],
  },
];

const PERMISSION_COLUMNS = [
  { key: 'dashboard', label: 'Dashboard', short: 'Dashboard', group: 'Overview' },
  { key: 'kematian', label: 'Data Kematian', short: 'Kematian', group: 'Overview' },
  { key: 'warga', label: 'Data Warga', short: 'Warga', group: 'Kependudukan' },
  { key: 'keluarga', label: 'Data Kartu Keluarga (KK)', short: 'Data KK', group: 'Kependudukan' },
  { key: 'mutasi', label: 'Mutasi Warga', short: 'Mutasi', group: 'Kependudukan' },
  { key: 'surat', label: 'Surat Menyurat', short: 'Surat', group: 'Administrasi' },
  { key: 'pengaduan', label: 'Pelayanan & Pengaduan', short: 'Pengaduan', group: 'Administrasi' },
  { key: 'keuangan', label: 'Keuangan RT', short: 'Keuangan', group: 'Keuangan' },
  { key: 'iuran', label: 'Iuran Warga (Centang Lunas)', short: 'Iuran', group: 'Keuangan' },
  { key: 'agenda', label: 'Agenda', short: 'Agenda', group: 'Informasi' },
  { key: 'pengumuman', label: 'Pengumuman', short: 'Pengumuman', group: 'Informasi' },
  { key: 'berita', label: 'Berita', short: 'Berita', group: 'Informasi' },
  { key: 'galeri', label: 'Galeri', short: 'Galeri', group: 'Informasi' },
  { key: 'laporan', label: 'Laporan', short: 'Laporan', group: 'Manajemen' },
  { key: 'portal_warga', label: 'Portal Warga', short: 'Portal', group: 'Portal' },
];

const createEmptyPermissions = () =>
  PERMISSION_COLUMNS.reduce((acc, col) => ({ ...acc, [col.key]: false }), {});

const createFullPermissions = () =>
  PERMISSION_COLUMNS.reduce((acc, col) => ({ ...acc, [col.key]: true }), {});

const INITIAL_USERS = [
  {
    id: 'USR-01',
    nama: 'Arif Rahman Hakim',
    email: 'superadmin@simart.demo',
    jabatan: 'Administrator Utama RT',
    role: 'Super Admin',
    status: 'Aktif',
    lastLogin: '2026-12-16 08:15',
    permissions: createFullPermissions(),
  },
];

const INITIAL_AUDIT = [
  { id: 'LOG-01', waktu: '2026-12-16 08:15', user: 'Arif Rahman Hakim (Super Admin)', modul: 'Autentikasi', tindakan: 'Login Sistem', detail: 'Masuk ke dashboard CMS Administrator' },
  { id: 'LOG-02', waktu: '2026-12-15 20:12', user: 'Rina Kusuma (Sekretaris RT)', modul: 'Surat Menyurat', tindakan: 'Verifikasi Surat', detail: 'Memverifikasi permohonan SKU a.n. Hendra Wijaya' },
  { id: 'LOG-03', waktu: '2026-12-15 18:20', user: 'Dedi Prasetyo (Bendahara RT)', modul: 'Keuangan RT', tindakan: 'Catat Kas Keluar', detail: 'Pembelian 4 unit lampu LED PJU sebesar Rp 850.000' },
];

const CASHFLOW_CHART_DATA = [
  { bulan: 'Jul', masuk: 3200000, keluar: 2100000 },
  { bulan: 'Agu', masuk: 3800000, keluar: 2900000 },
  { bulan: 'Sep', masuk: 3400000, keluar: 1950000 },
  { bulan: 'Okt', masuk: 3600000, keluar: 2300000 },
  { bulan: 'Nov', masuk: 3500000, keluar: 2150000 },
  { bulan: 'Des', masuk: 4450000, keluar: 2700000 },
];

const SUPER_ADMIN_ONLY_PAGES = ['pengguna', 'audit', 'pengaturan', 'about'];

// ============================================================================
// 2. HELPERS & DESIGN TOKENS
// ============================================================================

const formatRupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0);

const formatDate = (str) => {
  if (!str || str === '-') return '-';
  try {
    return new Date(str).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return str;
  }
};

const exportToCsv = (filename, rows) => {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const cardCls =
  'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm transition-colors';
const inputCls =
  'w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-600 transition';
const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';
const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:opacity-50';
const btnSecondary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold transition cursor-pointer';
const btnDanger =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer';

// ============================================================================
// 3. CONTEXT & PROTECTED STATE STORE (SUPABASE-READY ARCHITECTURE)
// ============================================================================

const SimartContext = createContext(null);

function SimartProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);
  const [viewMode, setViewMode] = useState('public'); // 'public' | 'cms' | 'portal'
  const [publicPage, setPublicPage] = useState('beranda');
  const [cmsPage, setCmsPage] = useState('dashboard');
  const [portalPage, setPortalPage] = useState('dashboard');
  const [authUser, setAuthUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isSupabaseConfigured);
  const [needsBootstrap, setNeedsBootstrap] = useState<boolean>(false);
  const [publicStats, setPublicStats] = useState<any>(null);
  const [loadingPage, setLoadingPage] = useState(false);

  // Domain states (kosong saat mode Supabase live agar tidak pernah bocorkan data dummy/PII)
  const [settings, setSettingsState] = useState<any>(INITIAL_SETTINGS);
  const [aboutInfo, setAboutInfoState] = useState<any>(isSupabaseConfigured ? { ...INITIAL_ABOUT, programmerPhoto: '' } : INITIAL_ABOUT);
  const [warga, setWarga] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_WARGA);
  const [kematian, setKematian] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_KEMATIAN);
  const [keluarga, setKeluarga] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_KELUARGA);
  const [mutasi, setMutasi] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_MUTASI);
  const [surat, setSurat] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_SURAT);
  const [keuangan, setKeuangan] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_KEUANGAN);
  const [iuran, setIuran] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_IURAN);
  const [qrisConfig, setQrisConfigState] = useState<any>(INITIAL_QRIS);
  const [agenda, setAgenda] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_AGENDA);
  const [pengumuman, setPengumuman] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_PENGUMUMAN);
  const [berita, setBerita] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_BERITA);
  const [galeri, setGaleri] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_GALERI);
  const [pengaduan, setPengaduan] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_PENGADUAN);
  const [users, setUsersState] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState<any[]>(isSupabaseConfigured ? [] : INITIAL_AUDIT);

  // UI feedback states
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmText: 'Ya, Lanjutkan',
    danger: true,
    onConfirm: null,
  });

  const isSuperAdmin = authUser?.role === 'Super Admin';

  const hasPermission = (permKey) => {
    if (!authUser) return false;
    if (authUser.role === 'Super Admin') return true;
    return Boolean(authUser.permissions?.[permKey]);
  };

  const hasAnyCmsPermission = useMemo(() => {
    if (!authUser) return false;
    if (authUser.role === 'Super Admin') return true;
    return PERMISSION_COLUMNS.filter((c) => c.key !== 'portal_warga').some((c) =>
      Boolean(authUser.permissions?.[c.key])
    );
  }, [authUser]);

  const canManageWarga = isSuperAdmin || hasPermission('warga');
  const canManageKk = isSuperAdmin || hasPermission('keluarga');
  const canCheckIuran = isSuperAdmin || hasPermission('iuran');

  const notify = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const askConfirm = ({ title, message, confirmText = 'Hapus', danger = true, onConfirm }) => {
    setConfirmState({ open: true, title, message, confirmText, danger, onConfirm });
  };

  const closeConfirm = () => setConfirmState((s) => ({ ...s, open: false, onConfirm: null }));

  const addLog = (modul, tindakan, detail) => {
    const now = new Date();
    const id = `LOG-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`;
    const waktu = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    const actor = authUser ? `${authUser.nama} (${authUser.role})` : 'Pengunjung Publik';
    setAuditLogs((prev) => [{ id, waktu, user: actor, modul, tindakan, detail }, ...prev]);
    if (isSupabaseConfigured && authUser) {
      dbInsertAuditLog({ id, userId: authUser.id, userLabel: actor, modul, tindakan, detail }).catch(() => {});
    }
  };

  // --- HYDRATE PUBLIC & AUTHENTICATED DATA FROM SUPABASE ---
  const hydratePublic = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const pub = await fetchPublicData();
      if (!pub) return;
      if (pub.settings) setSettingsState(pub.settings);
      if (pub.agenda) setAgenda(pub.agenda);
      if (pub.pengumuman) setPengumuman(pub.pengumuman);
      if (pub.berita) setBerita(pub.berita);
      if (pub.galeri) setGaleri(pub.galeri);
      if (pub.publicStats) setPublicStats(pub.publicStats);
    } catch {
      // Abaikan sementara jika koneksi terputus
    }
  };

  const hydrateAuthenticated = async (profile) => {
    if (!isSupabaseConfigured || !supabase || !profile) return;
    try {
      const data = await fetchAuthenticatedData(profile);
      if (!data) return;
      if (data.aboutInfo) setAboutInfoState(data.aboutInfo);
      if (data.users) setUsersState(data.users);
      if (data.auditLogs) setAuditLogs(data.auditLogs);
      if (data.warga) setWarga(data.warga);
      if (data.keluarga) setKeluarga(data.keluarga);
      if (data.kematian) setKematian(data.kematian);
      if (data.mutasi) setMutasi(data.mutasi);
      if (data.surat) setSurat(data.surat);
      if (data.keuangan) setKeuangan(data.keuangan);
      if (data.iuran) setIuran(data.iuran);
      if (data.qrisConfig) setQrisConfigState(data.qrisConfig);
      if (data.pengaduan) setPengaduan(data.pengaduan);
    } catch (err: any) {
      notify(err?.message || 'Gagal memuat data dari database Supabase.', 'error');
    }
  };

  const clearPrivateStates = () => {
    if (!isSupabaseConfigured) return;
    setWarga([]);
    setKematian([]);
    setKeluarga([]);
    setMutasi([]);
    setSurat([]);
    setKeuangan([]);
    setIuran([]);
    setPengaduan([]);
    setUsersState([]);
    setAuditLogs([]);
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const loadSessionAndProfile = async (session: any) => {
      await hydratePublic();
      try {
        const { data: bootNeeded } = await supabase!.rpc('system_needs_bootstrap');
        if (active) setNeedsBootstrap(Boolean(bootNeeded));
      } catch {}

      if (!session?.user) {
        if (active) {
          setAuthUser(null);
          clearPrivateStates();
          setAuthReady(true);
        }
        return;
      }

      const { data: profileRow, error } = await supabase!
        .from('app_users')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (!active) return;

      if (error || !profileRow) {
        await supabase!.auth.signOut();
        setAuthUser(null);
        clearPrivateStates();
        setAuthReady(true);
        return;
      }

      if (profileRow.status !== 'Aktif') {
        await supabase!.auth.signOut();
        setAuthUser(null);
        clearPrivateStates();
        notify('Akun Anda berstatus Nonaktif. Hubungi Super Admin.', 'error');
        setAuthReady(true);
        return;
      }

      const mapped = mapAppUserFromDb(profileRow);
      setAuthUser(mapped);
      setUsersState((prev) => (prev.some((u) => u.id === mapped.id) ? prev : [mapped, ...prev]));
      await hydrateAuthenticated(mapped);

      // Arahkan otomatis jika sedang di halaman login atau awal
      const hasCms = mapped.role === 'Super Admin' || PERMISSION_COLUMNS.filter((c) => c.key !== 'portal_warga').some((c) => Boolean(mapped.permissions?.[c.key]));
      if (mapped.role === 'Super Admin') {
        setViewMode((prev) => (prev === 'public' ? 'cms' : prev));
      } else if (hasCms) {
        const firstAllowed = PERMISSION_COLUMNS.find((c) => c.key !== 'portal_warga' && mapped.permissions?.[c.key]);
        if (firstAllowed) setCmsPage((prev) => (mapped.permissions?.[prev] ? prev : firstAllowed.key));
        setViewMode((prev) => (prev === 'public' ? 'cms' : prev));
      } else if (mapped.permissions?.portal_warga) {
        setViewMode((prev) => (prev === 'public' ? 'portal' : prev));
      }

      setAuthReady(true);
    };

    supabase.auth.getSession().then(({ data }) => {
      loadSessionAndProfile(data.session);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      loadSessionAndProfile(session);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // --- PROTECTED SUPER ADMIN MUTATORS ---
  const updateAboutInfo = (updater) => {
    if (authUser?.role !== 'Super Admin') {
      notify('Akses ditolak! Hanya Super Admin yang dapat mengubah halaman About.', 'error');
      addLog('About', 'Akses Ditolak', 'Percobaan ubah konten About oleh non-Super Admin');
      return false;
    }
    const nextVal = typeof updater === 'function' ? updater(aboutInfo) : updater;
    const prevPhotoPath = aboutInfo?.programmerPhotoPath || '';
    setAboutInfoState(nextVal);
    if (isSupabaseConfigured) {
      dbSaveAbout(nextVal, prevPhotoPath)
        .then((saved) => setAboutInfoState(saved))
        .catch((err) => notify(err?.message || 'Gagal menyimpan halaman About ke database.', 'error'));
    }
    return true;
  };

  const updateSettings = (updater) => {
    if (authUser?.role !== 'Super Admin') {
      notify('Akses ditolak! Hanya Super Admin yang dapat mengubah Pengaturan Sistem.', 'error');
      addLog('Pengaturan Sistem', 'Akses Ditolak', 'Percobaan ubah pengaturan oleh non-Super Admin');
      return false;
    }
    const nextVal = typeof updater === 'function' ? updater(settings) : updater;
    setSettingsState(nextVal);
    if (isSupabaseConfigured) {
      dbSaveSettings(nextVal).catch((err) =>
        notify(err?.message || 'Gagal menyimpan pengaturan ke database.', 'error')
      );
    }
    return true;
  };

  const updateUsers = (updater) => {
    if (authUser?.role !== 'Super Admin') {
      notify('Akses ditolak! Hanya Super Admin yang dapat mengelola akun pengguna.', 'error');
      addLog('Manajemen Pengguna', 'Akses Ditolak', 'Percobaan ubah data akun oleh non-Super Admin');
      return false;
    }
    setUsersState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    return true;
  };

  const updateQrisConfig = (updater) => {
    if (authUser?.role !== 'Super Admin') {
      notify('Akses ditolak! Hanya Super Admin yang dapat menambahkan atau mengubah QRIS iuran.', 'error');
      addLog('Iuran Warga', 'Akses Ditolak (QRIS)', 'Percobaan ubah QRIS oleh non-Super Admin');
      return false;
    }
    const nextVal = typeof updater === 'function' ? updater(qrisConfig) : updater;
    const prevPath = qrisConfig?.imagePath || '';
    setQrisConfigState(nextVal);
    if (isSupabaseConfigured) {
      dbSaveQris(nextVal, prevPath)
        .then((saved) => setQrisConfigState(saved))
        .catch((err) => notify(err?.message || 'Gagal menyimpan QRIS ke database.', 'error'));
    }
    return true;
  };

  // --- PROTECTED CHECKLIST IURAN RUMAH (SUPER ADMIN / USER DENGAN HAK IURAN) ---
  const toggleIuranRumah = (keluargaItem, periode) => {
    if (!canCheckIuran) {
      notify('Akses ditolak! Anda tidak memiliki hak akses ceklis pelunasan iuran.', 'error');
      addLog(
        'Iuran Warga',
        'Akses Ditolak (Centang)',
        `Percobaan centang iuran ${keluargaItem.kepalaKeluarga} oleh ${authUser?.nama || 'Anonim'}`
      );
      return false;
    }

    const today = new Date().toISOString().slice(0, 10);
    const existingIdx = iuran.findIndex((x) => x.noKk === keluargaItem.noKk && x.periode === periode);
    let newStatus = 'Lunas';
    let targetRecord;

    if (existingIdx >= 0) {
      const current = iuran[existingIdx];
      const nextLunas = current.status !== 'Lunas';
      newStatus = nextLunas ? 'Lunas' : 'Belum Bayar';
      targetRecord = {
        ...current,
        keluargaId: keluargaItem.id,
        status: newStatus,
        tanggalBayar: nextLunas ? today : '-',
      };
      setIuran((prev) => prev.map((item, idx) => (idx === existingIdx ? targetRecord : item)));
    } else {
      newStatus = 'Lunas';
      targetRecord = {
        id: `IUR-${Date.now().toString().slice(-4)}`,
        keluargaId: keluargaItem.id,
        noKk: keluargaItem.noKk,
        namaKeluarga: keluargaItem.kepalaKeluarga,
        jenisIuran: 'Iuran Kebersihan & Keamanan',
        periode,
        nominal: qrisConfig.nominalDefault || 75000,
        status: 'Lunas',
        tanggalBayar: today,
      };
      setIuran((prev) => [targetRecord, ...prev]);
    }

    if (isSupabaseConfigured) {
      dbUpsertIuran(targetRecord, authUser?.id).catch((err) =>
        notify(err?.message || 'Gagal memperbarui status iuran di database.', 'error')
      );
    }

    addLog(
      'Iuran Warga',
      newStatus === 'Lunas' ? 'Centang Lunas' : 'Batal Lunas',
      `${authUser?.nama || 'Admin'} mengubah status iuran ${keluargaItem.kepalaKeluarga} (${keluargaItem.alamat}) periode ${periode} menjadi ${newStatus}`
    );
    notify(
      `Rumah ${keluargaItem.kepalaKeluarga} (${periode}) ditandai ${newStatus}.`,
      newStatus === 'Lunas' ? 'success' : 'info'
    );
    return true;
  };

  // --- SINKRONISASI DATA WARGA & DATA KK (SUPER ADMIN / USER BERIZIN DI MATRIX) ---
  const saveWargaRecord = (payload, editId = null) => {
    if (!canManageWarga) {
      notify('Akses ditolak! Anda tidak memiliki izin mengelola Data Warga pada Matrix Hak Akses.', 'error');
      addLog('Data Warga', 'Akses Ditolak', `Percobaan ubah Data Warga oleh ${authUser?.nama || 'Anonim'}`);
      return false;
    }

    const cleanNoKk = (payload.noKk || '').trim();
    const isAktif = payload.statusTinggal !== 'Meninggal';
    const existingTarget = editId ? warga.find((w) => w.id === editId) : null;
    const prevFotoPath = existingTarget?.fotoPath || '';

    let targetWargaObj: any;
    let nextWarga: any[];

    if (editId) {
      targetWargaObj = { ...existingTarget, ...payload, noKk: cleanNoKk, aktif: isAktif };
      nextWarga = warga.map((w) => (w.id === editId ? targetWargaObj : w));
    } else {
      targetWargaObj = {
        ...payload,
        id: `WRG-${Date.now().toString().slice(-5)}`,
        noKk: cleanNoKk,
        hubungan: payload.hubungan || 'Anggota Keluarga',
        aktif: isAktif,
        wargaLocked: false,
      };
      nextWarga = [targetWargaObj, ...warga];
    }

    setWarga(nextWarga);

    // Sinkronkan ke Data Kartu Keluarga (KK)
    let syncedKkObj: any = null;
    let prevKkFotoPath = '';
    let prevKkScanPath = '';
    if (cleanNoKk) {
      const activeMembers = nextWarga.filter((w) => w.noKk === cleanNoKk && w.aktif);
      const existingKk = keluarga.find((kk) => kk.noKk === cleanNoKk);

      if (existingKk) {
        prevKkFotoPath = existingKk.fotoKepalaPath || '';
        prevKkScanPath = existingKk.scanKkPath || '';
        const isKepala = payload.hubungan === 'Kepala Keluarga' || existingKk.nikKepala === payload.nik;
        syncedKkObj = {
          ...existingKk,
          jumlahAnggota: Math.max(1, activeMembers.length),
          kepalaKeluarga: isKepala ? payload.nama : existingKk.kepalaKeluarga,
          nikKepala: isKepala ? payload.nik : existingKk.nikKepala,
          fotoKepala: isKepala && payload.foto ? payload.foto : existingKk.fotoKepala,
          alamat: isKepala && payload.alamat ? payload.alamat : existingKk.alamat,
        };
        setKeluarga((prev) => prev.map((kk) => (kk.noKk === cleanNoKk ? syncedKkObj : kk)));
      } else {
        syncedKkObj = {
          id: `KK-${Date.now().toString().slice(-5)}`,
          noKk: cleanNoKk,
          kepalaKeluarga: payload.nama,
          nikKepala: payload.nik,
          fotoKepala: payload.foto || '',
          alamat: payload.alamat || '-',
          rtRw: settings.rtName,
          statusRumah: payload.statusTinggal === 'Kontrak' ? 'Kontrak' : 'Milik Sendiri',
          jumlahAnggota: Math.max(1, activeMembers.length),
          tanggalTerdaftar: new Date().toISOString().slice(0, 10),
          scanKk: '',
          wargaLocked: false,
        };
        setKeluarga((prev) => [syncedKkObj, ...prev]);
      }
      targetWargaObj.keluargaId = syncedKkObj.id;
    }

    if (isSupabaseConfigured) {
      (async () => {
        try {
          if (syncedKkObj) {
            const savedKk = await dbUpsertKeluarga(syncedKkObj, prevKkFotoPath, prevKkScanPath);
            setKeluarga((prev) => prev.map((k) => (k.id === savedKk.id ? savedKk : k)));
          }
          const savedWarga = await dbUpsertWarga(targetWargaObj, prevFotoPath);
          setWarga((prev) => prev.map((w) => (w.id === savedWarga.id ? savedWarga : w)));
        } catch (err: any) {
          notify(err?.message || 'Gagal menyimpan data warga ke database.', 'error');
        }
      })();
    }

    addLog(
      'Data Warga',
      editId ? 'Edit Data Warga' : 'Tambah Data Warga',
      `${editId ? 'Memperbarui' : 'Menambahkan'} ${payload.nama} (NIK: ${payload.nik}) & sinkron KK`
    );
    notify(
      editId
        ? 'Data warga & Kartu Keluarga berhasil diperbarui dan disinkronkan.'
        : 'Warga baru berhasil ditambahkan & disinkronkan ke Data KK.',
      'success'
    );
    return true;
  };

  const deleteWargaRecord = (wItem) => {
    if (!canManageWarga) {
      notify('Akses ditolak! Anda tidak memiliki izin menghapus Data Warga.', 'error');
      return false;
    }
    const nextWarga = warga.filter((x) => x.id !== wItem.id);
    setWarga(nextWarga);

    let updatedKk: any = null;
    if (wItem.noKk) {
      const remainingActive = nextWarga.filter((w) => w.noKk === wItem.noKk && w.aktif).length;
      const targetKk = keluarga.find((kk) => kk.noKk === wItem.noKk);
      if (targetKk) {
        updatedKk = { ...targetKk, jumlahAnggota: Math.max(0, remainingActive) };
        setKeluarga((prev) => prev.map((kk) => (kk.noKk === wItem.noKk ? updatedKk : kk)));
      }
    }

    if (isSupabaseConfigured) {
      (async () => {
        try {
          await dbDeleteWarga(wItem);
          if (updatedKk) {
            await dbUpsertKeluarga(updatedKk, updatedKk.fotoKepalaPath || '', updatedKk.scanKkPath || '');
          }
        } catch (err: any) {
          notify(err?.message || 'Gagal menghapus data warga di database.', 'error');
        }
      })();
    }

    addLog('Data Warga', 'Hapus Data Warga', `Menghapus data ${wItem.nama} (NIK: ${wItem.nik})`);
    notify(`Data ${wItem.nama} berhasil dihapus & jumlah anggota KK diperbarui.`, 'info');
    return true;
  };

  const saveKeluargaRecord = (payload, editId = null, syncedMembers = []) => {
    if (!canManageKk) {
      notify('Akses ditolak! Anda tidak memiliki izin mengelola Data KK pada Matrix Hak Akses.', 'error');
      addLog('Data KK', 'Akses Ditolak', `Percobaan ubah Data KK oleh ${authUser?.nama || 'Anonim'}`);
      return false;
    }

    const cleanNoKk = (payload.noKk || '').trim();
    const oldKk = editId ? keluarga.find((k) => k.id === editId) : null;
    const oldNoKk = oldKk?.noKk || cleanNoKk;
    const kkId = editId || `KK-${Date.now().toString().slice(-5)}`;

    // Bangun daftar anggota lengkap untuk disinkronkan ke Data Warga
    let nextWarga = [...warga];
    const touchedWargaIds = new Set<string>();

    // Jika Nomor KK diubah oleh Ketua RT / Super Admin, perbarui semua anggota lama
    if (editId && oldNoKk && oldNoKk !== cleanNoKk) {
      nextWarga = nextWarga.map((w) => {
        if (w.noKk === oldNoKk) {
          touchedWargaIds.add(w.id);
          return { ...w, noKk: cleanNoKk, keluargaId: kkId };
        }
        return w;
      });
    }

    // Sinkronkan anggota yang dikelola di form KK
    if (Array.isArray(syncedMembers) && syncedMembers.length > 0) {
      syncedMembers.forEach((m) => {
        const isKepala = m.hubungan === 'Kepala Keluarga' || m.nik === payload.nikKepala;
        const idx = nextWarga.findIndex((w) => (m.id && w.id === m.id) || (m.nik && w.nik === m.nik));
        const memberData = {
          keluargaId: kkId,
          nik: isKepala ? payload.nikKepala : m.nik,
          noKk: cleanNoKk,
          nama: isKepala ? payload.kepalaKeluarga : m.nama,
          jk: m.jk || 'Laki-laki',
          tempatLahir: m.tempatLahir || '',
          tglLahir: m.tglLahir || '',
          agama: m.agama || 'Islam',
          statusKawin: m.statusKawin || (isKepala ? 'Kawin' : 'Belum Kawin'),
          pendidikan: m.pendidikan || 'SMA',
          pekerjaan: m.pekerjaan || '-',
          golDarah: m.golDarah || 'O',
          telepon: m.telepon || '-',
          alamat: payload.alamat || '-',
          noRumah: m.noRumah || '',
          hubungan: isKepala ? 'Kepala Keluarga' : m.hubungan || 'Anggota Keluarga',
          statusTinggal: payload.statusRumah === 'Kontrak' ? 'Kontrak' : m.statusTinggal || 'Tetap',
          foto: isKepala && payload.fotoKepala ? payload.fotoKepala : m.foto || '',
          aktif: m.aktif !== false,
          wargaLocked: Boolean(payload.wargaLocked),
        };

        if (idx >= 0) {
          nextWarga[idx] = { ...nextWarga[idx], ...memberData };
          touchedWargaIds.add(nextWarga[idx].id);
        } else if (memberData.nama?.trim()) {
          const newId = `WRG-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`;
          nextWarga.unshift({ ...memberData, id: newId });
          touchedWargaIds.add(newId);
        }
      });
    } else {
      // Pastikan minimal Kepala Keluarga tersinkron ke Data Warga
      const kepalaIdx = nextWarga.findIndex(
        (w) => w.nik === payload.nikKepala || (w.noKk === cleanNoKk && w.hubungan === 'Kepala Keluarga')
      );
      if (kepalaIdx >= 0) {
        nextWarga[kepalaIdx] = {
          ...nextWarga[kepalaIdx],
          keluargaId: kkId,
          noKk: cleanNoKk,
          nama: payload.kepalaKeluarga,
          nik: payload.nikKepala,
          alamat: payload.alamat || nextWarga[kepalaIdx].alamat,
          foto: payload.fotoKepala || nextWarga[kepalaIdx].foto,
          hubungan: 'Kepala Keluarga',
          wargaLocked: Boolean(payload.wargaLocked),
        };
        touchedWargaIds.add(nextWarga[kepalaIdx].id);
      } else {
        const newId = `WRG-${Date.now().toString().slice(-5)}`;
        nextWarga.unshift({
          id: newId,
          keluargaId: kkId,
          nik: payload.nikKepala,
          noKk: cleanNoKk,
          nama: payload.kepalaKeluarga,
          jk: 'Laki-laki',
          tempatLahir: '',
          tglLahir: '',
          agama: 'Islam',
          statusKawin: 'Kawin',
          pendidikan: 'SMA',
          pekerjaan: '-',
          golDarah: 'O',
          telepon: '-',
          alamat: payload.alamat || '-',
          noRumah: '',
          hubungan: 'Kepala Keluarga',
          statusTinggal: payload.statusRumah === 'Kontrak' ? 'Kontrak' : 'Tetap',
          foto: payload.fotoKepala || '',
          aktif: true,
          wargaLocked: Boolean(payload.wargaLocked),
        });
        touchedWargaIds.add(newId);
      }
    }

    setWarga(nextWarga);

    const activeCount = nextWarga.filter((w) => w.noKk === cleanNoKk && w.aktif).length;
    const kkRecord: any = {
      ...payload,
      id: kkId,
      noKk: cleanNoKk,
      jumlahAnggota: Math.max(1, activeCount || Number(payload.jumlahAnggota) || 1),
      wargaLocked: editId ? Boolean(payload.wargaLocked) : false,
    };
    delete kkRecord.members;

    if (editId) {
      setKeluarga((prev) => prev.map((k) => (k.id === editId ? { ...k, ...kkRecord } : k)));
      addLog('Data KK', 'Edit Data KK', `Memperbarui KK No. ${cleanNoKk} a.n. ${payload.kepalaKeluarga} & sinkron Warga`);
      notify('Data Kartu Keluarga & Data Warga berhasil diperbarui.', 'success');
    } else {
      setKeluarga((prev) => [kkRecord, ...prev]);
      addLog('Data KK', 'Tambah Data KK', `Menambahkan KK No. ${cleanNoKk} a.n. ${payload.kepalaKeluarga} & sinkron Warga`);
      notify('Data Kartu Keluarga baru ditambahkan & disinkronkan ke Data Warga.', 'success');
    }

    if (isSupabaseConfigured) {
      (async () => {
        try {
          const savedKk = await dbUpsertKeluarga(
            kkRecord,
            oldKk?.fotoKepalaPath || '',
            oldKk?.scanKkPath || ''
          );
          setKeluarga((prev) => prev.map((k) => (k.id === savedKk.id ? savedKk : k)));

          const touchedMembers = nextWarga.filter((w) => touchedWargaIds.has(w.id));
          for (const member of touchedMembers) {
            const savedMember = await dbUpsertWarga(member, member.fotoPath || '');
            setWarga((prev) => prev.map((w) => (w.id === savedMember.id ? savedMember : w)));
          }
        } catch (err: any) {
          notify(err?.message || 'Gagal menyimpan Data KK ke database.', 'error');
        }
      })();
    }

    return true;
  };

  const deleteKeluargaRecord = (kkItem) => {
    if (!canManageKk) {
      notify('Akses ditolak! Anda tidak memiliki izin menghapus Data KK.', 'error');
      return false;
    }
    setKeluarga((prev) => prev.filter((x) => x.id !== kkItem.id));
    if (isSupabaseConfigured) {
      dbDeleteKeluarga(kkItem).catch((err) =>
        notify(err?.message || 'Gagal menghapus Data KK di database.', 'error')
      );
    }
    addLog('Data KK', 'Hapus Data KK', `Menghapus KK ${kkItem.noKk} (${kkItem.kepalaKeluarga})`);
    notify(`Data KK ${kkItem.kepalaKeluarga} berhasil dihapus.`, 'info');
    return true;
  };

  // Pengisian 1x oleh Pengguna Portal Warga -> otomatis mengunci Data Warga & Data KK
  const submitWargaSelfData = ({ profileForm, kkForm, membersList }) => {
    if (!isSuperAdmin && !hasPermission('portal_warga')) {
      notify('Anda tidak memiliki izin akses Portal Warga.', 'error');
      return false;
    }

    const currentWarga = warga.find((w) => w.id === authUser?.wargaId) || warga[0];
    const currentKk = keluarga.find((k) => k.noKk === (currentWarga?.noKk || authUser?.noKk));

    if (currentWarga?.wargaLocked || currentKk?.wargaLocked) {
      notify('Data Warga & KK sudah dikunci (1x pengisian). Hanya Super Admin / pengelola berizin yang dapat mengubahnya.', 'error');
      return false;
    }

    const cleanNoKk = (kkForm.noKk || currentWarga?.noKk || authUser?.noKk || '').trim();
    const kkId = currentKk?.id || `KK-${Date.now().toString().slice(-5)}`;

    // 1. Sinkronkan seluruh anggota keluarga + biodata warga pelapor ke Data Warga (wargaLocked: true)
    let nextWarga = [...warga];
    const touchedIds = new Set<string>();
    const finalMembers = Array.isArray(membersList) && membersList.length > 0 ? membersList : [profileForm];

    finalMembers.forEach((m) => {
      const isSelf = (currentWarga?.id && m.id === currentWarga.id) || (profileForm.nik && m.nik === profileForm.nik);
      const mergedMember = isSelf ? { ...m, ...profileForm } : m;
      const isMemberKepala = mergedMember.hubungan === 'Kepala Keluarga' || mergedMember.nik === kkForm.nikKepala;

      const record = {
        keluargaId: kkId,
        nik: mergedMember.nik,
        noKk: cleanNoKk,
        nama: mergedMember.nama,
        jk: mergedMember.jk || 'Laki-laki',
        tempatLahir: mergedMember.tempatLahir || '',
        tglLahir: mergedMember.tglLahir || '',
        agama: mergedMember.agama || 'Islam',
        statusKawin: mergedMember.statusKawin || 'Belum Kawin',
        pendidikan: mergedMember.pendidikan || 'SMA',
        pekerjaan: mergedMember.pekerjaan || '-',
        golDarah: mergedMember.golDarah || 'O',
        telepon: mergedMember.telepon || '-',
        alamat: kkForm.alamat || profileForm.alamat || '-',
        noRumah: profileForm.noRumah || mergedMember.noRumah || '',
        hubungan: mergedMember.hubungan || 'Anggota Keluarga',
        statusTinggal: kkForm.statusRumah === 'Kontrak' ? 'Kontrak' : profileForm.statusTinggal || 'Tetap',
        foto: isMemberKepala ? (kkForm.fotoKepala || mergedMember.foto || '') : (mergedMember.foto || ''),
        aktif: true,
        wargaLocked: true,
      };

      const existingIdx = nextWarga.findIndex(
        (w) => (mergedMember.id && w.id === mergedMember.id) || (mergedMember.nik && w.nik === mergedMember.nik)
      );
      if (existingIdx >= 0) {
        nextWarga[existingIdx] = { ...nextWarga[existingIdx], ...record };
        touchedIds.add(nextWarga[existingIdx].id);
      } else {
        const newId = `WRG-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`;
        nextWarga.unshift({ ...record, id: newId });
        touchedIds.add(newId);
      }
    });

    nextWarga = nextWarga.map((w) => {
      if (w.noKk === cleanNoKk) {
        touchedIds.add(w.id);
        return { ...w, wargaLocked: true, keluargaId: kkId };
      }
      return w;
    });
    setWarga(nextWarga);

    // 2. Sinkronkan ke Data Kartu Keluarga (KK) dan kunci dari edit mandiri Warga
    const activeMembersCount = Math.max(1, nextWarga.filter((w) => w.noKk === cleanNoKk && w.aktif).length);
    const kkPayload = {
      id: kkId,
      noKk: cleanNoKk,
      kepalaKeluarga: kkForm.kepalaKeluarga,
      nikKepala: kkForm.nikKepala,
      fotoKepala: kkForm.fotoKepala || profileForm.foto || '',
      alamat: kkForm.alamat || profileForm.alamat || '-',
      rtRw: kkForm.rtRw || settings.rtName,
      statusRumah: kkForm.statusRumah || 'Milik Sendiri',
      jumlahAnggota: activeMembersCount,
      tanggalTerdaftar: kkForm.tanggalTerdaftar || new Date().toISOString().slice(0, 10),
      scanKk: kkForm.scanKk || '',
      wargaLocked: true,
    };

    const existingKk = keluarga.find((k) => k.id === currentKk?.id || k.noKk === cleanNoKk);
    if (existingKk) {
      setKeluarga((prev) => prev.map((k) => (k.id === existingKk.id ? { ...k, ...kkPayload } : k)));
    } else {
      setKeluarga((prev) => [kkPayload, ...prev]);
    }

    if (isSupabaseConfigured) {
      (async () => {
        try {
          const savedKk = await dbUpsertKeluarga(
            kkPayload,
            existingKk?.fotoKepalaPath || '',
            existingKk?.scanKkPath || ''
          );
          setKeluarga((prev) => prev.map((k) => (k.id === savedKk.id ? savedKk : k)));
          const membersToSave = nextWarga.filter((w) => touchedIds.has(w.id));
          for (const member of membersToSave) {
            const savedMember = await dbUpsertWarga(member, member.fotoPath || '');
            setWarga((prev) => prev.map((w) => (w.id === savedMember.id ? savedMember : w)));
          }
        } catch (err: any) {
          notify(err?.message || 'Gagal menyimpan & mengunci data ke database.', 'error');
        }
      })();
    }

    addLog(
      'Portal Warga',
      'Isi & Kunci Data Warga & KK',
      `${profileForm.nama} melengkapi & mengunci Data Warga dan KK (${cleanNoKk})`
    );
    notify(
      'Data Warga & Kartu Keluarga berhasil disimpan dan dikunci! Hanya Super Admin / pengelola berizin yang dapat mengubahnya.',
      'success'
    );
    return true;
  };

  // Buka / Kunci kembali akses edit Warga (Super Admin / Pengelola Warga & KK)
  const toggleWargaKkLock = (noKk, nextLocked) => {
    if (!canManageWarga && !canManageKk) {
      notify('Akses ditolak! Anda tidak memiliki izin mengatur kunci data.', 'error');
      return false;
    }
    setWarga((prev) => prev.map((w) => (w.noKk === noKk ? { ...w, wargaLocked: nextLocked } : w)));
    setKeluarga((prev) => prev.map((k) => (k.noKk === noKk ? { ...k, wargaLocked: nextLocked } : k)));
    if (isSupabaseConfigured && supabase) {
      Promise.all([
        supabase.from('warga').update({ warga_locked: nextLocked }).eq('no_kk', noKk),
        supabase.from('keluarga').update({ warga_locked: nextLocked }).eq('no_kk', noKk),
      ]).catch(() => notify('Gagal memperbarui status kunci di database.', 'error'));
    }
    addLog(
      'Data Warga & KK',
      nextLocked ? 'Kunci Akses Warga' : 'Buka Kunci Akses Warga',
      `${authUser?.nama} ${nextLocked ? 'mengunci' : 'membuka kunci'} pengisian mandiri untuk KK ${noKk}`
    );
    notify(
      nextLocked
        ? `Data KK ${noKk} dikunci dari perubahan mandiri Warga.`
        : `Kunci dibuka! Warga pada KK ${noKk} dapat mengisi ulang 1x.`,
      'info'
    );
    return true;
  };

  // --- HELPER CRUD DATABASE UNTUK SELURUH MODUL LAINNYA ---
  const saveKematianRecord = async (record, isEdit = false, prevDocPath = '') => {
    if (isEdit) {
      setKematian((prev) => prev.map((k) => (k.id === record.id ? record : k)));
    } else {
      setKematian((prev) => [record, ...prev]);
    }
    if (isSupabaseConfigured) {
      try {
        const saved = await dbUpsertKematian(record, prevDocPath, authUser?.id);
        setKematian((prev) => prev.map((k) => (k.id === saved.id ? saved : k)));
      } catch (err: any) {
        notify(err?.message || 'Gagal menyimpan data kematian ke database.', 'error');
      }
    }
  };

  const syncWargaAndKkStatusDb = async (updatedWargaObj, updatedKkObj) => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      if (updatedWargaObj) {
        await supabase
          .from('warga')
          .update({ aktif: updatedWargaObj.aktif, status_tinggal: updatedWargaObj.statusTinggal })
          .eq('id', updatedWargaObj.id);
      }
      if (updatedKkObj) {
        await supabase
          .from('keluarga')
          .update({
            jumlah_anggota: updatedKkObj.jumlahAnggota,
            kepala_keluarga: updatedKkObj.kepalaKeluarga,
          })
          .eq('id', updatedKkObj.id);
      }
    } catch {}
  };

  const deleteKematianRecord = async (item) => {
    setKematian((prev) => prev.filter((k) => k.id !== item.id));
    if (isSupabaseConfigured) {
      try {
        await dbDeleteKematian(item);
      } catch (err: any) {
        notify(err?.message || 'Gagal menghapus data kematian di database.', 'error');
      }
    }
  };

  const createMutasiRecord = async (record) => {
    setMutasi((prev) => [record, ...prev]);
    if (isSupabaseConfigured) {
      try {
        await dbInsertMutasi(record, authUser?.id);
      } catch (err: any) {
        notify(err?.message || 'Gagal menyimpan mutasi warga ke database.', 'error');
      }
    }
  };

  const createSuratRecord = async (record) => {
    const withOwner = { ...record, pemohonUserId: record.pemohonUserId || authUser?.id || null };
    setSurat((prev) => [withOwner, ...prev]);
    if (isSupabaseConfigured) {
      try {
        await dbUpsertSurat(withOwner);
      } catch (err: any) {
        notify(err?.message || 'Gagal menyimpan permohonan surat ke database.', 'error');
      }
    }
  };

  const updateSuratStatusRecord = async (updatedItem) => {
    setSurat((prev) => prev.map((x) => (x.id === updatedItem.id ? updatedItem : x)));
    if (isSupabaseConfigured) {
      try {
        await dbUpsertSurat(updatedItem);
      } catch (err: any) {
        notify(err?.message || 'Gagal memperbarui status surat di database.', 'error');
      }
    }
  };

  const createKeuanganRecord = async (record) => {
    setKeuangan((prev) => [record, ...prev]);
    if (isSupabaseConfigured) {
      try {
        const saved = await dbInsertKeuangan(record, authUser?.id);
        setKeuangan((prev) => prev.map((k) => (k.id === saved.id ? saved : k)));
      } catch (err: any) {
        notify(err?.message || 'Gagal menyimpan transaksi kas ke database.', 'error');
      }
    }
  };

  const bayarIuranRecord = async (item) => {
    const updated = { ...item, status: 'Lunas', tanggalBayar: new Date().toISOString().slice(0, 10) };
    setIuran((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
    if (isSupabaseConfigured) {
      try {
        await dbUpsertIuran(updated, authUser?.id);
      } catch (err: any) {
        notify(err?.message || 'Gagal memperbarui pembayaran iuran di database.', 'error');
      }
    }
  };

  const createAgendaRecord = async (record) => {
    setAgenda((prev) => [record, ...prev]);
    if (isSupabaseConfigured) {
      dbInsertAgenda(record).catch((err) => notify(err?.message || 'Gagal menyimpan agenda.', 'error'));
    }
  };

  const deleteAgendaRecord = async (id) => {
    setAgenda((prev) => prev.filter((x) => x.id !== id));
    if (isSupabaseConfigured) {
      dbDeleteAgenda(id).catch((err) => notify(err?.message || 'Gagal menghapus agenda.', 'error'));
    }
  };

  const createPengumumanRecord = async (record) => {
    setPengumuman((prev) => [record, ...prev]);
    if (isSupabaseConfigured) {
      dbInsertPengumuman(record).catch((err) => notify(err?.message || 'Gagal menyimpan pengumuman.', 'error'));
    }
  };

  const deletePengumumanRecord = async (id) => {
    setPengumuman((prev) => prev.filter((x) => x.id !== id));
    if (isSupabaseConfigured) {
      dbDeletePengumuman(id).catch((err) => notify(err?.message || 'Gagal menghapus pengumuman.', 'error'));
    }
  };

  const createBeritaRecord = async (record) => {
    setBerita((prev) => [record, ...prev]);
    if (isSupabaseConfigured) {
      dbInsertBerita(record).catch((err) => notify(err?.message || 'Gagal menyimpan berita.', 'error'));
    }
  };

  const deleteBeritaRecord = async (id) => {
    setBerita((prev) => prev.filter((x) => x.id !== id));
    if (isSupabaseConfigured) {
      dbDeleteBerita(id).catch((err) => notify(err?.message || 'Gagal menghapus berita.', 'error'));
    }
  };

  const createGaleriRecord = async (record) => {
    setGaleri((prev) => [record, ...prev]);
    if (isSupabaseConfigured) {
      dbInsertGaleri(record).catch((err) => notify(err?.message || 'Gagal menyimpan galeri.', 'error'));
    }
  };

  const deleteGaleriRecord = async (id) => {
    setGaleri((prev) => prev.filter((x) => x.id !== id));
    if (isSupabaseConfigured) {
      dbDeleteGaleri(id).catch((err) => notify(err?.message || 'Gagal menghapus galeri.', 'error'));
    }
  };

  const createPengaduanRecord = async (record) => {
    const withOwner = { ...record, pelaporUserId: record.pelaporUserId || authUser?.id || null };
    setPengaduan((prev) => [withOwner, ...prev]);
    if (isSupabaseConfigured) {
      dbInsertPengaduan(withOwner).catch((err) => notify(err?.message || 'Gagal mengirim pengaduan.', 'error'));
    }
  };

  const updatePengaduanStatusRecord = async (id, status) => {
    setPengaduan((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (isSupabaseConfigured) {
      dbUpdatePengaduanStatus(id, status).catch((err) => notify(err?.message || 'Gagal memperbarui status pengaduan.', 'error'));
    }
  };

  const tindakLanjutPengaduanRecord = async (pengaduanId, nextStatus, entry) => {
    setPengaduan((prev) =>
      prev.map((a) =>
        a.id === pengaduanId
          ? { ...a, status: nextStatus, tindakLanjut: [...(a.tindakLanjut || []), entry] }
          : a
      )
    );
    if (isSupabaseConfigured) {
      try {
        await dbUpdatePengaduanStatus(pengaduanId, nextStatus);
        await dbInsertTindakLanjut(pengaduanId, {
          oleh: entry.oleh,
          catatan: entry.catatan,
          userId: authUser?.id,
        });
      } catch (err: any) {
        notify(err?.message || 'Gagal menyimpan tindak lanjut ke database.', 'error');
      }
    }
  };

  const submitKontakMessage = async (payload) => {
    if (isSupabaseConfigured) {
      await dbInsertPesanKontak(payload);
    }
  };

  const adminCreateUser = async (payload) => {
    if (!isSuperAdmin) return null;
    if (isSupabaseConfigured) {
      const created = await dbAdminCreateUser(payload);
      if (created) {
        setUsersState((prev) => [...prev, created]);
      }
      return created;
    }
    const newUser = {
      id: `USR-${Date.now().toString().slice(-3)}`,
      nama: payload.nama.trim(),
      email: payload.email.trim(),
      jabatan: payload.jabatan.trim() || 'Pengguna Terdaftar',
      role: 'Pengguna Kustom',
      status: payload.status,
      wargaId: payload.wargaId || null,
      noKk: payload.noKk || null,
      lastLogin: '-',
      permissions: { ...payload.permissions },
    };
    setUsersState((prev) => [...prev, newUser]);
    return newUser;
  };

  const adminUpdateUser = async (userId, updates) => {
    if (!isSuperAdmin) return false;
    setUsersState((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updates } : u))
    );
    if (isSupabaseConfigured) {
      try {
        await dbAdminUpdateUserMatrix(userId, updates);
      } catch (err: any) {
        notify(err?.message || 'Gagal memperbarui hak akses di database.', 'error');
        return false;
      }
    }
    return true;
  };

  const adminDeleteUser = async (userId) => {
    if (!isSuperAdmin) return;
    setUsersState((prev) => prev.filter((x) => x.id !== userId));
    if (isSupabaseConfigured) {
      try {
        await dbAdminDeleteUser(userId);
      } catch (err: any) {
        notify(err?.message || 'Gagal menghapus pengguna di database.', 'error');
      }
    }
  };

  const signInWithEmail = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) return;
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
    if (data.user) {
      await supabase
        .from('app_users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', data.user.id);
    }
  };

  const bootstrapSuperAdmin = async ({ nama, email, password }) => {
    if (!isSupabaseConfigured || !supabase) return;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { nama: nama.trim(), jabatan: 'Administrator Utama RT' } },
    });
    if (error) throw error;
    setNeedsBootstrap(false);
    return data;
  };

  // Brief skeleton transition for page navigation
  const triggerPageTransition = (fn) => {
    setLoadingPage(true);
    fn();
    setTimeout(() => setLoadingPage(false), 140);
  };

  // Sinkronkan authUser jika data permissions di daftar users diubah
  useEffect(() => {
    if (!authUser) return;
    if (isSupabaseConfigured && users.length === 0) return;
    const latest = users.find((u) => u.id === authUser.id);
    if (!latest) {
      setAuthUser(null);
      setViewMode('public');
      return;
    }
    if (latest.status !== 'Aktif') {
      setAuthUser(null);
      setViewMode('public');
      notify('Akun Anda telah dinonaktifkan oleh Super Admin.', 'error');
      return;
    }
    if (JSON.stringify(latest.permissions) !== JSON.stringify(authUser.permissions) || latest.role !== authUser.role) {
      setAuthUser(latest);
    }
  }, [users, authUser]);

  // Proteksi halaman: pastikan mode CMS / Portal tidak dapat diakses tanpa sesi aktif
  useEffect(() => {
    if (!authReady) return;
    if ((viewMode === 'cms' || viewMode === 'portal') && !authUser) {
      setViewMode('public');
      setPublicPage('login');
      return;
    }
    if (viewMode === 'portal' && authUser && !isSuperAdmin && !hasPermission('portal_warga')) {
      setViewMode(hasAnyCmsPermission ? 'cms' : 'public');
    }
  }, [authReady, authUser, viewMode, isSuperAdmin, hasAnyCmsPermission]);

  // Auto-redirect if user loses Super Admin or module permission while on restricted pages
  useEffect(() => {
    if (viewMode === 'public' && publicPage === 'about' && !isSuperAdmin) {
      setPublicPage('beranda');
    }
    if (viewMode === 'cms') {
      if (SUPER_ADMIN_ONLY_PAGES.includes(cmsPage) && !isSuperAdmin) {
        setCmsPage('dashboard');
        notify('Halaman tersebut khusus Super Admin.', 'info');
      } else if (!isSuperAdmin && !hasPermission(cmsPage)) {
        const firstAllowed = PERMISSION_COLUMNS.find((c) => c.key !== 'portal_warga' && hasPermission(c.key));
        if (firstAllowed) {
          setCmsPage(firstAllowed.key);
        } else if (hasPermission('portal_warga')) {
          setViewMode('portal');
        } else {
          setViewMode('public');
        }
      }
    }
  }, [authUser, viewMode, publicPage, cmsPage, isSuperAdmin]);

  const loginAs = (userObj) => {
    if (userObj.role !== 'Super Admin') {
      const allowedCms = PERMISSION_COLUMNS.find((c) => c.key !== 'portal_warga' && userObj.permissions?.[c.key]);
      const allowedPortal = Boolean(userObj.permissions?.portal_warga);
      if (!allowedCms && !allowedPortal) {
        notify(`Akun ${userObj.nama} belum memiliki hak akses modul apa pun. Hubungi Super Admin untuk mencentang hak akses di Matrix.`, 'error');
        return;
      }
      setAuthUser(userObj);
      addLog('Autentikasi', 'Login Pengguna', `Masuk sebagai ${userObj.nama} (${userObj.email})`);
      notify(`Selamat datang, ${userObj.nama}!`, 'success');
      if (allowedCms) {
        setCmsPage(allowedCms.key);
        setViewMode('cms');
      } else {
        setPortalPage('dashboard');
        setViewMode('portal');
      }
      return;
    }

    setAuthUser(userObj);
    addLog('Autentikasi', 'Login Super Admin', `Masuk sebagai Super Admin (${userObj.email})`);
    notify(`Selamat datang, ${userObj.nama} (Super Admin - All Access)!`, 'success');
    setCmsPage('dashboard');
    setViewMode('cms');
  };

  const logout = async () => {
    addLog('Autentikasi', 'Logout', `${authUser?.nama || 'Pengguna'} keluar dari sistem`);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
      clearPrivateStates();
    }
    setAuthUser(null);
    setViewMode('public');
    setPublicPage('beranda');
    notify('Anda berhasil keluar dari sesi.', 'info');
  };

  const value = {
    isSupabaseConfigured, authReady, needsBootstrap, publicStats,
    darkMode, setDarkMode,
    viewMode, setViewMode,
    publicPage, setPublicPage,
    cmsPage, setCmsPage,
    portalPage, setPortalPage,
    authUser, setAuthUser,
    isSuperAdmin, hasPermission, hasAnyCmsPermission, canManageWarga, canManageKk, canCheckIuran,
    loadingPage, triggerPageTransition,
    settings, updateSettings,
    aboutInfo, updateAboutInfo,
    warga, setWarga, saveWargaRecord, deleteWargaRecord,
    kematian, setKematian, saveKematianRecord, deleteKematianRecord, syncWargaAndKkStatusDb,
    keluarga, setKeluarga, saveKeluargaRecord, deleteKeluargaRecord,
    submitWargaSelfData, toggleWargaKkLock,
    mutasi, setMutasi, createMutasiRecord,
    surat, setSurat, createSuratRecord, updateSuratStatusRecord,
    keuangan, setKeuangan, createKeuanganRecord,
    iuran, setIuran, bayarIuranRecord,
    qrisConfig, updateQrisConfig, toggleIuranRumah,
    agenda, setAgenda, createAgendaRecord, deleteAgendaRecord,
    pengumuman, setPengumuman, createPengumumanRecord, deletePengumumanRecord,
    berita, setBerita, createBeritaRecord, deleteBeritaRecord,
    galeri, setGaleri, createGaleriRecord, deleteGaleriRecord,
    pengaduan, setPengaduan, createPengaduanRecord, updatePengaduanStatusRecord, tindakLanjutPengaduanRecord,
    submitKontakMessage,
    users, updateUsers, adminCreateUser, adminUpdateUser, adminDeleteUser,
    auditLogs, addLog,
    toasts, setToasts, notify,
    confirmState, askConfirm, closeConfirm,
    loginAs, signInWithEmail, bootstrapSuperAdmin, logout,
  };

  return <SimartContext.Provider value={value}>{children}</SimartContext.Provider>;
}

const useSimart = () => useContext(SimartContext);

// ============================================================================
// 4. SHARED UI COMPONENTS (TOAST, GLOBAL MODAL, CONFIRM, BADGE, SKELETON)
// ============================================================================

function ToastContainer() {
  const { toasts, setToasts } = useSimart();
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)]">
      {toasts.map((t) => {
        const tone =
          t.type === 'error'
            ? 'bg-red-600 text-white'
            : t.type === 'info'
            ? 'bg-slate-900 dark:bg-slate-800 text-white'
            : 'bg-emerald-600 text-white';
        return (
          <div
            key={t.id}
            className={`${tone} px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3 text-xs font-semibold`}
          >
            <div className="flex items-center gap-2">
              {t.type === 'error' ? (
                <XCircle className="w-4 h-4 shrink-0" />
              ) : t.type === 'info' ? (
                <Info className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{t.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="opacity-80 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function GlobalModal({
  open,
  onClose,
  title,
  subtitle = undefined,
  maxWidth = 'max-w-lg',
  footer = undefined,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: any;
  subtitle?: any;
  maxWidth?: string;
  footer?: any;
  children?: any;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div
        className={`w-full ${maxWidth} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-900 dark:text-slate-100`}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base font-extrabold truncate">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-wrap items-center justify-end gap-2 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

function ConfirmDialog() {
  const { confirmState, closeConfirm } = useSimart();
  if (!confirmState.open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
        <div className="p-5 flex items-start gap-3.5">
          <div className={`p-2.5 rounded-xl shrink-0 ${confirmState.danger ? 'bg-red-50 dark:bg-red-900/30 text-red-600' : 'bg-amber-50 dark:bg-amber-900/30 text-amber-600'}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1 flex-1">
            <h4 className="text-sm font-extrabold">{confirmState.title}</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{confirmState.message}</p>
          </div>
          <button type="button" onClick={closeConfirm} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex justify-end gap-2">
          <button type="button" onClick={closeConfirm} className={btnSecondary}>Batal</button>
          <button
            type="button"
            onClick={() => {
              confirmState.onConfirm?.();
              closeConfirm();
            }}
            className={confirmState.danger ? btnDanger : btnPrimary}
          >
            {confirmState.confirmText || 'Ya, Lanjutkan'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const s = String(status || '-');
  const green = ['Aktif', 'Lunas', 'Diterbitkan', 'Selesai', 'Publikasi', 'Masuk', 'Warga Masuk', 'Disetujui'];
  const amber = ['Menunggu', 'Verifikasi', 'Diproses', 'Akan Datang', 'Perubahan Alamat'];
  const red = ['Ditolak', 'Tunggakan', 'Belum Bayar', 'Keluar', 'Warga Keluar', 'Meninggal'];

  let cls = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  if (green.includes(s)) cls = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
  else if (amber.includes(s)) cls = 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300';
  else if (red.includes(s)) cls = 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cls}`}>
      {s}
    </span>
  );
}

function EmptyState({ title = 'Tidak ada data ditemukan', subtitle = 'Coba ubah kata kunci pencarian atau tambahkan data baru.' }) {
  return (
    <div className="py-10 px-4 text-center space-y-1.5">
      <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
        <Search className="w-5 h-5" />
      </div>
      <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{title}</p>
      <p className="text-[11px] text-slate-500">{subtitle}</p>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="h-24 rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
        <div className="h-24 rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
        <div className="h-24 rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
      </div>
      <div className="h-64 rounded-2xl bg-slate-200/70 dark:bg-slate-800" />
    </div>
  );
}

function SuperAdminAccessDenied({ featureName = 'halaman ini' }) {
  return (
    <div className={`${cardCls} p-8 max-w-lg mx-auto text-center space-y-3`}>
      <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-900/30 text-red-600 flex items-center justify-center mx-auto">
        <ShieldAlert className="w-6 h-6" />
      </div>
      <h3 className="text-base font-extrabold">Akses Terbatas — Khusus Super Admin</h3>
      <p className="text-xs text-slate-500 leading-relaxed">
        Anda tidak memiliki hak akses untuk membuka atau mengubah {featureName}. Silakan beralih ke role <strong>Super Admin</strong> untuk mengakses fitur ini.
      </p>
    </div>
  );
}

// Helper cetak & unduh dokumen HTML berformat A4 ke PDF asli
const A4_STANDALONE_CSS = `
  @page { size: A4 portrait; margin: 14mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 24px; background: #ffffff; font-size: 11px; line-height: 1.5; }
  .kop { display: flex; align-items: center; gap: 14px; border-bottom: 3px double #0f172a; padding-bottom: 10px; margin-bottom: 14px; }
  .kop-logo { width: 58px; height: 58px; flex-shrink: 0; }
  .kop-text { flex: 1; text-align: center; padding-right: 58px; }
  .kop-text h1 { margin: 0; font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; color: #0f172a; }
  .kop-text h2 { margin: 2px 0; font-size: 12px; text-transform: uppercase; font-weight: 700; color: #1e293b; }
  .kop-text p { margin: 2px 0 0; font-size: 10px; color: #334155; }
  .doc-title { text-align: center; margin: 12px 0 16px; }
  .doc-title h3 { margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; text-decoration: underline; color: #0f172a; }
  .doc-title p { margin: 3px 0 0; font-size: 10px; color: #475569; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #94a3b8; padding: 5px 7px; text-align: left; vertical-align: top; font-size: 10px; color: #0f172a; }
  th { background-color: #f1f5f9; font-weight: 700; text-transform: uppercase; }
  .flex { display: flex; }
  .items-start { align-items: flex-start; }
  .items-center { align-items: center; }
  .justify-end { justify-content: flex-end; }
  .gap-4 { gap: 14px; }
  .gap-5 { gap: 18px; }
  .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; margin-bottom: 12px; padding: 10px; background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 11px; }
  .w-24 { width: 92px; flex-shrink: 0; }
  .h-28 { height: 112px; }
  .w-40 { width: 150px; flex-shrink: 0; }
  .w-44 { width: 165px; flex-shrink: 0; }
  .w-52 { width: 205px; }
  .w-56 { width: 220px; }
  .pl-4 { padding-left: 16px; }
  .p-3 { padding: 10px; }
  .mb-1\\.5 { margin-bottom: 6px; }
  .mb-2 { margin-bottom: 8px; }
  .mb-3 { margin-bottom: 12px; }
  .mb-4 { margin-bottom: 14px; }
  .mb-6 { margin-bottom: 22px; }
  .mt-8 { margin-top: 28px; }
  .text-center { text-align: center; }
  .text-right { text-align: right; }
  .font-bold { font-weight: 700; }
  .font-semibold { font-weight: 600; }
  .font-mono { font-family: Consolas, 'Courier New', monospace; }
  .underline { text-decoration: underline; }
  .uppercase { text-transform: uppercase; }
  .bg-slate-50 { background-color: #f8fafc; }
  .bg-slate-100 { background-color: #f1f5f9; }
  .border { border: 1px solid #cbd5e1; }
  .border-slate-300 { border-color: #cbd5e1; }
  .border-slate-400 { border-color: #94a3b8; }
  .rounded, .rounded-lg { border-radius: 4px; }
  .space-y-1\\.5 > * + * { margin-top: 6px; }
  .ttd-wrap { margin-top: 28px; display: flex; justify-content: flex-end; }
  .ttd-box { width: 215px; text-align: center; font-size: 11px; }
  .ttd-space { height: 56px; }
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .scan-kk-header { border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; }
  .scan-kk-header h2 { margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; color: #0f172a; }
  .scan-kk-header p { margin: 2px 0 0; font-size: 10px; color: #334155; }
  .scan-kk-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; background: #ffffff; text-align: center; }
  .scan-kk-img { width: 100%; height: auto; max-height: 235mm; object-fit: contain; display: block; margin: 0 auto; }
  @media print { body { padding: 0; } }
`;

function loadExternalScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === 'true') return resolve();
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error(`Gagal memuat ${src}`)));
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => reject(new Error(`Gagal memuat ${src}`));
    document.head.appendChild(script);
  });
}

async function ensurePdfLibraries() {
  if (!window.html2canvas) {
    try {
      const mod = await import('html2canvas');
      window.html2canvas = mod.default || mod;
    } catch {
      await loadExternalScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    }
  }
  if (!window.jspdf) {
    try {
      const mod = await import('jspdf');
      window.jspdf = { jsPDF: mod.jsPDF || mod.default };
    } catch {
      await loadExternalScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    }
  }
}

async function downloadElementAsA4Pdf(docTitle, elementRef) {
  if (!elementRef?.current) throw new Error('Elemen dokumen tidak ditemukan');
  await ensurePdfLibraries();

  const sourceEl = elementRef.current;
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = '794px';
  host.style.background = '#ffffff';
  host.style.color = '#0f172a';
  host.style.padding = '32px 38px';
  host.innerHTML = sourceEl.innerHTML;
  document.body.appendChild(host);

  try {
    const canvas = await window.html2canvas(host, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (clonedDoc) => {
        // Bersihkan stylesheet Tailwind (oklch) di dokumen kloning agar html2canvas memakai CSS HEX murni
        clonedDoc.querySelectorAll('style, link[rel="stylesheet"]').forEach((el) => el.remove());
        const styleEl = clonedDoc.createElement('style');
        styleEl.textContent = A4_STANDALONE_CSS;
        clonedDoc.head.appendChild(styleEl);
      },
    });

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 10;
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;
    const imgHeight = (canvas.height * usableWidth) / canvas.width;
    const imgData = canvas.toDataURL('image/png');

    let heightLeft = imgHeight;
    let position = margin;

    pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight);
    heightLeft -= usableHeight;

    while (heightLeft > 1) {
      position = heightLeft - imgHeight + margin;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight);
      heightLeft -= usableHeight;
    }

    const safeName = `${docTitle.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`;
    const pdfBlob = pdf.output('blob');
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } finally {
    document.body.removeChild(host);
  }
}

function printElementAsA4Pdf(docTitle, elementRef) {
  if (!elementRef?.current) return false;
  const htmlDoc = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${docTitle}</title>
  <style>${A4_STANDALONE_CSS}</style>
</head>
<body>
  ${elementRef.current.innerHTML}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

  // Buka di tab baru non-sandboxed agar dialog print browser tidak diblokir iframe sandbox
  const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const printTab = window.open(blobUrl, '_blank', 'noopener,noreferrer');
  if (printTab) {
    setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
    return true;
  }

  // Fallback jika pop-up diblokir
  URL.revokeObjectURL(blobUrl);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(htmlDoc);
  doc.close();
  iframe.contentWindow.focus();
  setTimeout(() => {
    try {
      iframe.contentWindow.print();
    } catch {}
    setTimeout(() => document.body.removeChild(iframe), 1000);
  }, 200);
  return false;
}

function A4KopSurat({ settings }) {
  return (
    <div className="kop flex items-center gap-3.5 border-b-[3px] border-double border-slate-900 pb-2.5 mb-3.5">
      <div className="kop-logo w-14 h-14 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 4L8 14V30C8 45.5 18.2 58.6 32 62C45.8 58.6 56 45.5 56 30V14L32 4Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M32 10L14 17.5V30C14 42.1 21.6 52.3 32 55.3C42.4 52.3 50 42.1 50 30V17.5L32 10Z" fill="#2563EB" />
          <path d="M21 31L32 21L43 31H39V42H25V31H21Z" fill="#FFFFFF" />
          <rect x="29.5" y="34" width="5" height="8" fill="#1E3A8A" />
        </svg>
      </div>
      <div className="kop-text flex-1 text-center pr-14">
        <h1 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
          RUKUN TETANGGA {settings.rtName}
        </h1>
        <h2 className="text-xs font-bold uppercase text-slate-800">
          {settings.kelurahan} • {settings.kecamatan} • {settings.kota}
        </h2>
        <p className="text-[10px] text-slate-600 mt-0.5">
          Sekretariat: {settings.alamatSekretariat} • Telp: {settings.telepon} • Email: {settings.email}
        </p>
      </div>
    </div>
  );
}

function A4PrintFooterButtons({ onClose, docTitle, printRef }) {
  const { notify } = useSimart();
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadElementAsA4Pdf(docTitle || 'Dokumen-SIMART-A4', printRef);
      notify(`File "${docTitle || 'Dokumen-SIMART-A4'}.pdf" (A4) berhasil diunduh!`, 'success');
    } catch {
      notify('Gagal membuat file PDF otomatis. Gunakan tombol Cetak / Print.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    const opened = printElementAsA4Pdf(docTitle || 'Dokumen-SIMART-A4', printRef);
    notify(
      opened
        ? 'Membuka tab cetak A4 & dialog Print browser...'
        : 'Dialog cetak dipicu (izinkan pop-up jika tab cetak tidak terbuka).',
      'info'
    );
  };

  return (
    <div className="w-full flex flex-wrap items-center justify-between gap-2">
      <button type="button" onClick={onClose} className={btnSecondary}>
        Tutup
      </button>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handlePrint} className={btnSecondary}>
          <Printer className="w-4 h-4" /> Cetak / Print A4
        </button>
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloading}
          className={btnPrimary}
        >
          <Download className="w-4 h-4" /> {downloading ? 'Membuat PDF...' : 'Download PDF (A4)'}
        </button>
      </div>
    </div>
  );
}

// Modal Zoom Foto Interaktif (Zoom In / Zoom Out / Reset + Opsi Cetak / Download PDF A4)
function PhotoZoomModal({ photo, title, subtitle, onClose }) {
  const { settings, notify } = useSimart();
  const [scale, setScale] = useState(1);
  const [downloading, setDownloading] = useState(false);
  const scanPdfRef = useRef(null);

  useEffect(() => {
    setScale(1);
  }, [photo]);

  if (!photo) return null;

  const canExportPdf = Boolean(photo.src && photo.pdfTitle);

  const handleDownloadScanPdf = async () => {
    if (downloading || !canExportPdf) return;
    setDownloading(true);
    try {
      await downloadElementAsA4Pdf(photo.pdfTitle, scanPdfRef);
      notify(`File "${photo.pdfTitle}.pdf" (A4) berhasil diunduh!`, 'success');
    } catch {
      notify('Gagal membuat file PDF otomatis. Gunakan tombol Cetak / Print.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrintScanPdf = () => {
    if (!canExportPdf) return;
    const opened = printElementAsA4Pdf(photo.pdfTitle, scanPdfRef);
    notify(
      opened
        ? 'Membuka tab cetak A4 & dialog Print browser...'
        : 'Dialog cetak dipicu (izinkan pop-up jika tab cetak tidak terbuka).',
      'info'
    );
  };

  return (
    <GlobalModal
      open={Boolean(photo)}
      onClose={onClose}
      title={title || 'Pratinjau Foto'}
      subtitle={subtitle}
      maxWidth="max-w-3xl"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.5, Number((s - 0.25).toFixed(2))))}
              className={`${btnSecondary} py-1.5 px-2.5 text-xs`}
              title="Perkecil"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold w-12 text-center">{Math.round(scale * 100)}%</span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(3, Number((s + 0.25).toFixed(2))))}
              className={`${btnSecondary} py-1.5 px-2.5 text-xs`}
              title="Perbesar"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setScale(1)}
              className={`${btnSecondary} py-1.5 px-2.5 text-xs`}
              title="Reset Zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {canExportPdf && (
              <>
                <button type="button" onClick={handlePrintScanPdf} className={`${btnSecondary} py-1.5 px-3 text-xs`}>
                  <Printer className="w-3.5 h-3.5" /> Cetak / Print
                </button>
                <button
                  type="button"
                  onClick={handleDownloadScanPdf}
                  disabled={downloading}
                  className={`${btnPrimary} py-1.5 px-3 text-xs`}
                >
                  <Download className="w-3.5 h-3.5" /> {downloading ? 'Membuat PDF...' : 'Download PDF (A4)'}
                </button>
              </>
            )}
            <button type="button" onClick={onClose} className={canExportPdf ? `${btnSecondary} py-1.5 px-3 text-xs` : btnPrimary}>
              Tutup
            </button>
          </div>
        </div>
      }
    >
      <div className="min-h-[280px] max-h-[60vh] overflow-auto rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center p-4">
        {photo.src ? (
          <img
            src={photo.src}
            alt={title || 'Foto'}
            style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}
            className="max-h-[52vh] rounded-xl object-contain transition-transform duration-150 shadow-md"
          />
        ) : (
          <div
            style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}
            className="w-48 h-48 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex flex-col items-center justify-center shadow-lg transition-transform duration-150"
          >
            <span className="text-5xl font-extrabold">{photo.initials || 'WR'}</span>
            <span className="text-[11px] text-blue-100 mt-2">Belum ada foto diunggah</span>
          </div>
        )}
      </div>

      {/* Kontainer Tersembunyi Format A4 untuk Cetak / Download PDF Scan KK */}
      {canExportPdf && (
        <div className="hidden" aria-hidden="true">
          <div ref={scanPdfRef}>
            <div className="scan-kk-header">
              <div>
                <h2>{photo.pdfHeaderTitle || 'SALINAN ARSIP SCAN KARTU KELUARGA (KK)'}</h2>
                <p>
                  {settings.rtName} • {settings.kelurahan}, {settings.kecamatan}, {settings.kota}
                </p>
                {photo.pdfMeta && (
                  <p>
                    No. KK: <strong>{photo.pdfMeta.noKk}</strong> • Kepala Keluarga: <strong>{photo.pdfMeta.kepalaKeluarga}</strong> • Alamat: {photo.pdfMeta.alamat}
                  </p>
                )}
              </div>
              <div style={{ textAlign: 'right', fontSize: '9px', color: '#475569' }}>
                Dicetak via {settings.appName}<br />
                {formatDate(new Date().toISOString().slice(0, 10))}
              </div>
            </div>
            <div className="scan-kk-box">
              <img src={photo.src} alt={title || 'Scan Dokumen'} className="scan-kk-img" />
            </div>
          </div>
        </div>
      )}
    </GlobalModal>
  );
}

// Modal Pemotong & Pengatur Posisi Pas Foto Format 4x6 (Sebelum Simpan)
function PhotoCrop4x6Modal({ src, title = 'Atur Posisi Foto Format 4x6', onCancel, onConfirm }) {
  const FRAME_W = 240; // Rasio 4x6 (2:3)
  const FRAME_H = 360;
  const OUT_W = 480;   // Resolusi hasil 4x6 HD (480x720 px)
  const OUT_H = 720;

  const frameRef = useRef(null);
  const imgRef = useRef(null);
  const dragStartRef = useRef(null);

  const [imgSize, setImgSize] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  // Memuat dimensi asli gambar secara aman tanpa race-condition dengan event onLoad
  useEffect(() => {
    if (!src) {
      setImgSize(null);
      return;
    }
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setDragging(false);

    let cancelled = false;
    const probe = new window.Image();
    probe.onload = () => {
      if (!cancelled) {
        setImgSize({
          w: probe.naturalWidth || FRAME_W,
          h: probe.naturalHeight || FRAME_H,
        });
      }
    };
    probe.onerror = () => {
      if (!cancelled) {
        setImgSize({ w: FRAME_W, h: FRAME_H });
      }
    };
    probe.src = src;

    if (probe.complete && probe.naturalWidth > 0) {
      setImgSize({ w: probe.naturalWidth, h: probe.naturalHeight });
    }

    return () => {
      cancelled = true;
    };
  }, [src]);

  const baseScale = imgSize ? Math.max(FRAME_W / imgSize.w, FRAME_H / imgSize.h) : 1;

  const clampOffset = (nx, ny, targetZoom = zoom) => {
    if (!imgSize) return { x: 0, y: 0 };
    const dispW = imgSize.w * baseScale * targetZoom;
    const dispH = imgSize.h * baseScale * targetZoom;
    const maxX = Math.max(0, (dispW - FRAME_W) / 2);
    const maxY = Math.max(0, (dispH - FRAME_H) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nx)),
      y: Math.min(maxY, Math.max(-maxY, ny)),
    };
  };

  const handleImageLoad = (e) => {
    const w = e.currentTarget.naturalWidth || FRAME_W;
    const h = e.currentTarget.naturalHeight || FRAME_H;
    setImgSize((prev) => prev || { w, h });
  };

  const handleZoomChange = (nextZoomRaw) => {
    const clampedZoom = Math.min(4, Math.max(1, Number(nextZoomRaw.toFixed(2))));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  };

  // Non-passive wheel listener agar scroll roda mouse di atas foto langsung melakukan zoom
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !src) return;
    const onWheelZoom = (e) => {
      e.preventDefault();
      handleZoomChange(zoom + (e.deltaY < 0 ? 0.12 : -0.12));
    };
    el.addEventListener('wheel', onWheelZoom, { passive: false });
    return () => el.removeEventListener('wheel', onWheelZoom);
  }, [src, zoom, imgSize]);

  if (!src) return null;

  const handlePointerDown = (e) => {
    if (!imgSize) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(clampOffset(dragStartRef.current.startX + dx, dragStartRef.current.startY + dy));
  };

  const handlePointerUp = (e) => {
    if (!dragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    setDragging(false);
    dragStartRef.current = null;
  };

  const nudge = (dx, dy) => {
    setOffset((prev) => clampOffset(prev.x + dx, prev.y + dy));
  };

  const handleCenter = () => {
    setOffset({ x: 0, y: 0 });
  };

  const handleResetAll = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleApplyCrop = () => {
    if (!imgRef.current || !imgSize) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = OUT_W;
      canvas.height = OUT_H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, OUT_W, OUT_H);

      const previewDrawW = imgSize.w * baseScale * zoom;
      const previewDrawH = imgSize.h * baseScale * zoom;
      const previewDrawX = (FRAME_W - previewDrawW) / 2 + offset.x;
      const previewDrawY = (FRAME_H - previewDrawH) / 2 + offset.y;

      const ratio = OUT_W / FRAME_W;
      ctx.drawImage(
        imgRef.current,
        previewDrawX * ratio,
        previewDrawY * ratio,
        previewDrawW * ratio,
        previewDrawH * ratio
      );

      const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      onConfirm(croppedDataUrl);
    } catch {
      onConfirm(src);
    }
  };

  const dispW = imgSize ? imgSize.w * baseScale * zoom : FRAME_W;
  const dispH = imgSize ? imgSize.h * baseScale * zoom : FRAME_H;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-base font-extrabold flex items-center gap-2">
              <Crop className="w-4 h-4 text-blue-600" /> {title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Geser (drag) dan atur zoom agar wajah berada tepat di tengah bingkai <strong>4x6</strong> sebelum menyimpan
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            {/* Bingkai Crop 4x6 Interaktif */}
            <div className="flex flex-col items-center gap-2 shrink-0">
              <div
                ref={frameRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ width: `${FRAME_W}px`, height: `${FRAME_H}px`, touchAction: 'none' }}
                className={`relative overflow-hidden rounded-xl border-2 border-blue-600 bg-slate-900 shadow-lg select-none ${
                  dragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <img
                  ref={imgRef}
                  src={src}
                  alt="Atur Posisi 4x6"
                  onLoad={handleImageLoad}
                  draggable={false}
                  style={{
                    width: `${dispW}px`,
                    height: `${dispH}px`,
                    maxWidth: 'none',
                    left: '50%',
                    top: '50%',
                    transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                  }}
                  className="absolute pointer-events-none select-none"
                />

                {/* Overlay Panduan Center & Rasio 4x6 */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* Grid 3x3 */}
                  <div className="w-full h-full grid grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div key={idx} className="border border-white/25" />
                    ))}
                  </div>
                  {/* Garis Tengah Horizontal & Vertikal */}
                  <div className="absolute inset-y-0 left-1/2 w-px bg-amber-300/70 -translate-x-1/2" />
                  <div className="absolute inset-x-0 top-1/2 h-px bg-amber-300/70 -translate-y-1/2" />
                  {/* Panduan Siluet Kepala & Bahu Pas Foto 4x6 */}
                  <svg viewBox="0 0 240 360" className="absolute inset-0 w-full h-full opacity-55">
                    <ellipse cx="120" cy="132" rx="54" ry="70" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="5 4" />
                    <path d="M36 355 C44 268, 86 242, 120 242 C154 242, 196 268, 204 355" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="5 4" />
                  </svg>
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/70 text-white text-[10px] font-bold tracking-wide">
                    FORMAT 4x6
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Move className="w-3.5 h-3.5 text-blue-600" /> Seret foto untuk memposisikan
              </span>
            </div>

            {/* Panel Kontrol Zoom & Center */}
            <div className="w-full sm:w-56 space-y-3.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Perbesaran (Zoom)</span>
                  <span className="text-blue-600">{Math.round(zoom * 100)}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleZoomChange(zoom - 0.1)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                    title="Perkecil"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => handleZoomChange(zoom + 0.1)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                    title="Perbesar"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Tombol Center & Reset */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-xs font-bold">Posisi & Presisi Center</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={handleCenter}
                    className={`${btnPrimary} py-1.5 px-2.5 text-xs`}
                    title="Posisikan tepat di tengah (Center)"
                  >
                    <Crosshair className="w-3.5 h-3.5" /> Center
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className={`${btnSecondary} py-1.5 px-2.5 text-xs`}
                    title="Reset zoom & posisi awal"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                </div>

                {/* Tombol Geser Halus (Nudge) */}
                <div className="pt-1 flex flex-col items-center gap-1">
                  <button type="button" onClick={() => nudge(0, -10)} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer" title="Geser Atas">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => nudge(-10, 0)} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer" title="Geser Kiri">
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={handleCenter} className="px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 text-[10px] font-bold cursor-pointer">
                      TENGAH
                    </button>
                    <button type="button" onClick={() => nudge(10, 0)} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer" title="Geser Kanan">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button type="button" onClick={() => nudge(0, 10)} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer" title="Geser Bawah">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex items-center justify-end gap-2 shrink-0">
          <button type="button" onClick={onCancel} className={btnSecondary}>
            Batal
          </button>
          <button type="button" onClick={handleApplyCrop} disabled={!imgSize} className={btnPrimary}>
            <Check className="w-4 h-4" /> Gunakan Foto 4x6
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. SHARED ABOUT COMPONENT (1-SCREEN COMPACT, PHOTO ON TOP, SUPER ADMIN ONLY)
// ============================================================================

function AboutSectionCard() {
  const { aboutInfo, updateAboutInfo, isSuperAdmin, notify, addLog } = useSimart();
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(aboutInfo);
  const [cropSrc, setCropSrc] = useState(null);
  const photoInputRef = useRef(null);

  if (!isSuperAdmin) {
    return <SuperAdminAccessDenied featureName="menu About Aplikasi & Profil Programmer" />;
  }

  const openEditor = () => {
    setForm({ ...aboutInfo, techStackText: aboutInfo.techStack.join(', ') });
    setEditOpen(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Harap pilih file gambar (JPG, PNG, WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.programmerName.trim() || !form.aboutAppTitle.trim()) {
      notify('Nama programmer dan judul aplikasi wajib diisi.', 'error');
      return;
    }
    const updated = {
      ...form,
      techStack: (form.techStackText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    delete updated.techStackText;
    const ok = updateAboutInfo(updated);
    if (ok) {
      addLog('About', 'Perbarui About', `Super Admin memperbarui profil programmer (${updated.programmerName})`);
      notify('Informasi About & Profil Programmer berhasil diperbarui!', 'success');
      setEditOpen(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className={`${cardCls} overflow-hidden`}>
        {/* TOP PROFILE BANNER (FOTO PROFIL DI ATAS) */}
        <div className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-blue-900 px-6 py-5 text-white">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full border-4 border-white/90 shadow-xl overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                {aboutInfo.programmerPhoto ? (
                  <img
                    src={aboutInfo.programmerPhoto}
                    alt={aboutInfo.programmerName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-extrabold text-white">
                    {aboutInfo.programmerName
                      .split(' ')
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')}
                  </span>
                )}
              </div>
              <span
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center"
                title="Verified Super Admin"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-white" />
              </span>
            </div>

            <h2 className="mt-3 text-xl font-extrabold tracking-tight">{aboutInfo.programmerName}</h2>
            <p className="text-xs text-blue-200 font-medium">{aboutInfo.programmerRole}</p>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3 text-[11px] text-blue-100/90">
              <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {aboutInfo.programmerLocation}</span>
              <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {aboutInfo.programmerEmail}</span>
              <span className="inline-flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> {aboutInfo.programmerGithub}</span>
            </div>
          </div>

          <button
            onClick={openEditor}
            className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur text-white text-xs font-semibold transition cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit About
          </button>
        </div>

        {/* COMPACT 2-COLUMN BODY (MUAT 1 LAYAR TANPA SCROLL) */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Kiri: Tentang Pembuatan Aplikasi */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400">
                  <Layers className="w-4 h-4" /> {aboutInfo.aboutAppTitle}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                  {aboutInfo.appVersion}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {aboutInfo.aboutAppDescription}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase mb-1.5">Arsitektur & Teknologi</p>
              <div className="flex flex-wrap gap-1.5">
                {aboutInfo.techStack.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Kanan: Profil Programmer */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <Code2 className="w-4 h-4" /> Profil Programmer
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  <Lock className="w-3 h-3" /> Super Admin Only
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {aboutInfo.programmerBio}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/70">
                <p className="text-[10px] text-slate-500">Tahun Rilis</p>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{aboutInfo.releaseYear}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/70">
                <p className="text-[10px] text-slate-500">Target Produksi</p>
                <p className="text-xs font-bold text-slate-900 dark:text-white">React + Supabase</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL EDIT ABOUT & FOTO PROFIL (KHUSUS SUPER ADMIN) */}
      <GlobalModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Halaman About & Profil Programmer"
        subtitle="Hanya Super Admin yang memiliki hak ubah konten ini"
        footer={
          <>
            <button type="button" onClick={() => setEditOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-about" className={btnPrimary}><Check className="w-4 h-4" /> Simpan Perubahan</button>
          </>
        }
      >
        <form id="form-about" onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="w-16 h-24 rounded-xl overflow-hidden bg-blue-600 text-white flex items-center justify-center font-bold shrink-0 border border-slate-200 dark:border-slate-700">
              {form.programmerPhoto ? (
                <img src={form.programmerPhoto} alt="Preview 4x6" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-6 h-6" />
              )}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-bold">Foto Profil Programmer (Format 4x6)</p>
              <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => photoInputRef.current?.click()} className={`${btnSecondary} py-1 px-3 text-xs`}>
                  <Upload className="w-3.5 h-3.5" /> Ganti Foto
                </button>
                {form.programmerPhoto && (
                  <>
                    <button
                      type="button"
                      onClick={() => setCropSrc(form.programmerPhoto)}
                      className={`${btnSecondary} py-1 px-2.5 text-xs`}
                    >
                      <Crop className="w-3.5 h-3.5" /> Atur 4x6
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, programmerPhoto: '' })}
                      className="text-xs text-red-600 font-semibold px-2 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nama Programmer *</label>
              <input value={form.programmerName || ''} onChange={(e) => setForm({ ...form, programmerName: e.target.value })} className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Peran / Jabatan</label>
              <input value={form.programmerRole || ''} onChange={(e) => setForm({ ...form, programmerRole: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Domisili</label>
              <input value={form.programmerLocation || ''} onChange={(e) => setForm({ ...form, programmerLocation: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Email</label>
              <input value={form.programmerEmail || ''} onChange={(e) => setForm({ ...form, programmerEmail: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Judul Tentang Aplikasi *</label>
            <input value={form.aboutAppTitle || ''} onChange={(e) => setForm({ ...form, aboutAppTitle: e.target.value })} className={inputCls} required />
          </div>
          <div>
            <label className={labelCls}>Deskripsi Pembuatan Aplikasi</label>
            <textarea rows={2} value={form.aboutAppDescription || ''} onChange={(e) => setForm({ ...form, aboutAppDescription: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Bio Singkat Programmer</label>
            <textarea rows={2} value={form.programmerBio || ''} onChange={(e) => setForm({ ...form, programmerBio: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Tech Stack (pisahkan dengan koma)</label>
            <input value={form.techStackText || ''} onChange={(e) => setForm({ ...form, techStackText: e.target.value })} className={inputCls} />
          </div>
        </form>
      </GlobalModal>

      <PhotoCrop4x6Modal
        src={cropSrc}
        title="Atur Posisi Foto Profil (Format 4x6)"
        onCancel={() => setCropSrc(null)}
        onConfirm={(cropped) => {
          setForm((prev) => ({ ...prev, programmerPhoto: cropped }));
          setCropSrc(null);
          notify('Foto profil 4x6 diterapkan. Klik Simpan Perubahan untuk menyimpan.', 'info');
        }}
      />
    </div>
  );
}

// ============================================================================
// 6. WEBSITE PUBLIK (10 HALAMAN + ABOUT SUPER ADMIN ONLY)
// ============================================================================

function PublicWebsite() {
  const {
    isSupabaseConfigured: supaMode, needsBootstrap, publicStats,
    darkMode, setDarkMode,
    publicPage, setPublicPage,
    setViewMode,
    authUser, isSuperAdmin, hasAnyCmsPermission,
    settings, warga, keluarga,
    pengumuman, berita, agenda, galeri,
    users, loginAs, signInWithEmail, bootstrapSuperAdmin, submitKontakMessage,
    notify, addLog,
  } = useSimart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBerita, setSelectedBerita] = useState(null);
  const [selectedGaleri, setSelectedGaleri] = useState(null);
  const [kontakForm, setKontakForm] = useState({ nama: '', email: '', pesan: '' });
  const [loginEmail, setLoginEmail] = useState(supaMode ? '' : 'superadmin@simart.demo');
  const [loginPass, setLoginPass] = useState(supaMode ? '' : 'demo1234');
  const [authLoading, setAuthLoading] = useState(false);
  const [bootstrapMode, setBootstrapMode] = useState(false);
  const [bootstrapName, setBootstrapName] = useState('');

  const navItems = useMemo(() => {
    const base = [
      { id: 'beranda', label: 'Beranda' },
      { id: 'profil', label: 'Profil RT' },
      { id: 'pengurus', label: 'Pengurus' },
      { id: 'informasi', label: 'Informasi' },
      { id: 'berita', label: 'Berita' },
      { id: 'agenda', label: 'Agenda' },
      { id: 'galeri', label: 'Galeri' },
      { id: 'pelayanan', label: 'Pelayanan' },
      { id: 'kontak', label: 'Kontak' },
    ];
    if (isSuperAdmin) {
      base.push({ id: 'about', label: 'About' });
    }
    return base;
  }, [isSuperAdmin]);

  const publishedPengumuman = pengumuman.filter((p) => p.status === 'Publikasi');
  const publishedBerita = berita.filter((b) => b.status === 'Publikasi');

  const handleNav = (id) => {
    if (id === 'about' && !isSuperAdmin) {
      notify('Menu About hanya dapat diakses oleh Super Admin.', 'error');
      return;
    }
    setPublicPage(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (supaMode) {
      setAuthLoading(true);
      try {
        if (bootstrapMode && needsBootstrap) {
          if (!bootstrapName.trim() || loginPass.length < 6) {
            notify('Nama lengkap dan kata sandi (minimal 6 karakter) wajib diisi.', 'error');
            setAuthLoading(false);
            return;
          }
          await bootstrapSuperAdmin({ nama: bootstrapName, email: loginEmail, password: loginPass });
          notify('Akun Super Admin pertama berhasil dibuat! Silakan cek email konfirmasi jika diaktifkan, atau langsung masuk.', 'success');
          setBootstrapMode(false);
        } else {
          await signInWithEmail(loginEmail, loginPass);
          notify('Berhasil masuk ke sistem SIMART!', 'success');
        }
      } catch (err: any) {
        notify(err?.message || 'Email atau kata sandi salah.', 'error');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    const found = users.find((u) => u.email.toLowerCase() === loginEmail.trim().toLowerCase());
    if (!found) {
      notify('Akun demonstrasi tidak ditemukan. Gunakan tombol Login Cepat di bawah.', 'error');
      return;
    }
    if (found.status !== 'Aktif') {
      notify('Akun ini berstatus Nonaktif.', 'error');
      return;
    }
    loginAs(found);
  };

  const handleKontakSubmit = async (e) => {
    e.preventDefault();
    if (!kontakForm.nama.trim() || !kontakForm.pesan.trim()) {
      notify('Nama dan pesan wajib diisi.', 'error');
      return;
    }
    try {
      await submitKontakMessage(kontakForm);
      addLog('Kontak Publik', 'Kirim Pesan', `Pesan dari ${kontakForm.nama}`);
      notify('Pesan Anda berhasil dikirim ke Sekretariat RT!', 'success');
      setKontakForm({ nama: '', email: '', pesan: '' });
    } catch (err: any) {
      notify(err?.message || 'Gagal mengirim pesan. Coba lagi nanti.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* HEADER PUBLIK */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button onClick={() => handleNav('beranda')} className="flex items-center gap-2.5 text-left cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight leading-none">{settings.appName}</div>
              <div className="text-[10px] font-semibold text-slate-500">{settings.rtName}</div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  publicPage === item.id
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Ubah Tema"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {authUser ? (
              <button
                onClick={() => setViewMode(hasAnyCmsPermission ? 'cms' : 'portal')}
                className={`${btnPrimary} py-2 px-3.5 text-xs`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                {hasAnyCmsPermission ? 'Ke CMS' : 'Portal Warga'}
              </button>
            ) : (
              <button onClick={() => handleNav('login')} className={`${btnPrimary} py-2 px-4 text-xs`}>
                <Lock className="w-3.5 h-3.5" /> Login
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* MOBILE NAV */}
        {mobileMenuOpen && (
          <div className="lg:hidden px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-2 gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`px-3 py-2 rounded-xl text-left text-xs font-semibold ${
                  publicPage === item.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1">
        {/* 1. BERANDA */}
        {publicPage === 'beranda' && (
          <div className="space-y-14 pb-16">
            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4" /> Portal Digital Resmi {settings.rtName}
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                    {settings.appName} — {settings.tagline}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                    Sistem terpadu untuk pelayanan surat pengantar, transparansi kas & iuran lingkungan, informasi agenda warga, serta pengaduan masyarakat di {settings.kelurahan}.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button onClick={() => handleNav('pelayanan')} className={btnPrimary}>
                      Layanan Administrasi <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleNav('login')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/15 transition cursor-pointer"
                    >
                      Masuk Portal Warga / CMS
                    </button>
                  </div>
                </div>

                {/* Statistik Ringkas Hero */}
                <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
                  {[
                    { label: 'Warga Aktif', value: supaMode && publicStats ? publicStats.warga_aktif : warga.filter((w) => w.aktif).length, icon: Users },
                    { label: 'Kepala Keluarga', value: supaMode && publicStats ? publicStats.keluarga : keluarga.length, icon: Home },
                    { label: 'Pengurus Aktif', value: supaMode && publicStats ? publicStats.pengurus : settings.pengurus.length, icon: Award },
                    { label: 'Agenda Bulan Ini', value: supaMode && publicStats ? publicStats.agenda : agenda.length, icon: Calendar },
                  ].map((st, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-white/10 backdrop-blur border border-white/10">
                      <st.icon className="w-5 h-5 text-blue-300 mb-2" />
                      <div className="text-2xl font-extrabold">{st.value}</div>
                      <div className="text-xs text-slate-300">{st.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Sambutan Ketua RT */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className={`${cardCls} p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6`}>
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-extrabold text-2xl flex items-center justify-center shrink-0 shadow-md">
                  BS
                </div>
                <div className="space-y-2 text-center md:text-left">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Sambutan Ketua RT</span>
                  <h2 className="text-xl font-extrabold">{settings.namaKetuaRt}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    "{settings.sambutanKetua}"
                  </p>
                </div>
              </div>
            </section>

            {/* Pengumuman & Agenda */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-blue-600" /> Pengumuman Terbaru
                  </h2>
                  <button onClick={() => handleNav('informasi')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">
                    Lihat Semua
                  </button>
                </div>
                <div className="space-y-3">
                  {publishedPengumuman.slice(0, 3).map((p) => (
                    <div key={p.id} className={`${cardCls} p-4`}>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span className="font-bold text-blue-600">{p.kategori}</span>
                        <span>{formatDate(p.tanggal)}</span>
                      </div>
                      <h3 className="text-sm font-bold">{p.judul}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{p.isi}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-600" /> Agenda Mendatang
                  </h2>
                  <button onClick={() => handleNav('agenda')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">
                    Semua Agenda
                  </button>
                </div>
                <div className="space-y-3">
                  {agenda.slice(0, 3).map((a) => (
                    <div key={a.id} className={`${cardCls} p-4 space-y-1`}>
                      <div className="flex items-center justify-between">
                        <StatusBadge status={a.status} />
                        <span className="text-[11px] text-slate-500">{formatDate(a.tanggal)}</span>
                      </div>
                      <h3 className="text-sm font-bold pt-1">{a.judul}</h3>
                      <p className="text-xs text-slate-500">{a.waktu} • {a.lokasi}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Berita Terbaru */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-indigo-600" /> Berita Lingkungan
                </h2>
                <button onClick={() => handleNav('berita')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">
                  Semua Berita
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {publishedBerita.map((b) => (
                  <article key={b.id} className={`${cardCls} overflow-hidden flex flex-col`}>
                    <div className={`h-32 bg-gradient-to-r ${b.warnaCover} p-5 flex items-end text-white`}>
                      <span className="px-2.5 py-1 rounded-lg bg-black/25 backdrop-blur text-[11px] font-bold">{b.kategori}</span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <p className="text-[11px] text-slate-500">{formatDate(b.tanggal)} • Oleh {b.penulis}</p>
                        <h3 className="text-base font-bold mt-1">{b.judul}</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">{b.ringkasan}</p>
                      </div>
                      <button onClick={() => setSelectedBerita(b)} className="text-xs font-bold text-blue-600 hover:underline self-start cursor-pointer">
                        Baca selengkapnya →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Galeri Dokumentasi */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <Image className="w-5 h-5 text-pink-600" /> Galeri Dokumentasi
                </h2>
                <button onClick={() => handleNav('galeri')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">
                  Lihat Galeri
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {galeri.slice(0, 4).map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setSelectedGaleri(g)}
                    className={`${cardCls} overflow-hidden text-left group cursor-pointer`}
                  >
                    <div className={`h-28 bg-gradient-to-br ${g.warna} flex items-center justify-center text-white/90 group-hover:scale-105 transition`}>
                      <Camera className="w-7 h-7" />
                    </div>
                    <div className="p-3">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">{g.album}</p>
                      <p className="text-xs font-bold truncate">{g.judul}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 2. PROFIL RT */}
        {publicPage === 'profil' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <div className={`${cardCls} p-6 sm:p-8 space-y-4`}>
              <span className="text-xs font-bold text-blue-600 uppercase">Profil Wilayah</span>
              <h1 className="text-2xl font-extrabold">{settings.rtName} — {settings.kelurahan}</h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {settings.rtName} merupakan bagian dari {settings.kelurahan}, {settings.kecamatan}, {settings.kota}. Sekretariat berlokasi di {settings.alamatSekretariat}.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900">
                  <h3 className="text-sm font-bold text-blue-700 dark:text-blue-300 mb-1">Visi Lingkungan</h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{settings.visi}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <h3 className="text-sm font-bold mb-1">Misi Utama</h3>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
                    {settings.misi.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. STRUKTUR PENGURUS */}
        {publicPage === 'pengurus' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold">Struktur Pengurus {settings.rtName}</h1>
              <p className="text-xs text-slate-500 mt-1">Susunan kepengurusan aktif periode berjalan</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {settings.pengurus.map((p) => (
                <div key={p.id} className={`${cardCls} p-5 flex items-center gap-4`}>
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center shrink-0">
                    {p.nama.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-blue-600">{p.jabatan}</span>
                    <h3 className="text-sm font-extrabold">{p.nama}</h3>
                    <p className="text-[11px] text-slate-500">Periode {p.periode} • {p.kontak}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. INFORMASI / PENGUMUMAN */}
        {publicPage === 'informasi' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-5">
            <h1 className="text-2xl font-extrabold">Informasi & Pengumuman Resmi</h1>
            <div className="space-y-3">
              {publishedPengumuman.map((p) => (
                <div key={p.id} className={`${cardCls} p-5 space-y-1.5`}>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-bold text-blue-600">{p.kategori}</span>
                    <span>{formatDate(p.tanggal)}</span>
                  </div>
                  <h3 className="text-base font-bold">{p.judul}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{p.isi}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. BERITA */}
        {publicPage === 'berita' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <h1 className="text-2xl font-extrabold">Berita & Artikel Warga</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {publishedBerita.map((b) => (
                <article key={b.id} className={`${cardCls} overflow-hidden flex flex-col`}>
                  <div className={`h-36 bg-gradient-to-r ${b.warnaCover} p-5 flex items-end text-white`}>
                    <span className="px-2.5 py-1 rounded-lg bg-black/25 text-xs font-bold">{b.kategori}</span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs text-slate-500">{formatDate(b.tanggal)} • {b.penulis}</p>
                      <h3 className="text-base font-bold mt-1">{b.judul}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">{b.ringkasan}</p>
                    </div>
                    <button onClick={() => setSelectedBerita(b)} className="text-xs font-bold text-blue-600 hover:underline self-start cursor-pointer">
                      Baca Artikel Lengkap →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 6. AGENDA */}
        {publicPage === 'agenda' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-5">
            <h1 className="text-2xl font-extrabold">Agenda & Kegiatan Lingkungan</h1>
            <div className="space-y-3">
              {agenda.map((a) => (
                <div key={a.id} className={`${cardCls} p-5 flex flex-wrap items-center justify-between gap-4`}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={a.status} />
                      <span className="text-xs text-slate-500">{formatDate(a.tanggal)} • {a.waktu}</span>
                    </div>
                    <h3 className="text-base font-bold">{a.judul}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{a.lokasi} — {a.deskripsi}</p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">PJ: {a.penanggungJawab}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. GALERI */}
        {publicPage === 'galeri' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <h1 className="text-2xl font-extrabold">Galeri Dokumentasi Kegiatan</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {galeri.map((g) => (
                <button key={g.id} onClick={() => setSelectedGaleri(g)} className={`${cardCls} overflow-hidden text-left group cursor-pointer`}>
                  <div className={`h-36 bg-gradient-to-br ${g.warna} flex items-center justify-center text-white/90 group-hover:scale-105 transition`}>
                    <Camera className="w-8 h-8" />
                  </div>
                  <div className="p-4">
                    <span className="text-[10px] font-bold text-blue-600 uppercase">{g.album}</span>
                    <h3 className="text-sm font-bold mt-0.5">{g.judul}</h3>
                    <p className="text-[11px] text-slate-500 mt-1">{formatDate(g.tanggal)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 8. PELAYANAN */}
        {publicPage === 'pelayanan' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold">Pelayanan Administrasi Warga</h1>
                <p className="text-xs text-slate-500 mt-1">6 jenis layanan surat pengantar resmi {settings.rtName} yang dapat diajukan secara online melalui Portal Warga</p>
              </div>
              <button onClick={() => handleNav('login')} className={btnPrimary}>
                Ajukan Layanan Online <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {JENIS_SURAT_OPTIONS.map((srv, idx) => (
                <div key={srv.kode} className={`${cardCls} p-5 flex flex-col justify-between gap-3 hover:border-blue-300 dark:hover:border-blue-700`}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-slate-400">0{idx + 1}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{srv.nama}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{srv.deskripsi}</p>
                  </div>
                  <div className="pt-1">
                    <button onClick={() => handleNav('login')} className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer">
                      Ajukan Surat Ini →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. KONTAK */}
        {publicPage === 'kontak' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className={`md:col-span-5 ${cardCls} p-6 space-y-4`}>
              <h1 className="text-xl font-extrabold">Hubungi Sekretariat</h1>
              <p className="text-xs text-slate-500">Informasi alamat dan jam operasional pelayanan {settings.rtName}</p>
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5"><MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" /><span>{settings.alamatSekretariat}</span></div>
                <div className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-blue-600 shrink-0" /><span>{settings.telepon} / WA: {settings.whatsapp}</span></div>
                <div className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-blue-600 shrink-0" /><span>{settings.email}</span></div>
                <div className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-blue-600 shrink-0" /><span>{settings.jamLayanan}</span></div>
              </div>
            </div>

            <form onSubmit={handleKontakSubmit} className={`md:col-span-7 ${cardCls} p-6 space-y-4`}>
              <h2 className="text-base font-bold">Kirim Pesan atau Pertanyaan</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Nama Lengkap *</label>
                  <input value={kontakForm.nama} onChange={(e) => setKontakForm({ ...kontakForm, nama: e.target.value })} className={inputCls} required />
                </div>
                <div>
                  <label className={labelCls}>Email / No. WA</label>
                  <input value={kontakForm.email} onChange={(e) => setKontakForm({ ...kontakForm, email: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Pesan *</label>
                <textarea rows={3} value={kontakForm.pesan} onChange={(e) => setKontakForm({ ...kontakForm, pesan: e.target.value })} className={inputCls} required />
              </div>
              <button type="submit" className={btnPrimary}><Send className="w-4 h-4" /> Kirim Pesan</button>
            </form>
          </div>
        )}

        {/* 10. ABOUT (KHUSUS SUPER ADMIN - 1 LAYAR) */}
        {publicPage === 'about' && isSuperAdmin && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            <AboutSectionCard />
          </div>
        )}

        {/* 11. LOGIN MULTI-ROLE */}
        {publicPage === 'login' && (
          <div className="max-w-md mx-auto px-4 py-12">
            <div className={`${cardCls} p-6 sm:p-8 space-y-5`}>
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto mb-2 shadow-sm">
                  <Lock className="w-5 h-5" />
                </div>
                <h1 className="text-xl font-extrabold">
                  {bootstrapMode && needsBootstrap ? `Aktivasi Super Admin ${settings.appName}` : `Masuk ke ${settings.appName}`}
                </h1>
                <p className="text-xs text-slate-500">
                  {bootstrapMode && needsBootstrap
                    ? 'Pendaftaran 1x Super Admin pertama untuk menginisialisasi sistem'
                    : 'Masuk sebagai Super Admin (All Access) atau pengguna yang ditambahkan Super Admin'}
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3">
                {bootstrapMode && needsBootstrap && (
                  <div>
                    <label className={labelCls}>Nama Lengkap Super Admin *</label>
                    <input value={bootstrapName} onChange={(e) => setBootstrapName(e.target.value)} placeholder="Contoh: Ketua RT / Admin Utama" className={inputCls} required />
                  </div>
                )}
                <div>
                  <label className={labelCls}>Email Akun</label>
                  <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="nama@email.com" className={inputCls} required />
                </div>
                <div>
                  <label className={labelCls}>Kata Sandi</label>
                  <input type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="••••••••" className={inputCls} required />
                </div>
                <button type="submit" disabled={authLoading} className={`${btnPrimary} w-full`}>
                  {authLoading ? 'Memproses...' : bootstrapMode && needsBootstrap ? 'Daftarkan Super Admin Pertama' : 'Masuk Sekarang'}
                </button>
              </form>

              {supaMode && needsBootstrap && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setBootstrapMode(!bootstrapMode)}
                    className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    {bootstrapMode ? 'Sudah punya akun? Kembali ke Login' : 'Database baru? Aktivasi Super Admin Pertama'}
                  </button>
                </div>
              )}

              {!supaMode && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-[11px] font-bold text-slate-500 uppercase text-center">Akun Terdaftar (Login Cepat 1 Klik)</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {users.map((u) => {
                      const activePermCount = u.role === 'Super Admin'
                        ? PERMISSION_COLUMNS.length
                        : Object.values(u.permissions || {}).filter(Boolean).length;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => loginAs(u)}
                          className="flex items-center justify-between px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:border-blue-300 text-left transition cursor-pointer"
                        >
                          <div>
                            <div className="text-xs font-bold flex items-center gap-1.5">
                              <span>{u.nama}</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.role === 'Super Admin' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                                {u.role === 'Super Admin' ? 'Super Admin • All Access' : `${u.jabatan || 'Pengguna'} (${activePermCount} Akses)`}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500">{u.email}</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* FOOTER PUBLIK */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-white font-extrabold text-sm">
              <Building2 className="w-5 h-5 text-blue-500" /> {settings.appName} — {settings.rtName}
            </div>
            <p className="text-slate-400 leading-relaxed">{settings.tagline}</p>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-white uppercase">Navigasi Cepat</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {navItems.map((item) => (
                <button key={item.id} onClick={() => handleNav(item.id)} className="hover:text-white cursor-pointer">
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-white uppercase">Sekretariat</p>
            <p className="text-slate-400">{settings.alamatSekretariat}</p>
            <p className="text-slate-400">Telp: {settings.telepon} • {settings.email}</p>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
          © 2026 {settings.appName} ({settings.rtName} {settings.kelurahan}). Prototype Sistem Informasi Administrasi RT.
        </div>
      </footer>

      {/* Modal Detail Berita */}
      <GlobalModal open={Boolean(selectedBerita)} onClose={() => setSelectedBerita(null)} title={selectedBerita?.judul} subtitle={`${selectedBerita?.kategori || ''} • ${formatDate(selectedBerita?.tanggal)}`}>
        {selectedBerita && (
          <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedBerita.ringkasan}</p>
            <p>{selectedBerita.isi}</p>
          </div>
        )}
      </GlobalModal>

      {/* Modal Detail Galeri */}
      <GlobalModal open={Boolean(selectedGaleri)} onClose={() => setSelectedGaleri(null)} title={selectedGaleri?.judul} subtitle={`Album: ${selectedGaleri?.album || ''} • ${formatDate(selectedGaleri?.tanggal)}`}>
        {selectedGaleri && (
          <div className="space-y-3">
            <div className={`h-52 rounded-xl bg-gradient-to-br ${selectedGaleri.warna} flex items-center justify-center text-white`}>
              <Camera className="w-12 h-12" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{selectedGaleri.deskripsi}</p>
          </div>
        )}
      </GlobalModal>
    </div>
  );
}

// ============================================================================
// 7. CMS ADMINISTRATOR MODULES (16 MODUL + DATA KEMATIAN + ABOUT SUPER ADMIN)
// ============================================================================

// --- MODUL 01: DASHBOARD ---
function CmsDashboard() {
  const { warga, kematian, keluarga, surat, keuangan, agenda, auditLogs, isSuperAdmin, setCmsPage } = useSimart();

  const wargaAktif = warga.filter((w) => w.aktif);
  const laki = wargaAktif.filter((w) => w.jk === 'Laki-laki').length;
  const perempuan = wargaAktif.filter((w) => w.jk === 'Perempuan').length;
  const suratPending = surat.filter((s) => s.status === 'Menunggu' || s.status === 'Verifikasi').length;
  const kasMasuk = keuangan.filter((k) => k.jenis === 'Masuk').reduce((a, b) => a + b.nominal, 0);
  const kasKeluar = keuangan.filter((k) => k.jenis === 'Keluar').reduce((a, b) => a + b.nominal, 0);

  const genderData = [
    { name: 'Laki-laki', value: laki },
    { name: 'Perempuan', value: perempuan },
  ];

  const stats = [
    { label: 'Total Warga Aktif', val: wargaAktif.length, sub: `${laki} L • ${perempuan} P`, icon: Users, tone: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' },
    { label: 'Kepala Keluarga', val: keluarga.length, sub: 'Rumah tangga terdaftar', icon: Home, tone: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' },
    { label: 'Data Kematian', val: kematian.length, sub: 'Tersinkron warga & KK', icon: UserX, tone: 'text-slate-700 bg-slate-100 dark:bg-slate-800 dark:text-slate-300' },
    { label: 'Permohonan Surat', val: surat.length, sub: `${suratPending} menunggu proses`, icon: FileText, tone: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
    { label: 'Kas Masuk', val: formatRupiah(kasMasuk), sub: 'Total pemasukan', icon: Wallet, tone: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
    { label: 'Kas Keluar', val: formatRupiah(kasKeluar), sub: 'Total pengeluaran', icon: Receipt, tone: 'text-red-600 bg-red-50 dark:bg-red-900/30' },
    { label: 'Saldo Kas RT', val: formatRupiah(kasMasuk - kasKeluar), sub: 'Saldo bersih saat ini', icon: ShieldCheck, tone: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' },
    { label: 'Agenda Kegiatan', val: agenda.length, sub: `${agenda.filter((a) => a.status === 'Akan Datang').length} akan datang`, icon: Calendar, tone: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className={`${cardCls} p-4 flex items-center justify-between gap-3`}>
            <div className="min-w-0">
              <p className="text-xs text-slate-500">{s.label}</p>
              <p className="text-lg font-extrabold truncate mt-0.5">{s.val}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{s.sub}</p>
            </div>
            <div className={`p-3 rounded-2xl shrink-0 ${s.tone}`}>
              <s.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={`lg:col-span-8 ${cardCls} p-5`}>
          <h3 className="text-sm font-bold mb-4">Statistik Arus Kas Lingkungan (6 Bulan Terakhir)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CASHFLOW_CHART_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v / 1000000}jt`} />
                <Tooltip formatter={(val) => formatRupiah(val)} />
                <Legend />
                <Bar dataKey="masuk" name="Kas Masuk" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="keluar" name="Kas Keluar" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`lg:col-span-4 ${cardCls} p-5`}>
          <h3 className="text-sm font-bold mb-4">Komposisi Gender Warga Aktif</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={genderData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={78} paddingAngle={4}>
                  <Cell fill="#2563EB" />
                  <Cell fill="#10B981" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={`${cardCls} p-5 space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Agenda Terdekat</h3>
            <button onClick={() => setCmsPage('agenda')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">Kelola</button>
          </div>
          {agenda.slice(0, 3).map((a) => (
            <div key={a.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold">{a.judul}</div>
                <div className="text-slate-500">{formatDate(a.tanggal)} • {a.lokasi}</div>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </div>

        <div className={`${cardCls} p-5 space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Aktivitas Sistem Terbaru</h3>
            {isSuperAdmin && (
              <button onClick={() => setCmsPage('audit')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">Audit Log</button>
            )}
          </div>
          {auditLogs.slice(0, 3).map((l) => (
            <div key={l.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
              <div className="flex justify-between font-semibold">
                <span className="text-blue-600">{l.tindakan}</span>
                <span className="text-slate-400 font-mono text-[11px]">{l.waktu}</span>
              </div>
              <div className="text-slate-600 dark:text-slate-300 mt-0.5">{l.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- MODUL 01B: DATA KEMATIAN (TERHUBUNG OTOMATIS DENGAN DATA WARGA & KK) ---
function CmsDataKematian() {
  const {
    kematian, saveKematianRecord, deleteKematianRecord, syncWargaAndKkStatusDb,
    warga, setWarga,
    keluarga, setKeluarga,
    settings, notify, askConfirm, addLog,
  } = useSimart();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [editId, setEditId] = useState(null);
  const [zoomDoc, setZoomDoc] = useState(null);
  const [printPreview, setPrintPreview] = useState(null);
  const printAreaRef = useRef(null);
  const suratInputRef = useRef(null);

  const emptyForm = {
    wargaId: '',
    noKk: '',
    namaWarga: '',
    nik: '',
    tanggalMeninggal: new Date().toISOString().slice(0, 10),
    tempatMeninggal: '',
    penyebab: '',
    namaPelapor: '',
    suratKematian: '',
    suratKematianNama: '',
  };
  const [form, setForm] = useState(emptyForm);

  // Daftar warga aktif yang bisa dipilih untuk pencatatan kematian
  const wargaAktifOptions = useMemo(() => warga.filter((w) => w.aktif), [warga]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return kematian.filter(
      (k) =>
        k.namaWarga.toLowerCase().includes(q) ||
        (k.nik || '').includes(q) ||
        (k.tempatMeninggal || '').toLowerCase().includes(q) ||
        (k.namaPelapor || '').toLowerCase().includes(q)
    );
  }, [kematian, search]);

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditId(item.id);
    setForm({ ...emptyForm, ...item });
    setModalOpen(true);
  };

  // Pilih warga dari Data Warga -> otomatis isi Nama, NIK, dan No. KK
  const handleSelectWarga = (wargaId) => {
    const found = warga.find((w) => w.id === wargaId);
    if (!found) {
      setForm((prev) => ({ ...prev, wargaId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      wargaId: found.id,
      namaWarga: found.nama,
      nik: found.nik,
      noKk: found.noKk || '',
    }));
  };

  const handleUploadSurat = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';
    if (!isImage && !isPdf) {
      notify('Unggah file gambar (JPG/PNG) atau PDF surat keterangan kematian.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        suratKematian: String(reader.result),
        suratKematianNama: file.name,
      }));
      notify(`Berkas "${file.name}" berhasil dimuat.`, 'info');
    };
    reader.readAsDataURL(file);
  };

  // Sinkronisasi otomatis ke Data Warga & Data Kartu Keluarga (KK)
  const syncWargaAndKkOnDeath = (payload) => {
    const matchedWarga = warga.find((w) => (payload.wargaId && w.id === payload.wargaId) || w.nik === payload.nik);
    if (!matchedWarga) return { syncedWarga: false, syncedKk: false };

    const targetNoKk = matchedWarga.noKk || payload.noKk;

    // 1. Update status di Data Warga menjadi Meninggal & aktif: false
    const updatedWargaObj = { ...matchedWarga, aktif: false, statusTinggal: 'Meninggal' };
    const nextWarga = warga.map((w) =>
      w.id === matchedWarga.id ? updatedWargaObj : w
    );
    setWarga(nextWarga);

    // 2. Update Data Kartu Keluarga (KK): hitung ulang jumlah anggota aktif & tandai jika Kepala Keluarga meninggal
    let syncedKk = false;
    let updatedKkObj = null;
    if (targetNoKk) {
      const activeInKk = nextWarga.filter((w) => w.noKk === targetNoKk && w.aktif).length;
      setKeluarga((prev) =>
        prev.map((kk) => {
          if (kk.noKk !== targetNoKk) return kk;
          syncedKk = true;
          const isKepala = kk.nikKepala === matchedWarga.nik;
          updatedKkObj = {
            ...kk,
            jumlahAnggota: activeInKk,
            kepalaKeluarga:
              isKepala && !kk.kepalaKeluarga.includes('(Alm.)')
                ? `${kk.kepalaKeluarga} (Alm.)`
                : kk.kepalaKeluarga,
          };
          return updatedKkObj;
        })
      );
    }

    syncWargaAndKkStatusDb(updatedWargaObj, updatedKkObj);
    return { syncedWarga: true, syncedKk };
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.namaWarga.trim() || !form.nik.trim() || !form.tanggalMeninggal || !form.tempatMeninggal.trim() || !form.namaPelapor.trim()) {
      notify('Nama warga, NIK, tanggal, tempat meninggal, dan nama pelapor wajib diisi.', 'error');
      return;
    }

    if (editId) {
      const existing = kematian.find((k) => k.id === editId);
      saveKematianRecord({ ...existing, ...form, id: editId }, true, existing?.suratKematianPath || '');
      addLog('Data Kematian', 'Edit Data Kematian', `Memperbarui data kematian a.n. ${form.namaWarga}`);
      notify('Data kematian berhasil diperbarui.', 'success');
    } else {
      const matched = warga.find((w) => (form.wargaId && w.id === form.wargaId) || w.nik === form.nik);
      const matchedKk = keluarga.find((kk) => kk.noKk === (matched?.noKk || form.noKk));
      const newRecord = {
        ...form,
        id: `KMT-${Date.now().toString().slice(-5)}`,
        wargaId: matched?.id || form.wargaId || '',
        keluargaId: matchedKk?.id || matched?.keluargaId || '',
        noKk: matched?.noKk || form.noKk || '',
      };
      saveKematianRecord(newRecord, false, '');
      const { syncedWarga, syncedKk } = syncWargaAndKkOnDeath(newRecord);
      addLog(
        'Data Kematian',
        'Catat Kematian',
        `Mencatat kematian ${newRecord.namaWarga} (NIK: ${newRecord.nik})${syncedWarga ? ' — Data Warga & KK otomatis diperbarui' : ''}`
      );
      notify(
        syncedWarga
          ? `Data kematian disimpan. Status di Data Warga${syncedKk ? ' & Data KK' : ''} otomatis diperbarui!`
          : 'Data kematian berhasil disimpan.',
        'success'
      );
    }
    setModalOpen(false);
  };

  const handleDelete = (item) => {
    askConfirm({
      title: 'Hapus Data Kematian',
      message: `Hapus catatan kematian a.n. ${item.namaWarga}? Jika terhubung dengan Data Warga & KK, status warga akan dipulihkan ke Aktif.`,
      onConfirm: () => {
        deleteKematianRecord(item);
        const matched = warga.find((w) => (item.wargaId && w.id === item.wargaId) || w.nik === item.nik);
        if (matched) {
          const restoredObj = { ...matched, aktif: true, statusTinggal: 'Tetap' };
          const restoredWarga = warga.map((w) => (w.id === matched.id ? restoredObj : w));
          setWarga(restoredWarga);
          let restoredKkObj = null;
          if (matched.noKk) {
            const activeCount = restoredWarga.filter((w) => w.noKk === matched.noKk && w.aktif).length;
            setKeluarga((prev) =>
              prev.map((kk) => {
                if (kk.noKk !== matched.noKk) return kk;
                restoredKkObj = {
                  ...kk,
                  jumlahAnggota: activeCount,
                  kepalaKeluarga: kk.kepalaKeluarga.replace(' (Alm.)', ''),
                };
                return restoredKkObj;
              })
            );
          }
          syncWargaAndKkStatusDb(restoredObj, restoredKkObj);
        }
        addLog('Data Kematian', 'Hapus Data Kematian', `Menghapus data kematian ${item.namaWarga} & memulihkan status warga`);
        notify(`Data kematian ${item.namaWarga} dihapus dan status warga dipulihkan.`, 'info');
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardCls} p-4 flex items-center justify-between`}>
          <div>
            <p className="text-xs text-slate-500">Total Warga Meninggal</p>
            <p className="text-xl font-extrabold mt-0.5">{kematian.length} Orang</p>
          </div>
          <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <UserX className="w-5 h-5" />
          </div>
        </div>
        <div className={`${cardCls} p-4 flex items-center justify-between`}>
          <div>
            <p className="text-xs text-slate-500">Tersinkron Data Warga & KK</p>
            <p className="text-xl font-extrabold text-blue-600 mt-0.5">
              {kematian.filter((k) => warga.some((w) => w.nik === k.nik)).length} Data
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <div className={`${cardCls} p-4 flex items-center justify-between`}>
          <div>
            <p className="text-xs text-slate-500">Berkas Surat Kematian</p>
            <p className="text-xl font-extrabold text-emerald-600 mt-0.5">
              {kematian.filter((k) => k.suratKematian || k.suratKematianNama).length} Berkas
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600">
            <FileText className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xs min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, NIK, tempat, pelapor..."
            className={`${inputCls} pl-9 py-2 text-xs`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setPrintPreview({ mode: 'list', data: filtered })}
            className={`${btnSecondary} py-2 px-3 text-xs`}
          >
            <Printer className="w-3.5 h-3.5" /> Preview Cetak PDF (A4)
          </button>
          <button
            onClick={() => {
              exportToCsv('data-kematian-warga.csv', kematian);
              notify('Data kematian diekspor ke CSV.', 'success');
            }}
            className={`${btnSecondary} py-2 px-3 text-xs`}
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button onClick={openAdd} className={`${btnPrimary} py-2 px-3.5 text-xs`}>
            <Plus className="w-3.5 h-3.5" /> Catat Kematian
          </button>
        </div>
      </div>

      {/* Tabel Data Kematian */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
                <th className="px-4 py-3">Nama Warga & NIK</th>
                <th className="px-4 py-3">Tanggal & Tempat Meninggal</th>
                <th className="px-4 py-3">Penyebab</th>
                <th className="px-4 py-3">Pelapor</th>
                <th className="px-4 py-3">Surat Kematian</th>
                <th className="px-4 py-3">Sinkronisasi</th>
                <th className="px-4 py-3 text-right">Aksi CRUD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState title="Belum ada data kematian tercatat" /></td></tr>
              ) : (
                filtered.map((item) => {
                  const linkedWarga = warga.find((w) => w.nik === item.nik);
                  const linkedKk = keluarga.find((kk) => kk.noKk === (item.noKk || linkedWarga?.noKk));
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">{item.namaWarga}</div>
                        <div className="text-[11px] font-mono text-slate-500">NIK: {item.nik}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{formatDate(item.tanggalMeninggal)}</div>
                        <div className="text-[11px] text-slate-500">{item.tempatMeninggal}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{item.penyebab || '-'}</td>
                      <td className="px-4 py-3 font-medium">{item.namaPelapor}</td>
                      <td className="px-4 py-3">
                        {item.suratKematian && item.suratKematian.startsWith('data:image/') ? (
                          <button
                            type="button"
                            onClick={() =>
                              setZoomDoc({
                                src: item.suratKematian,
                                title: `Surat Keterangan Kematian — ${item.namaWarga}`,
                                subtitle: item.suratKematianNama,
                              })
                            }
                            className="inline-flex items-center gap-1 text-emerald-600 hover:underline font-semibold cursor-zoom-in"
                          >
                            <ZoomIn className="w-3.5 h-3.5" /> Lihat Surat
                          </button>
                        ) : item.suratKematianNama ? (
                          <span className="inline-flex items-center gap-1 text-blue-600 font-semibold">
                            <FileText className="w-3.5 h-3.5" /> {item.suratKematianNama}
                          </span>
                        ) : (
                          <span className="text-slate-400">Belum diunggah</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {linkedWarga ? (
                          <div className="space-y-0.5">
                            <StatusBadge status="Meninggal" />
                            <div className="text-[10px] text-emerald-600 font-semibold">
                              Terhubung Warga{linkedKk ? ` & KK ${linkedKk.noKk.slice(-4)}` : ''}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">Input Manual</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button onClick={() => setDetailItem(item)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer" title="Detail"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 cursor-pointer" title="Edit"><Edit3 className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(item)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 cursor-pointer" title="Hapus"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Data Kematian */}
      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Data Kematian Warga' : 'Catat Data Kematian Warga'}
        subtitle="Otomatis memperbarui status di Data Warga dan jumlah anggota di Data Kartu Keluarga (KK)"
        maxWidth="max-w-xl"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-kematian" className={btnPrimary}><Check className="w-4 h-4" /> Simpan Data Kematian</button>
          </>
        }
      >
        <form id="form-kematian" onSubmit={handleSave} className="space-y-3.5">
          {!editId && (
            <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-1.5">
              <label className={labelCls}>Pilih Warga Terdaftar (Auto-Fill & Sinkronisasi Otomatis)</label>
              <select
                value={form.wargaId}
                onChange={(e) => handleSelectWarga(e.target.value)}
                className={inputCls}
              >
                <option value="">-- Pilih dari Data Warga Aktif (atau isi manual di bawah) --</option>
                {wargaAktifOptions.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.nama} — NIK: {w.nik} (Rumah {w.noRumah || '-'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nama Warga *</label>
              <input value={form.namaWarga} onChange={(e) => setForm({ ...form, namaWarga: e.target.value })} className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>NIK *</label>
              <input value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} placeholder="16 digit NIK" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Tanggal Meninggal *</label>
              <input type="date" value={form.tanggalMeninggal} onChange={(e) => setForm({ ...form, tanggalMeninggal: e.target.value })} className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Tempat Meninggal *</label>
              <input value={form.tempatMeninggal} onChange={(e) => setForm({ ...form, tempatMeninggal: e.target.value })} placeholder="Rumah / Rumah Sakit..." className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Penyebab (Opsional)</label>
              <input value={form.penyebab} onChange={(e) => setForm({ ...form, penyebab: e.target.value })} placeholder="Sakit / Usia lanjut / dll." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Nama Pelapor *</label>
              <input value={form.namaPelapor} onChange={(e) => setForm({ ...form, namaPelapor: e.target.value })} placeholder="Nama anggota keluarga / pelapor" className={inputCls} required />
            </div>
          </div>

          {/* Upload Surat Keterangan Kematian */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold">Upload Surat Keterangan Kematian</p>
              <input ref={suratInputRef} type="file" accept="image/*,.pdf" onChange={handleUploadSurat} className="hidden" />
              <div className="flex gap-2">
                <button type="button" onClick={() => suratInputRef.current?.click()} className={`${btnSecondary} py-1 px-3 text-xs`}>
                  <Upload className="w-3.5 h-3.5" /> Pilih Berkas
                </button>
                {(form.suratKematian || form.suratKematianNama) && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, suratKematian: '', suratKematianNama: '' })}
                    className="text-xs text-red-600 font-semibold px-2 cursor-pointer"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
            {form.suratKematian && form.suratKematian.startsWith('data:image/') ? (
              <img src={form.suratKematian} alt="Preview Surat Kematian" className="w-full max-h-40 object-contain rounded-lg border border-slate-200 bg-white" />
            ) : form.suratKematianNama ? (
              <p className="text-xs text-blue-600 font-semibold flex items-center gap-1.5">
                <FileText className="w-4 h-4" /> {form.suratKematianNama}
              </p>
            ) : (
              <p className="text-[11px] text-slate-500">Format yang didukung: JPG, PNG, atau PDF.</p>
            )}
          </div>
        </form>
      </GlobalModal>

      {/* Modal Detail Kematian */}
      <GlobalModal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={`Detail Data Kematian — ${detailItem?.namaWarga}`}
        subtitle={`NIK: ${detailItem?.nik || '-'}`}
      >
        {detailItem && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div><span className="text-slate-500 block">Nama Warga</span><strong>{detailItem.namaWarga}</strong></div>
              <div><span className="text-slate-500 block">NIK</span><strong className="font-mono">{detailItem.nik}</strong></div>
              <div><span className="text-slate-500 block">Tanggal Meninggal</span><strong>{formatDate(detailItem.tanggalMeninggal)}</strong></div>
              <div><span className="text-slate-500 block">Tempat Meninggal</span><strong>{detailItem.tempatMeninggal}</strong></div>
              <div><span className="text-slate-500 block">Penyebab</span><strong>{detailItem.penyebab || '-'}</strong></div>
              <div><span className="text-slate-500 block">Nama Pelapor</span><strong>{detailItem.namaPelapor}</strong></div>
              <div className="col-span-2">
                <span className="text-slate-500 block">Surat Keterangan Kematian</span>
                <strong>{detailItem.suratKematianNama || 'Belum diunggah'}</strong>
              </div>
            </div>
            {detailItem.suratKematian && detailItem.suratKematian.startsWith('data:image/') && (
              <img
                src={detailItem.suratKematian}
                alt="Surat Kematian"
                onClick={() => setZoomDoc({ src: detailItem.suratKematian, title: `Surat Kematian — ${detailItem.namaWarga}`, subtitle: detailItem.suratKematianNama })}
                className="w-full max-h-56 object-contain rounded-xl border border-slate-200 bg-white cursor-zoom-in"
              />
            )}
          </div>
        )}
      </GlobalModal>

      {/* Zoom Surat Kematian */}
      <PhotoZoomModal
        photo={zoomDoc}
        title={zoomDoc?.title}
        subtitle={zoomDoc?.subtitle}
        onClose={() => setZoomDoc(null)}
      />

      {/* Preview Cetak PDF A4 Data Kematian */}
      <GlobalModal
        open={Boolean(printPreview)}
        onClose={() => setPrintPreview(null)}
        title="Preview Cetak Laporan Data Kematian (.PDF A4)"
        subtitle="Format Kertas A4 lengkap dengan Kop Surat & Logo resmi RT"
        maxWidth="max-w-4xl"
        footer={<A4PrintFooterButtons onClose={() => setPrintPreview(null)} docTitle="Laporan-Data-Kematian-A4" printRef={printAreaRef} />}
      >
        {printPreview && (
          <div className="bg-slate-100 dark:bg-slate-950 p-3 sm:p-5 rounded-xl overflow-auto">
            <div ref={printAreaRef} className="mx-auto bg-white text-slate-900 shadow-md border border-slate-200 p-6 sm:p-8 max-w-[794px]">
              <A4KopSurat settings={settings} />
              <div className="doc-title text-center my-4">
                <h3 className="text-sm font-extrabold uppercase underline">LAPORAN DATA KEMATIAN WARGA</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {settings.rtName} • {settings.kelurahan} • Dicetak pada {formatDate(new Date().toISOString().slice(0, 10))}
                </p>
              </div>
              <table className="w-full border-collapse text-[10px]">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-400 px-2 py-1.5">No</th>
                    <th className="border border-slate-400 px-2 py-1.5">Nama Warga & NIK</th>
                    <th className="border border-slate-400 px-2 py-1.5">Tanggal Meninggal</th>
                    <th className="border border-slate-400 px-2 py-1.5">Tempat Meninggal</th>
                    <th className="border border-slate-400 px-2 py-1.5">Penyebab</th>
                    <th className="border border-slate-400 px-2 py-1.5">Pelapor</th>
                  </tr>
                </thead>
                <tbody>
                  {printPreview.data.map((k, idx) => (
                    <tr key={k.id}>
                      <td className="border border-slate-400 px-2 py-1.5 text-center">{idx + 1}</td>
                      <td className="border border-slate-400 px-2 py-1.5">
                        <div className="font-bold">{k.namaWarga}</div>
                        <div className="font-mono text-[9px]">{k.nik}</div>
                      </td>
                      <td className="border border-slate-400 px-2 py-1.5">{formatDate(k.tanggalMeninggal)}</td>
                      <td className="border border-slate-400 px-2 py-1.5">{k.tempatMeninggal}</td>
                      <td className="border border-slate-400 px-2 py-1.5">{k.penyebab || '-'}</td>
                      <td className="border border-slate-400 px-2 py-1.5">{k.namaPelapor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="ttd-wrap mt-8 flex justify-end">
                <div className="ttd-box w-52 text-center text-xs">
                  <p>{settings.kota}, {formatDate(new Date().toISOString().slice(0, 10))}</p>
                  <p className="font-semibold">Ketua {settings.rtName}</p>
                  <div className="ttd-space h-14" />
                  <p className="font-bold underline">{settings.namaKetuaRt}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </GlobalModal>
    </div>
  );
}

// --- MODUL 02: DATA WARGA ---
function CmsDataWarga() {
  const {
    warga,
    saveWargaRecord,
    deleteWargaRecord,
    toggleWargaKkLock,
    canManageWarga,
    settings,
    notify,
    askConfirm,
  } = useSimart();
  const [search, setSearch] = useState('');
  const [filterJk, setFilterJk] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [page, setPage] = useState(1);
  const perPage = 6;

  const [modalOpen, setModalOpen] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [editId, setEditId] = useState(null);
  const [zoomPhoto, setZoomPhoto] = useState(null);
  const [cropSrc, setCropSrc] = useState(null);
  const [printPreview, setPrintPreview] = useState(null); // { mode: 'list' | 'single', data }
  const printAreaRef = useRef(null);
  const fotoInputRef = useRef(null);

  const emptyForm = {
    nik: '',
    noKk: '',
    nama: '',
    jk: 'Laki-laki',
    tempatLahir: '',
    tglLahir: '',
    agama: 'Islam',
    statusKawin: 'Belum Kawin',
    pendidikan: 'SMA',
    pekerjaan: '',
    golDarah: 'O',
    telepon: '',
    alamat: '',
    noRumah: '',
    hubungan: 'Anggota Keluarga',
    statusTinggal: 'Tetap',
    foto: '',
  };
  const [form, setForm] = useState(emptyForm);

  const filtered = useMemo(() => {
    return warga.filter((w) => {
      const q = search.toLowerCase();
      const matchSearch =
        w.nama.toLowerCase().includes(q) ||
        w.nik.includes(q) ||
        (w.noKk || '').includes(q) ||
        (w.alamat || '').toLowerCase().includes(q) ||
        (w.noRumah || '').toLowerCase().includes(q);
      const matchJk = filterJk === 'Semua' || w.jk === filterJk;
      const matchStatus = filterStatus === 'Semua' || w.statusTinggal === filterStatus;
      return matchSearch && matchJk && matchStatus;
    });
  }, [warga, search, filterJk, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const openAdd = () => {
    if (!canManageWarga) {
      notify('Akses ditolak! Anda tidak memiliki izin menambah Data Warga.', 'error');
      return;
    }
    setEditId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (w) => {
    if (!canManageWarga) {
      notify('Akses ditolak! Anda tidak memiliki izin mengubah Data Warga.', 'error');
      return;
    }
    setEditId(w.id);
    setForm({ ...emptyForm, ...w });
    setModalOpen(true);
  };

  const handleFotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Harap pilih file gambar (JPG, PNG, WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!canManageWarga) {
      notify('Akses ditolak! Anda tidak memiliki izin menyimpan Data Warga.', 'error');
      return;
    }
    if (!form.nama.trim() || !form.nik.trim() || !form.noKk.trim()) {
      notify('NIK, Nomor KK, dan Nama Lengkap wajib diisi.', 'error');
      return;
    }
    const ok = saveWargaRecord(form, editId);
    if (ok) setModalOpen(false);
  };

  const handleDelete = (w) => {
    if (!canManageWarga) {
      notify('Akses ditolak! Anda tidak memiliki izin menghapus Data Warga.', 'error');
      return;
    }
    askConfirm({
      title: 'Hapus Data Warga',
      message: `Apakah Anda yakin ingin menghapus data ${w.nama} (NIK: ${w.nik})?`,
      onConfirm: () => {
        deleteWargaRecord(w);
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama, NIK, KK, atau rumah..."
              className={`${inputCls} pl-9 py-2 text-xs`}
            />
          </div>
          <select
            value={filterJk}
            onChange={(e) => {
              setFilterJk(e.target.value);
              setPage(1);
            }}
            className={`${inputCls} w-auto py-2 text-xs`}
          >
            <option value="Semua">Semua Gender</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
            className={`${inputCls} w-auto py-2 text-xs`}
          >
            <option value="Semua">Semua Status</option>
            <option value="Tetap">Tetap</option>
            <option value="Kontrak">Kontrak</option>
            <option value="Sementara">Sementara</option>
            <option value="Meninggal">Meninggal</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canManageWarga ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Hak Kelola Aktif
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" /> Akses Dibatasi Super Admin
            </span>
          )}
          <button
            onClick={() => setPrintPreview({ mode: 'list', data: filtered })}
            className={`${btnSecondary} py-2 px-3 text-xs`}
          >
            <Printer className="w-3.5 h-3.5" /> Preview Cetak PDF (A4)
          </button>
          <button onClick={() => { exportToCsv('data-warga.csv', warga); notify('Data warga diekspor ke CSV.', 'success'); }} className={`${btnSecondary} py-2 px-3 text-xs`}>
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          {canManageWarga && (
            <button onClick={openAdd} className={`${btnPrimary} py-2 px-3.5 text-xs`}>
              <Plus className="w-3.5 h-3.5" /> Tambah Warga
            </button>
          )}
        </div>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
                <th className="px-4 py-3">Warga & NIK / KK</th>
                <th className="px-4 py-3">Gender & TTL</th>
                <th className="px-4 py-3">Agama / Gol. Darah</th>
                <th className="px-4 py-3">Pendidikan & Pekerjaan</th>
                <th className="px-4 py-3">Alamat & No. Rumah</th>
                <th className="px-4 py-3">HP / WA</th>
                <th className="px-4 py-3">Status & Kunci Warga</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {paginated.length === 0 ? (
                <tr><td colSpan={8}><EmptyState /></td></tr>
              ) : (
                paginated.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setZoomPhoto({
                              src: w.foto,
                              initials: w.nama.slice(0, 2).toUpperCase(),
                              title: `Foto Warga — ${w.nama}`,
                              subtitle: `NIK: ${w.nik} • No. Rumah ${w.noRumah || '-'}`,
                            })
                          }
                          title="Klik untuk zoom foto warga"
                          className="group relative w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center overflow-hidden shrink-0 ring-2 ring-transparent hover:ring-blue-500 transition cursor-zoom-in"
                        >
                          {w.foto ? (
                            <img src={w.foto} alt={w.nama} className="w-full h-full object-cover" />
                          ) : (
                            w.nama.slice(0, 2).toUpperCase()
                          )}
                          <span className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition">
                            <ZoomIn className="w-3.5 h-3.5" />
                          </span>
                        </button>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white truncate">{w.nama}</div>
                          <div className="text-[10px] font-mono text-slate-500">NIK: {w.nik}</div>
                          <div className="text-[10px] font-mono text-slate-400">KK: {w.noKk}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{w.jk}</div>
                      <div className="text-[11px] text-slate-500">{w.tempatLahir || '-'}, {formatDate(w.tglLahir)}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{w.agama || '-'} • <span className="font-semibold">{w.statusKawin || '-'}</span></div>
                      <div className="text-[11px] text-slate-500">Gol. Darah: <strong>{w.golDarah || '-'}</strong></div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{w.pekerjaan || '-'}</div>
                      <div className="text-[11px] text-slate-500">Pendidikan: {w.pendidikan || '-'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">No. {w.noRumah || '-'}</div>
                      <div className="text-[11px] text-slate-500 max-w-[160px] truncate" title={w.alamat}>{w.alamat}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px]">{w.telepon || '-'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={w.statusTinggal === 'Meninggal' ? 'Meninggal' : w.statusTinggal === 'Tetap' ? 'Aktif' : 'Menunggu'} />
                      <div className="text-[10px] text-slate-500 mt-0.5">{w.statusTinggal} • {w.hubungan || 'Anggota'}</div>
                      <div className="mt-1">
                        {w.wargaLocked ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                            <Lock className="w-2.5 h-2.5" /> Terkunci (1x)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-md">
                            Bisa Diisi Warga (1x)
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button onClick={() => setDetailItem(w)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer" title="Lihat Detail"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => setPrintPreview({ mode: 'single', data: w })} className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-emerald-600 cursor-pointer" title="Preview Cetak PDF (A4)"><Printer className="w-4 h-4" /></button>
                        {canManageWarga && (
                          <>
                            <button
                              onClick={() => toggleWargaKkLock(w.noKk, !w.wargaLocked)}
                              className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/30 text-amber-600 cursor-pointer"
                              title={w.wargaLocked ? 'Buka Kunci Pengisian Mandiri Warga' : 'Kunci Data dari Edit Warga'}
                            >
                              <Lock className="w-4 h-4" />
                            </button>
                            <button onClick={() => openEdit(w)} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 cursor-pointer" title="Edit Data"><Edit3 className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(w)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 cursor-pointer" title="Hapus Data"><Trash2 className="w-4 h-4" /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>Menampilkan {paginated.length} dari {filtered.length} warga</span>
          <div className="flex items-center gap-1">
            <button disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
            <span className="px-2 font-semibold">{safePage} / {totalPages}</span>
            <button disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {/* Modal Tambah / Edit Data Warga Lengkap */}
      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Data Warga' : 'Tambah Data Warga Baru'}
        subtitle="Lengkapi biodata kependudukan warga RT secara akurat"
        maxWidth="max-w-2xl"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-warga" className={btnPrimary}><Check className="w-4 h-4" /> Simpan Data Warga</button>
          </>
        }
      >
        <form id="form-warga" onSubmit={handleSave} className="space-y-4">
          {/* Upload Foto Warga */}
          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="w-16 h-24 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
              {form.foto ? <img src={form.foto} alt="Foto Warga 4x6" className="w-full h-full object-cover" /> : <Camera className="w-6 h-6" />}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold">Pas Foto Warga — Format 4x6 (Opsional)</p>
              <p className="text-[11px] text-slate-500">Pilih foto lalu arahkan wajah ke tengah bingkai 4x6 sebelum menyimpan</p>
              <input ref={fotoInputRef} type="file" accept="image/*" onChange={handleFotoUpload} className="hidden" />
              <div className="flex flex-wrap gap-2 pt-0.5">
                <button type="button" onClick={() => fotoInputRef.current?.click()} className={`${btnSecondary} py-1 px-3 text-xs`}>
                  <Upload className="w-3.5 h-3.5" /> {form.foto ? 'Ganti Foto' : 'Upload Foto'}
                </button>
                {form.foto && (
                  <>
                    <button type="button" onClick={() => setCropSrc(form.foto)} className={`${btnSecondary} py-1 px-2.5 text-xs`}>
                      <Crop className="w-3.5 h-3.5" /> Atur 4x6
                    </button>
                    <button type="button" onClick={() => setForm({ ...form, foto: '' })} className="text-xs text-red-600 font-semibold px-2 cursor-pointer">Hapus</button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>NIK *</label><input value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} placeholder="16 digit NIK" className={inputCls} required /></div>
            <div><label className={labelCls}>Nomor KK *</label><input value={form.noKk} onChange={(e) => setForm({ ...form, noKk: e.target.value })} placeholder="16 digit Nomor KK" className={inputCls} required /></div>
            <div><label className={labelCls}>Nama Lengkap *</label><input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className={inputCls} required /></div>
            <div>
              <label className={labelCls}>Jenis Kelamin</label>
              <select value={form.jk} onChange={(e) => setForm({ ...form, jk: e.target.value })} className={inputCls}>
                <option>Laki-laki</option><option>Perempuan</option>
              </select>
            </div>
            <div><label className={labelCls}>Tempat Lahir</label><input value={form.tempatLahir} onChange={(e) => setForm({ ...form, tempatLahir: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Tanggal Lahir</label><input type="date" value={form.tglLahir} onChange={(e) => setForm({ ...form, tglLahir: e.target.value })} className={inputCls} /></div>
            <div>
              <label className={labelCls}>Agama</label>
              <select value={form.agama} onChange={(e) => setForm({ ...form, agama: e.target.value })} className={inputCls}>
                <option>Islam</option><option>Kristen</option><option>Katolik</option><option>Hindu</option><option>Buddha</option><option>Konghucu</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Status Perkawinan</label>
              <select value={form.statusKawin} onChange={(e) => setForm({ ...form, statusKawin: e.target.value })} className={inputCls}>
                <option>Belum Kawin</option><option>Kawin</option><option>Cerai Hidup</option><option>Cerai Mati</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Pendidikan Terakhir</label>
              <select value={form.pendidikan} onChange={(e) => setForm({ ...form, pendidikan: e.target.value })} className={inputCls}>
                <option>SD</option><option>SMP</option><option>SMA</option><option>D3</option><option>S1</option><option>S2</option><option>S3</option><option>Belum Sekolah</option>
              </select>
            </div>
            <div><label className={labelCls}>Pekerjaan</label><input value={form.pekerjaan} onChange={(e) => setForm({ ...form, pekerjaan: e.target.value })} className={inputCls} /></div>
            <div>
              <label className={labelCls}>Golongan Darah</label>
              <select value={form.golDarah} onChange={(e) => setForm({ ...form, golDarah: e.target.value })} className={inputCls}>
                <option>A</option><option>B</option><option>AB</option><option>O</option><option>Tidak Tahu</option>
              </select>
            </div>
            <div><label className={labelCls}>Nomor HP / WhatsApp</label><input value={form.telepon} onChange={(e) => setForm({ ...form, telepon: e.target.value })} placeholder="08xx-xxxx-xxxx" className={inputCls} /></div>
            <div><label className={labelCls}>Nomor Rumah</label><input value={form.noRumah} onChange={(e) => setForm({ ...form, noRumah: e.target.value })} placeholder="Contoh: A-01" className={inputCls} /></div>
            <div>
              <label className={labelCls}>Hubungan Dalam Keluarga</label>
              <select value={form.hubungan} onChange={(e) => setForm({ ...form, hubungan: e.target.value })} className={inputCls}>
                <option>Kepala Keluarga</option><option>Istri</option><option>Anak</option><option>Orang Tua</option><option>Famili Lain</option><option>Anggota Keluarga</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Status Kependudukan</label>
              <select value={form.statusTinggal} onChange={(e) => setForm({ ...form, statusTinggal: e.target.value })} className={inputCls}>
                <option>Tetap</option><option>Kontrak</option><option>Sementara</option>
              </select>
            </div>
          </div>
          <div><label className={labelCls}>Alamat Lengkap</label><textarea rows={2} value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} className={inputCls} /></div>
        </form>
      </GlobalModal>

      {/* Modal Detail Warga */}
      <GlobalModal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title="Detail Biodata Warga"
        maxWidth="max-w-xl"
        footer={
          detailItem && (
            <>
              <button type="button" onClick={() => setDetailItem(null)} className={btnSecondary}>Tutup</button>
              <button
                type="button"
                onClick={() => {
                  const target = detailItem;
                  setDetailItem(null);
                  setPrintPreview({ mode: 'single', data: target });
                }}
                className={btnPrimary}
              >
                <Printer className="w-4 h-4" /> Preview Cetak PDF (A4)
              </button>
            </>
          )
        }
      >
        {detailItem && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <button
                type="button"
                onClick={() =>
                  setZoomPhoto({
                    src: detailItem.foto,
                    initials: detailItem.nama.slice(0, 2).toUpperCase(),
                    title: `Foto Warga — ${detailItem.nama}`,
                    subtitle: `NIK: ${detailItem.nik}`,
                  })
                }
                title="Klik foto untuk memperbesar (Zoom)"
                className="group relative w-16 h-16 rounded-full bg-blue-600 text-white font-extrabold text-xl flex items-center justify-center overflow-hidden shrink-0 ring-2 ring-transparent hover:ring-blue-400 transition cursor-zoom-in"
              >
                {detailItem.foto ? <img src={detailItem.foto} alt={detailItem.nama} className="w-full h-full object-cover" /> : detailItem.nama.slice(0, 2).toUpperCase()}
                <span className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition">
                  <ZoomIn className="w-5 h-5" />
                </span>
              </button>
              <div>
                <h4 className="text-base font-extrabold">{detailItem.nama}</h4>
                <p className="text-xs font-mono text-slate-500">NIK: {detailItem.nik}</p>
                <p className="text-xs font-mono text-slate-500">No. KK: {detailItem.noKk}</p>
                <p className="text-[10px] text-blue-600 mt-0.5">Klik foto untuk zoom</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-slate-500 block">Jenis Kelamin</span><strong>{detailItem.jk}</strong></div>
              <div><span className="text-slate-500 block">Tempat, Tanggal Lahir</span><strong>{detailItem.tempatLahir || '-'}, {formatDate(detailItem.tglLahir)}</strong></div>
              <div><span className="text-slate-500 block">Agama</span><strong>{detailItem.agama || '-'}</strong></div>
              <div><span className="text-slate-500 block">Status Perkawinan</span><strong>{detailItem.statusKawin || '-'}</strong></div>
              <div><span className="text-slate-500 block">Pendidikan Terakhir</span><strong>{detailItem.pendidikan || '-'}</strong></div>
              <div><span className="text-slate-500 block">Pekerjaan</span><strong>{detailItem.pekerjaan || '-'}</strong></div>
              <div><span className="text-slate-500 block">Golongan Darah</span><strong>{detailItem.golDarah || '-'}</strong></div>
              <div><span className="text-slate-500 block">Nomor HP / WhatsApp</span><strong>{detailItem.telepon || '-'}</strong></div>
              <div><span className="text-slate-500 block">Nomor Rumah</span><strong>{detailItem.noRumah || '-'}</strong></div>
              <div><span className="text-slate-500 block">Status Kependudukan</span><strong>{detailItem.statusTinggal || '-'}</strong></div>
              <div className="col-span-2"><span className="text-slate-500 block">Alamat Lengkap</span><strong>{detailItem.alamat || '-'}</strong></div>
            </div>
          </div>
        )}
      </GlobalModal>

      {/* Modal Zoom Foto Warga */}
      <PhotoZoomModal
        photo={zoomPhoto}
        title={zoomPhoto?.title}
        subtitle={zoomPhoto?.subtitle}
        onClose={() => setZoomPhoto(null)}
      />

      {/* Modal Atur Posisi Pas Foto 4x6 Warga */}
      <PhotoCrop4x6Modal
        src={cropSrc}
        title="Atur Posisi Pas Foto Warga (Format 4x6)"
        onCancel={() => setCropSrc(null)}
        onConfirm={(cropped) => {
          setForm((prev) => ({ ...prev, foto: cropped }));
          setCropSrc(null);
          notify('Pas foto warga 4x6 siap disimpan.', 'info');
        }}
      />

      {/* Modal Preview Cetak PDF Format A4 (Data Warga) */}
      <GlobalModal
        open={Boolean(printPreview)}
        onClose={() => setPrintPreview(null)}
        title={printPreview?.mode === 'single' ? 'Preview Cetak Biodata Warga (.PDF A4)' : 'Preview Cetak Rekap Data Warga (.PDF A4)'}
        subtitle="Format Kertas A4 lengkap dengan Kop Surat & Logo resmi RT"
        maxWidth="max-w-4xl"
        footer={
          <A4PrintFooterButtons
            onClose={() => setPrintPreview(null)}
            docTitle={printPreview?.mode === 'single' ? `Biodata-${printPreview.data.nama}` : 'Rekap-Data-Warga-A4'}
            printRef={printAreaRef}
          />
        }
      >
        {printPreview && (
          <div className="bg-slate-100 dark:bg-slate-950 p-3 sm:p-5 rounded-xl overflow-auto">
            <div
              ref={printAreaRef}
              className="mx-auto bg-white text-slate-900 shadow-md border border-slate-200 p-6 sm:p-8 max-w-[794px] min-h-[540px]"
            >
              <A4KopSurat settings={settings} />

              {printPreview.mode === 'list' ? (
                <>
                  <div className="doc-title text-center my-4">
                    <h3 className="text-sm font-extrabold uppercase underline">LAPORAN REKAPITULASI DATA WARGA</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {settings.rtName} • {settings.kelurahan} • Dicetak pada {formatDate(new Date().toISOString().slice(0, 10))} ({printPreview.data.length} Warga)
                    </p>
                  </div>
                  <table className="w-full border-collapse text-[10px]">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-400 px-2 py-1.5">No</th>
                        <th className="border border-slate-400 px-2 py-1.5">NIK / No. KK</th>
                        <th className="border border-slate-400 px-2 py-1.5">Nama Lengkap</th>
                        <th className="border border-slate-400 px-2 py-1.5">JK & TTL</th>
                        <th className="border border-slate-400 px-2 py-1.5">Pekerjaan / Pend.</th>
                        <th className="border border-slate-400 px-2 py-1.5">Alamat & Rumah</th>
                        <th className="border border-slate-400 px-2 py-1.5">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {printPreview.data.map((w, idx) => (
                        <tr key={w.id}>
                          <td className="border border-slate-400 px-2 py-1.5 text-center">{idx + 1}</td>
                          <td className="border border-slate-400 px-2 py-1.5 font-mono">
                            <div>{w.nik}</div>
                            <div className="text-[9px] text-slate-500">KK: {w.noKk}</div>
                          </td>
                          <td className="border border-slate-400 px-2 py-1.5 font-bold">{w.nama}</td>
                          <td className="border border-slate-400 px-2 py-1.5">
                            <div>{w.jk}</div>
                            <div className="text-[9px]">{w.tempatLahir}, {formatDate(w.tglLahir)}</div>
                          </td>
                          <td className="border border-slate-400 px-2 py-1.5">{w.pekerjaan} ({w.pendidikan})</td>
                          <td className="border border-slate-400 px-2 py-1.5">{w.alamat} No. {w.noRumah}</td>
                          <td className="border border-slate-400 px-2 py-1.5">{w.statusTinggal}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : (
                <>
                  <div className="doc-title text-center my-4">
                    <h3 className="text-sm font-extrabold uppercase underline">LEMBAR BIODATA KEPENDUDUKAN WARGA</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{settings.rtName} • {settings.kelurahan}</p>
                  </div>
                  <div className="flex items-start gap-5 mb-4">
                    <div className="w-24 h-28 border border-slate-400 rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center shrink-0">
                      {printPreview.data.foto ? (
                        <img src={printPreview.data.foto} alt={printPreview.data.nama} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xl font-bold text-slate-400">{printPreview.data.nama.slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <table className="w-full border-collapse text-xs">
                      <tbody>
                        {[
                          ['NIK', printPreview.data.nik],
                          ['Nomor KK', printPreview.data.noKk],
                          ['Nama Lengkap', printPreview.data.nama],
                          ['Jenis Kelamin', printPreview.data.jk],
                          ['Tempat, Tanggal Lahir', `${printPreview.data.tempatLahir || '-'}, ${formatDate(printPreview.data.tglLahir)}`],
                          ['Agama / Status Kawin', `${printPreview.data.agama || '-'} / ${printPreview.data.statusKawin || '-'}`],
                          ['Pendidikan / Pekerjaan', `${printPreview.data.pendidikan || '-'} / ${printPreview.data.pekerjaan || '-'}`],
                          ['Golongan Darah', printPreview.data.golDarah || '-'],
                          ['Nomor HP / WhatsApp', printPreview.data.telepon || '-'],
                          ['Alamat & No. Rumah', `${printPreview.data.alamat || '-'} (No. ${printPreview.data.noRumah || '-'})`],
                          ['Status Kependudukan', printPreview.data.statusTinggal || '-'],
                        ].map(([k, v], i) => (
                          <tr key={i}>
                            <td className="border border-slate-300 px-2.5 py-1.5 bg-slate-50 font-semibold w-44">{k}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5">{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              <div className="ttd-wrap mt-8 flex justify-end">
                <div className="ttd-box w-52 text-center text-xs">
                  <p>{settings.kota}, {formatDate(new Date().toISOString().slice(0, 10))}</p>
                  <p className="font-semibold">Ketua {settings.rtName}</p>
                  <div className="ttd-space h-14" />
                  <p className="font-bold underline">{settings.namaKetuaRt}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </GlobalModal>
    </div>
  );
}

// --- MODUL 03: DATA KARTU KELUARGA (KK) ---
function CmsDataKeluarga() {
  const {
    keluarga,
    warga,
    saveKeluargaRecord,
    deleteKeluargaRecord,
    toggleWargaKkLock,
    canManageKk,
    settings,
    notify,
    askConfirm,
  } = useSimart();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailKk, setDetailKk] = useState(null);
  const [editId, setEditId] = useState(null);
  const [zoomScan, setZoomScan] = useState(null);
  const [cropSrc, setCropSrc] = useState(null);
  const [printPreview, setPrintPreview] = useState(null); // { mode: 'list' | 'single', data }
  const printAreaRef = useRef(null);
  const scanInputRef = useRef(null);
  const fotoKepalaInputRef = useRef(null);

  const emptyForm = {
    noKk: '',
    kepalaKeluarga: '',
    nikKepala: '',
    fotoKepala: '',
    alamat: '',
    rtRw: 'RT 004 / RW 002',
    statusRumah: 'Milik Sendiri',
    jumlahAnggota: 1,
    tanggalTerdaftar: new Date().toISOString().slice(0, 10),
    scanKk: '',
    wargaLocked: false,
    members: [],
  };
  const [form, setForm] = useState(emptyForm);
  const [newMember, setNewMember] = useState({ nama: '', nik: '', hubungan: 'Anak', jk: 'Laki-laki', pekerjaan: '' });

  // Ambil foto Kepala Keluarga (prioritas dari KK, fallback ke Data Warga jika NIK cocok)
  const getFotoKepala = (kk) => {
    if (kk.fotoKepala) return kk.fotoKepala;
    const match = warga.find((w) => w.nik === kk.nikKepala);
    return match?.foto || '';
  };

  // Menggabungkan anggota dari Data Warga (matching No. KK) + anggota tambahan jika ada
  const getAnggotaForKk = (kk) => {
    const fromWarga = warga
      .filter((w) => w.noKk === kk.noKk)
      .map((w) => ({
        id: w.id,
        nama: w.nama,
        nik: w.nik,
        hubungan: w.hubungan || 'Anggota Keluarga',
        jk: w.jk,
        tempatLahir: w.tempatLahir || '',
        tglLahir: w.tglLahir || '',
        agama: w.agama || 'Islam',
        pendidikan: w.pendidikan || 'SMA',
        pekerjaan: w.pekerjaan || '-',
        golDarah: w.golDarah || 'O',
        aktif: w.aktif,
        statusTinggal: w.statusTinggal,
      }));
    const custom = Array.isArray(kk.anggotaTambahan) ? kk.anggotaTambahan : [];
    const seenNik = new Set(fromWarga.map((x) => x.nik));
    return [...fromWarga, ...custom.filter((c) => !c.nik || !seenNik.has(c.nik))];
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return keluarga.filter((kk) => {
      const anggotaNames = getAnggotaForKk(kk).map((a) => a.nama.toLowerCase()).join(' ');
      return (
        kk.noKk.includes(q) ||
        kk.kepalaKeluarga.toLowerCase().includes(q) ||
        (kk.nikKepala || '').includes(q) ||
        kk.alamat.toLowerCase().includes(q) ||
        anggotaNames.includes(q)
      );
    });
  }, [keluarga, warga, search]);

  const openAdd = () => {
    if (!canManageKk) {
      notify('Akses ditolak! Anda tidak memiliki izin menambah Data KK.', 'error');
      return;
    }
    setEditId(null);
    setForm(emptyForm);
    setNewMember({ nama: '', nik: '', hubungan: 'Anak', jk: 'Laki-laki', pekerjaan: '' });
    setModalOpen(true);
  };

  const openEdit = (kk) => {
    if (!canManageKk) {
      notify('Akses ditolak! Anda tidak memiliki izin mengubah Data KK.', 'error');
      return;
    }
    const existingMembers = getAnggotaForKk(kk);
    setEditId(kk.id);
    setForm({ ...emptyForm, ...kk, members: existingMembers });
    setNewMember({ nama: '', nik: '', hubungan: 'Anak', jk: 'Laki-laki', pekerjaan: '' });
    setModalOpen(true);
  };

  const handleAddMemberRow = () => {
    if (!newMember.nama.trim()) {
      notify('Nama anggota keluarga wajib diisi.', 'error');
      return;
    }
    const updated = [...(form.members || []), { ...newMember, id: `ANG-${Date.now().toString().slice(-4)}`, aktif: true }];
    setForm((prev) => ({
      ...prev,
      members: updated,
      jumlahAnggota: updated.length,
    }));
    setNewMember({ nama: '', nik: '', hubungan: 'Anak', jk: 'Laki-laki', pekerjaan: '' });
  };

  const handleRemoveMemberRow = (idx) => {
    setForm((prev) => {
      const nextMembers = (prev.members || []).filter((_, i) => i !== idx);
      return {
        ...prev,
        members: nextMembers,
        jumlahAnggota: Math.max(1, nextMembers.length),
      };
    });
  };

  const handleFotoKepalaUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Harap pilih file gambar (JPG, PNG, WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleScanUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Harap pilih file gambar foto/scan KK (JPG, PNG).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, scanKk: String(reader.result) }));
      notify('Foto / Scan Kartu Keluarga berhasil dimuat.', 'info');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!canManageKk) {
      notify('Akses ditolak! Anda tidak memiliki izin menyimpan Data KK.', 'error');
      return;
    }
    if (!form.noKk.trim() || !form.kepalaKeluarga.trim() || !form.nikKepala.trim()) {
      notify('Nomor KK, Nama Kepala Keluarga, dan NIK Kepala Keluarga wajib diisi.', 'error');
      return;
    }
    const ok = saveKeluargaRecord(form, editId, form.members || []);
    if (ok) setModalOpen(false);
  };

  const handleDelete = (kk) => {
    if (!canManageKk) {
      notify('Akses ditolak! Anda tidak memiliki izin menghapus Data KK.', 'error');
      return;
    }
    askConfirm({
      title: 'Hapus Kartu Keluarga (KK)',
      message: `Yakin ingin menghapus data KK No. ${kk.noKk} a.n. ${kk.kepalaKeluarga}?`,
      onConfirm: () => {
        deleteKeluargaRecord(kk);
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xs min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari No. KK, Kepala, Anggota..."
            className={`${inputCls} pl-9 py-2 text-xs`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canManageKk ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Hak Kelola Aktif
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" /> Akses Dibatasi Super Admin
            </span>
          )}
          <button
            onClick={() => setPrintPreview({ mode: 'list', data: filtered })}
            className={`${btnSecondary} py-2 px-3 text-xs`}
          >
            <Printer className="w-3.5 h-3.5" /> Preview Cetak PDF (A4)
          </button>
          <button onClick={() => { exportToCsv('data-kartu-keluarga.csv', keluarga); notify('Data KK diekspor ke CSV.', 'success'); }} className={`${btnSecondary} py-2 px-3 text-xs`}>
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          {canManageKk && (
            <button onClick={openAdd} className={`${btnPrimary} py-2 px-3.5 text-xs`}>
              <Plus className="w-3.5 h-3.5" /> Tambah KK
            </button>
          )}
        </div>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
                <th className="px-4 py-3">Nomor KK & Terdaftar</th>
                <th className="px-4 py-3">Kepala Keluarga & NIK</th>
                <th className="px-4 py-3">Alamat & RT/RW</th>
                <th className="px-4 py-3 text-center">Jumlah Anggota</th>
                <th className="px-4 py-3">Scan KK & Kunci Warga</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={6}><EmptyState title="Data Kartu Keluarga tidak ditemukan" /></td></tr>
              ) : (
                filtered.map((kk) => {
                  const anggotaList = getAnggotaForKk(kk);
                  const fotoKepala = getFotoKepala(kk);
                  return (
                    <tr key={kk.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-slate-900 dark:text-white">{kk.noKk}</div>
                        <div className="text-[11px] text-slate-500">Terdaftar: {formatDate(kk.tanggalTerdaftar)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setZoomScan({
                                src: fotoKepala,
                                initials: kk.kepalaKeluarga.slice(0, 2).toUpperCase(),
                                title: `Foto Kepala Keluarga — ${kk.kepalaKeluarga}`,
                                subtitle: `NIK: ${kk.nikKepala || '-'} • No. KK: ${kk.noKk}`,
                              })
                            }
                            title="Klik untuk zoom foto Kepala Keluarga"
                            className="group relative w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center overflow-hidden shrink-0 ring-2 ring-transparent hover:ring-blue-500 transition cursor-zoom-in"
                          >
                            {fotoKepala ? (
                              <img src={fotoKepala} alt={kk.kepalaKeluarga} className="w-full h-full object-cover" />
                            ) : (
                              kk.kepalaKeluarga.slice(0, 2).toUpperCase()
                            )}
                            <span className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition">
                              <ZoomIn className="w-3.5 h-3.5" />
                            </span>
                          </button>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">{kk.kepalaKeluarga}</div>
                            <div className="text-[11px] font-mono text-slate-500">NIK: {kk.nikKepala || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{kk.alamat}</div>
                        <div className="text-[11px] text-slate-500">{kk.rtRw || 'RT 004 / RW 002'} • {kk.statusRumah}</div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-bold text-xs">
                          {anggotaList.filter((a) => a.aktif !== false).length || kk.jumlahAnggota} Orang
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          {kk.scanKk ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setZoomScan({
                                    src: kk.scanKk,
                                    title: `Scan KK — ${kk.kepalaKeluarga}`,
                                    subtitle: `No. KK: ${kk.noKk}`,
                                    pdfTitle: `Scan-KK-${kk.noKk}-${kk.kepalaKeluarga}`,
                                    pdfHeaderTitle: 'SALINAN ARSIP SCAN KARTU KELUARGA (KK)',
                                    pdfMeta: {
                                      noKk: kk.noKk,
                                      kepalaKeluarga: kk.kepalaKeluarga,
                                      alamat: `${kk.alamat} (${kk.rtRw || 'RT 004 / RW 002'})`,
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1 text-emerald-600 hover:underline font-semibold cursor-zoom-in"
                                title="Preview & Cetak PDF Scan KK"
                              >
                                <ZoomIn className="w-3.5 h-3.5" /> Lihat Scan
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setZoomScan({
                                    src: kk.scanKk,
                                    title: `Scan KK — ${kk.kepalaKeluarga}`,
                                    subtitle: `No. KK: ${kk.noKk}`,
                                    pdfTitle: `Scan-KK-${kk.noKk}-${kk.kepalaKeluarga}`,
                                    pdfHeaderTitle: 'SALINAN ARSIP SCAN KARTU KELUARGA (KK)',
                                    pdfMeta: {
                                      noKk: kk.noKk,
                                      kepalaKeluarga: kk.kepalaKeluarga,
                                      alamat: `${kk.alamat} (${kk.rtRw || 'RT 004 / RW 002'})`,
                                    },
                                  })
                                }
                                className="p-1 rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-600 hover:bg-blue-100 cursor-pointer"
                                title="Cetak / Download PDF Scan KK"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400">Belum ada scan</span>
                          )}
                          <div>
                            {kk.wargaLocked ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                                <Lock className="w-2.5 h-2.5" /> Terkunci Warga (1x)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-md">
                                Bisa Diisi Warga (1x)
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button onClick={() => setDetailKk(kk)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer" title="Detail & Daftar Anggota"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => setPrintPreview({ mode: 'single', data: kk })} className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-emerald-600 cursor-pointer" title="Preview Cetak PDF (A4)"><Printer className="w-4 h-4" /></button>
                          {canManageKk && (
                            <>
                              <button
                                onClick={() => toggleWargaKkLock(kk.noKk, !kk.wargaLocked)}
                                className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/30 text-amber-600 cursor-pointer"
                                title={kk.wargaLocked ? 'Buka Kunci Pengisian Mandiri Warga' : 'Kunci Data dari Edit Warga'}
                              >
                                <Lock className="w-4 h-4" />
                              </button>
                              <button onClick={() => openEdit(kk)} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 cursor-pointer" title="Edit KK"><Edit3 className="w-4 h-4" /></button>
                              <button onClick={() => handleDelete(kk)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 cursor-pointer" title="Hapus KK"><Trash2 className="w-4 h-4" /></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit KK + Kelola Daftar Anggota Keluarga */}
      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Data Kartu Keluarga (KK)' : 'Tambah Data Kartu Keluarga (KK)'}
        subtitle="Kelola informasi rumah tangga, daftar anggota keluarga (tersinkron ke Data Warga), dan scan KK"
        maxWidth="max-w-2xl"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-kk" className={btnPrimary}><Check className="w-4 h-4" /> Simpan Data KK</button>
          </>
        }
      >
        <form id="form-kk" onSubmit={handleSave} className="space-y-4">
          {/* Upload Foto Kepala Keluarga */}
          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="w-16 h-24 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 flex items-center justify-center overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
              {form.fotoKepala ? (
                <img src={form.fotoKepala} alt="Foto Kepala Keluarga 4x6" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-6 h-6" />
              )}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold">Pas Foto Kepala Keluarga — Format 4x6</p>
              <p className="text-[11px] text-slate-500">Atur posisi wajah tepat di tengah bingkai 4x6 sebelum menyimpan</p>
              <input ref={fotoKepalaInputRef} type="file" accept="image/*" onChange={handleFotoKepalaUpload} className="hidden" />
              <div className="flex flex-wrap gap-2 pt-0.5">
                <button type="button" onClick={() => fotoKepalaInputRef.current?.click()} className={`${btnSecondary} py-1 px-3 text-xs`}>
                  <Upload className="w-3.5 h-3.5" /> {form.fotoKepala ? 'Ganti Foto' : 'Upload Foto'}
                </button>
                {form.fotoKepala && (
                  <>
                    <button type="button" onClick={() => setCropSrc(form.fotoKepala)} className={`${btnSecondary} py-1 px-2.5 text-xs`}>
                      <Crop className="w-3.5 h-3.5" /> Atur 4x6
                    </button>
                    <button type="button" onClick={() => setForm({ ...form, fotoKepala: '' })} className="text-xs text-red-600 font-semibold px-2 cursor-pointer">
                      Hapus
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Nomor KK *</label><input value={form.noKk} onChange={(e) => setForm({ ...form, noKk: e.target.value })} placeholder="16 digit Nomor KK" className={inputCls} required /></div>
            <div><label className={labelCls}>Tanggal Terdaftar</label><input type="date" value={form.tanggalTerdaftar} onChange={(e) => setForm({ ...form, tanggalTerdaftar: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Nama Kepala Keluarga *</label><input value={form.kepalaKeluarga} onChange={(e) => setForm({ ...form, kepalaKeluarga: e.target.value })} className={inputCls} required /></div>
            <div><label className={labelCls}>NIK Kepala Keluarga *</label><input value={form.nikKepala} onChange={(e) => setForm({ ...form, nikKepala: e.target.value })} placeholder="16 digit NIK" className={inputCls} required /></div>
            <div><label className={labelCls}>RT / RW</label><input value={form.rtRw} onChange={(e) => setForm({ ...form, rtRw: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Jumlah Anggota Keluarga</label><input type="number" min={1} value={form.jumlahAnggota} onChange={(e) => setForm({ ...form, jumlahAnggota: Number(e.target.value) || 1 })} className={inputCls} /></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2"><label className={labelCls}>Alamat Rumah *</label><input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} className={inputCls} required /></div>
            <div>
              <label className={labelCls}>Status Rumah</label>
              <select value={form.statusRumah} onChange={(e) => setForm({ ...form, statusRumah: e.target.value })} className={inputCls}>
                <option>Milik Sendiri</option><option>Kontrak</option><option>Dinas</option>
              </select>
            </div>
          </div>

          {/* Kelola Daftar Anggota Keluarga (Tersinkron ke Data Warga) */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Daftar Anggota Keluarga (Tersinkron ke Data Warga)</p>
              <span className="text-[11px] font-semibold text-blue-600">{(form.members || []).length} Anggota</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input value={newMember.nama} onChange={(e) => setNewMember({ ...newMember, nama: e.target.value })} placeholder="Nama lengkap" className={`${inputCls} py-1.5 text-xs`} />
              <input value={newMember.nik} onChange={(e) => setNewMember({ ...newMember, nik: e.target.value })} placeholder="16 digit NIK" className={`${inputCls} py-1.5 text-xs`} />
              <select value={newMember.hubungan} onChange={(e) => setNewMember({ ...newMember, hubungan: e.target.value })} className={`${inputCls} py-1.5 text-xs`}>
                <option>Kepala Keluarga</option><option>Istri</option><option>Anak</option><option>Orang Tua</option><option>Famili Lain</option>
              </select>
              <select value={newMember.jk} onChange={(e) => setNewMember({ ...newMember, jk: e.target.value })} className={`${inputCls} py-1.5 text-xs`}>
                <option>Laki-laki</option><option>Perempuan</option>
              </select>
              <button type="button" onClick={handleAddMemberRow} className={`${btnPrimary} py-1.5 px-3 text-xs`}>
                <Plus className="w-3.5 h-3.5" /> Tambah
              </button>
            </div>
            {(form.members || []).length > 0 && (
              <div className="space-y-1.5">
                {form.members.map((m, idx) => (
                  <div key={m.id || idx} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
                    <span>
                      <strong>{m.nama}</strong> ({m.hubungan} • {m.jk || 'Laki-laki'}) {m.nik ? `• NIK: ${m.nik}` : ''}
                    </span>
                    <button type="button" onClick={() => handleRemoveMemberRow(idx)} className="text-red-600 hover:underline text-[11px] font-semibold cursor-pointer">Hapus</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upload Foto/Scan KK */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold">Upload Foto / Scan Kartu Keluarga (KK)</p>
              <input ref={scanInputRef} type="file" accept="image/*" onChange={handleScanUpload} className="hidden" />
              <div className="flex gap-2">
                <button type="button" onClick={() => scanInputRef.current?.click()} className={`${btnSecondary} py-1 px-3 text-xs`}>
                  <Upload className="w-3.5 h-3.5" /> Pilih Foto/Scan KK
                </button>
                {form.scanKk && (
                  <button type="button" onClick={() => setForm({ ...form, scanKk: '' })} className="text-xs text-red-600 font-semibold px-2 cursor-pointer">Hapus</button>
                )}
              </div>
            </div>
            {form.scanKk ? (
              <img src={form.scanKk} alt="Preview Scan KK" className="w-full max-h-44 object-contain rounded-lg border border-slate-200 bg-white" />
            ) : (
              <p className="text-[11px] text-slate-500">Belum ada file foto/scan KK diunggah (format JPG/PNG).</p>
            )}
          </div>
        </form>
      </GlobalModal>

      {/* Modal Detail KK & Daftar Anggota Keluarga */}
      <GlobalModal
        open={Boolean(detailKk)}
        onClose={() => setDetailKk(null)}
        title={`Kartu Keluarga — ${detailKk?.kepalaKeluarga}`}
        subtitle={`No. KK: ${detailKk?.noKk || ''}`}
        maxWidth="max-w-2xl"
        footer={
          detailKk && (
            <>
              <button type="button" onClick={() => setDetailKk(null)} className={btnSecondary}>Tutup</button>
              <button
                type="button"
                onClick={() => {
                  const target = detailKk;
                  setDetailKk(null);
                  setPrintPreview({ mode: 'single', data: target });
                }}
                className={btnPrimary}
              >
                <Printer className="w-4 h-4" /> Preview Cetak PDF (A4)
              </button>
            </>
          )
        }
      >
        {detailKk && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <button
                type="button"
                onClick={() =>
                  setZoomScan({
                    src: getFotoKepala(detailKk),
                    initials: detailKk.kepalaKeluarga.slice(0, 2).toUpperCase(),
                    title: `Foto Kepala Keluarga — ${detailKk.kepalaKeluarga}`,
                    subtitle: `NIK: ${detailKk.nikKepala || '-'} • No. KK: ${detailKk.noKk}`,
                  })
                }
                title="Klik foto untuk memperbesar (Zoom)"
                className="group relative w-16 h-16 rounded-full bg-indigo-600 text-white font-extrabold text-xl flex items-center justify-center overflow-hidden shrink-0 ring-2 ring-transparent hover:ring-blue-400 transition cursor-zoom-in"
              >
                {getFotoKepala(detailKk) ? (
                  <img src={getFotoKepala(detailKk)} alt={detailKk.kepalaKeluarga} className="w-full h-full object-cover" />
                ) : (
                  detailKk.kepalaKeluarga.slice(0, 2).toUpperCase()
                )}
                <span className="absolute inset-0 bg-slate-900/45 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition">
                  <ZoomIn className="w-5 h-5" />
                </span>
              </button>
              <div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">{detailKk.kepalaKeluarga}</h4>
                <p className="text-xs font-mono text-slate-500">No. KK: {detailKk.noKk}</p>
                <p className="text-xs font-mono text-slate-500">NIK Kepala: {detailKk.nikKepala || '-'}</p>
                <p className="text-[10px] text-blue-600 mt-0.5">Klik foto Kepala Keluarga untuk zoom</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div><span className="text-slate-500 block">Nomor KK</span><strong className="font-mono">{detailKk.noKk}</strong></div>
              <div><span className="text-slate-500 block">Kepala Keluarga</span><strong>{detailKk.kepalaKeluarga}</strong></div>
              <div><span className="text-slate-500 block">NIK Kepala</span><strong className="font-mono">{detailKk.nikKepala || '-'}</strong></div>
              <div><span className="text-slate-500 block">RT / RW</span><strong>{detailKk.rtRw || 'RT 004 / RW 002'}</strong></div>
              <div><span className="text-slate-500 block">Tanggal Terdaftar</span><strong>{formatDate(detailKk.tanggalTerdaftar)}</strong></div>
              <div><span className="text-slate-500 block">Jumlah Anggota</span><strong>{getAnggotaForKk(detailKk).length || detailKk.jumlahAnggota} Orang</strong></div>
              <div className="col-span-2 sm:col-span-3"><span className="text-slate-500 block">Alamat Rumah</span><strong>{detailKk.alamat} ({detailKk.statusRumah})</strong></div>
            </div>

            {detailKk.scanKk && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-slate-700 dark:text-slate-200">Foto / Scan Kartu Keluarga (Klik untuk Zoom & Cetak PDF)</p>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomScan({
                        src: detailKk.scanKk,
                        title: `Scan KK — ${detailKk.kepalaKeluarga}`,
                        subtitle: `No. KK: ${detailKk.noKk}`,
                        pdfTitle: `Scan-KK-${detailKk.noKk}-${detailKk.kepalaKeluarga}`,
                        pdfHeaderTitle: 'SALINAN ARSIP SCAN KARTU KELUARGA (KK)',
                        pdfMeta: {
                          noKk: detailKk.noKk,
                          kepalaKeluarga: detailKk.kepalaKeluarga,
                          alamat: `${detailKk.alamat} (${detailKk.rtRw || 'RT 004 / RW 002'})`,
                        },
                      })
                    }
                    className={`${btnSecondary} py-1 px-2.5 text-[11px]`}
                  >
                    <Printer className="w-3.5 h-3.5" /> Preview & Cetak PDF Scan KK
                  </button>
                </div>
                <img
                  src={detailKk.scanKk}
                  alt="Scan KK"
                  onClick={() =>
                    setZoomScan({
                      src: detailKk.scanKk,
                      title: `Scan KK — ${detailKk.kepalaKeluarga}`,
                      subtitle: `No. KK: ${detailKk.noKk}`,
                      pdfTitle: `Scan-KK-${detailKk.noKk}-${detailKk.kepalaKeluarga}`,
                      pdfHeaderTitle: 'SALINAN ARSIP SCAN KARTU KELUARGA (KK)',
                      pdfMeta: {
                        noKk: detailKk.noKk,
                        kepalaKeluarga: detailKk.kepalaKeluarga,
                        alamat: `${detailKk.alamat} (${detailKk.rtRw || 'RT 004 / RW 002'})`,
                      },
                    })
                  }
                  className="w-full max-h-56 object-contain rounded-xl border border-slate-200 dark:border-slate-700 bg-white cursor-zoom-in"
                />
              </div>
            )}

            <div className="space-y-2">
              <p className="font-bold text-slate-700 dark:text-slate-200">Daftar Anggota Keluarga</p>
              {getAnggotaForKk(detailKk).length === 0 ? (
                <p className="text-slate-500 italic">Belum ada data anggota keluarga yang terdaftar.</p>
              ) : (
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                        <th className="px-3 py-2">Nama Lengkap</th>
                        <th className="px-3 py-2">NIK</th>
                        <th className="px-3 py-2">Hubungan</th>
                        <th className="px-3 py-2">Gender / Pekerjaan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {getAnggotaForKk(detailKk).map((m, i) => (
                        <tr key={m.id || i} className={m.aktif === false ? 'bg-slate-50/80 dark:bg-slate-800/40 text-slate-400' : ''}>
                          <td className="px-3 py-2 font-bold">
                            {m.nama}
                            {m.aktif === false && <span className="ml-1.5 text-[10px] font-semibold text-red-500">(Meninggal)</span>}
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-500">{m.nik || '-'}</td>
                          <td className="px-3 py-2">{m.hubungan || 'Anggota'}</td>
                          <td className="px-3 py-2">{m.jk || '-'} • {m.pekerjaan || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </GlobalModal>

      {/* Modal Zoom Scan KK */}
      <PhotoZoomModal
        photo={zoomScan}
        title={zoomScan?.title}
        subtitle={zoomScan?.subtitle}
        onClose={() => setZoomScan(null)}
      />

      {/* Modal Atur Posisi Pas Foto 4x6 Kepala Keluarga */}
      <PhotoCrop4x6Modal
        src={cropSrc}
        title="Atur Posisi Pas Foto Kepala Keluarga (Format 4x6)"
        onCancel={() => setCropSrc(null)}
        onConfirm={(cropped) => {
          setForm((prev) => ({ ...prev, fotoKepala: cropped }));
          setCropSrc(null);
          notify('Pas foto Kepala Keluarga 4x6 siap disimpan.', 'info');
        }}
      />

      {/* Modal Preview Cetak PDF Format A4 (Data Kartu Keluarga) */}
      <GlobalModal
        open={Boolean(printPreview)}
        onClose={() => setPrintPreview(null)}
        title={printPreview?.mode === 'single' ? 'Preview Cetak Kartu Keluarga (.PDF A4)' : 'Preview Cetak Rekap Kartu Keluarga (.PDF A4)'}
        subtitle="Format Kertas A4 lengkap dengan Kop Surat & Logo resmi RT"
        maxWidth="max-w-4xl"
        footer={
          <A4PrintFooterButtons
            onClose={() => setPrintPreview(null)}
            docTitle={printPreview?.mode === 'single' ? `KK-${printPreview.data.noKk}` : 'Rekap-Kartu-Keluarga-A4'}
            printRef={printAreaRef}
          />
        }
      >
        {printPreview && (
          <div className="bg-slate-100 dark:bg-slate-950 p-3 sm:p-5 rounded-xl overflow-auto">
            <div
              ref={printAreaRef}
              className="mx-auto bg-white text-slate-900 shadow-md border border-slate-200 p-6 sm:p-8 max-w-[794px] min-h-[540px]"
            >
              <A4KopSurat settings={settings} />

              {printPreview.mode === 'list' ? (
                <>
                  <div className="doc-title text-center my-4">
                    <h3 className="text-sm font-extrabold uppercase underline">REKAPITULASI DATA KARTU KELUARGA (KK)</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {settings.rtName} • {settings.kelurahan} • Dicetak pada {formatDate(new Date().toISOString().slice(0, 10))} ({printPreview.data.length} KK)
                    </p>
                  </div>
                  <table className="w-full border-collapse text-[10px]">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-400 px-2 py-1.5">No</th>
                        <th className="border border-slate-400 px-2 py-1.5">Nomor KK</th>
                        <th className="border border-slate-400 px-2 py-1.5">Kepala Keluarga & NIK</th>
                        <th className="border border-slate-400 px-2 py-1.5">Alamat & RT/RW</th>
                        <th className="border border-slate-400 px-2 py-1.5">Daftar Anggota Keluarga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {printPreview.data.map((kk, idx) => {
                        const list = getAnggotaForKk(kk);
                        return (
                          <tr key={kk.id}>
                            <td className="border border-slate-400 px-2 py-1.5 text-center">{idx + 1}</td>
                            <td className="border border-slate-400 px-2 py-1.5 font-mono font-bold">{kk.noKk}</td>
                            <td className="border border-slate-400 px-2 py-1.5">
                              <div className="font-bold">{kk.kepalaKeluarga}</div>
                              <div className="font-mono text-[9px]">NIK: {kk.nikKepala}</div>
                            </td>
                            <td className="border border-slate-400 px-2 py-1.5">{kk.alamat} ({kk.rtRw})</td>
                            <td className="border border-slate-400 px-2 py-1.5">
                              {list.map((m, i) => (
                                <div key={i}>{i + 1}. {m.nama} ({m.hubungan})</div>
                              ))}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </>
              ) : (
                <>
                  <div className="doc-title text-center my-4">
                    <h3 className="text-sm font-extrabold uppercase underline">SALINAN DATA KARTU KELUARGA (KK)</h3>
                    <p className="text-[11px] font-mono font-bold text-slate-700 mt-0.5">Nomor KK: {printPreview.data.noKk}</p>
                  </div>
                  <div className="meta-grid grid grid-cols-2 gap-2 text-xs mb-4 bg-slate-50 p-3 border border-slate-300 rounded">
                    <div><span className="text-slate-500">Kepala Keluarga:</span> <strong>{printPreview.data.kepalaKeluarga}</strong></div>
                    <div><span className="text-slate-500">NIK Kepala:</span> <strong className="font-mono">{printPreview.data.nikKepala}</strong></div>
                    <div><span className="text-slate-500">Alamat Rumah:</span> <strong>{printPreview.data.alamat}</strong></div>
                    <div><span className="text-slate-500">RT / RW:</span> <strong>{printPreview.data.rtRw}</strong></div>
                    <div><span className="text-slate-500">Status Rumah:</span> <strong>{printPreview.data.statusRumah}</strong></div>
                    <div><span className="text-slate-500">Tanggal Terdaftar:</span> <strong>{formatDate(printPreview.data.tanggalTerdaftar)}</strong></div>
                  </div>
                  <p className="text-xs font-bold mb-1.5">Daftar Anggota Keluarga:</p>
                  <table className="w-full border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-400 px-2 py-1.5 w-8 text-center">No</th>
                        <th className="border border-slate-400 px-2 py-1.5">Nama Lengkap</th>
                        <th className="border border-slate-400 px-2 py-1.5">NIK</th>
                        <th className="border border-slate-400 px-2 py-1.5">Hubungan Keluarga</th>
                        <th className="border border-slate-400 px-2 py-1.5">Jenis Kelamin</th>
                        <th className="border border-slate-400 px-2 py-1.5">Pekerjaan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getAnggotaForKk(printPreview.data).map((m, idx) => (
                        <tr key={m.id || idx}>
                          <td className="border border-slate-400 px-2 py-1.5 text-center">{idx + 1}</td>
                          <td className="border border-slate-400 px-2 py-1.5 font-bold">{m.nama}</td>
                          <td className="border border-slate-400 px-2 py-1.5 font-mono">{m.nik || '-'}</td>
                          <td className="border border-slate-400 px-2 py-1.5">{m.hubungan}</td>
                          <td className="border border-slate-400 px-2 py-1.5">{m.jk || '-'}</td>
                          <td className="border border-slate-400 px-2 py-1.5">{m.pekerjaan || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              <div className="ttd-wrap mt-8 flex justify-end">
                <div className="ttd-box w-52 text-center text-xs">
                  <p>{settings.kota}, {formatDate(new Date().toISOString().slice(0, 10))}</p>
                  <p className="font-semibold">Ketua {settings.rtName}</p>
                  <div className="ttd-space h-14" />
                  <p className="font-bold underline">{settings.namaKetuaRt}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </GlobalModal>
    </div>
  );
}

// --- MODUL 04: MUTASI WARGA ---
function CmsMutasiWarga() {
  const { mutasi, createMutasiRecord, notify, addLog } = useSimart();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ nama: '', jenis: 'Warga Masuk', alamatAsal: '', alamatTujuan: '', keterangan: '' });

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.nama.trim()) return notify('Nama warga wajib diisi.', 'error');
    createMutasiRecord({
      ...form,
      id: `MUT-${Date.now().toString().slice(-5)}`,
      tanggal: new Date().toISOString().slice(0, 10),
    });
    addLog('Mutasi Warga', form.jenis, `Mencatat mutasi a.n. ${form.nama}`);
    notify('Catatan mutasi warga berhasil disimpan.', 'success');
    setForm({ nama: '', jenis: 'Warga Masuk', alamatAsal: '', alamatTujuan: '', keterangan: '' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">Pencatatan perpindahan masuk, keluar, dan perubahan alamat domisili warga</p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              exportToCsv('mutasi-warga.csv', mutasi);
              notify('Data mutasi diekspor ke CSV.', 'success');
            }}
            className={`${btnSecondary} py-2 px-3 text-xs`}
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button onClick={() => setModalOpen(true)} className={`${btnPrimary} py-2 px-3.5 text-xs`}>
            <Plus className="w-3.5 h-3.5" /> Catat Mutasi
          </button>
        </div>
      </div>

      <div className={`${cardCls} overflow-x-auto`}>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Nama Warga</th>
              <th className="px-4 py-3">Jenis Mutasi</th>
              <th className="px-4 py-3">Alamat Asal → Tujuan</th>
              <th className="px-4 py-3">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {mutasi.length === 0 ? (
              <tr><td colSpan={5}><EmptyState title="Belum ada catatan mutasi warga" /></td></tr>
            ) : (
              mutasi.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3">{formatDate(m.tanggal)}</td>
                  <td className="px-4 py-3 font-bold">{m.nama}</td>
                  <td className="px-4 py-3"><StatusBadge status={m.jenis} /></td>
                  <td className="px-4 py-3">{m.alamatAsal} → <strong>{m.alamatTujuan}</strong></td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{m.keterangan}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Catat Mutasi Warga"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-mutasi" className={btnPrimary}><Check className="w-4 h-4" /> Simpan</button>
          </>
        }
      >
        <form id="form-mutasi" onSubmit={handleSave} className="space-y-3">
          <div>
            <label className={labelCls}>Nama Warga / Kepala Keluarga *</label>
            <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className={inputCls} required />
          </div>
          <div>
            <label className={labelCls}>Jenis Mutasi</label>
            <select value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })} className={inputCls}>
              <option>Warga Masuk</option>
              <option>Warga Keluar</option>
              <option>Perubahan Alamat</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Alamat Asal</label>
              <input value={form.alamatAsal} onChange={(e) => setForm({ ...form, alamatAsal: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Alamat Tujuan</label>
              <input value={form.alamatTujuan} onChange={(e) => setForm({ ...form, alamatTujuan: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Keterangan</label>
            <textarea rows={2} value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} className={inputCls} />
          </div>
        </form>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 05: SURAT MENYURAT ---
function CmsSuratMenyurat() {
  const { surat, createSuratRecord, updateSuratStatusRecord, warga, settings, notify, addLog } = useSimart();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [addOpen, setAddOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const printSuratRef = useRef(null);

  const [form, setForm] = useState({
    wargaId: '',
    pemohon: '',
    nik: '',
    jenis: JENIS_SURAT_OPTIONS[0].nama,
    keperluan: '',
  });

  const getSuratMeta = (jenisNama) =>
    JENIS_SURAT_OPTIONS.find((j) => j.nama === jenisNama) || JENIS_SURAT_OPTIONS[0];

  const getPemohonBiodata = (s) => warga.find((w) => w.nik === s.nik || w.nama === s.pemohon);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return surat.filter((s) => {
      const matchSearch =
        s.pemohon.toLowerCase().includes(q) ||
        (s.nik || '').includes(q) ||
        s.jenis.toLowerCase().includes(q) ||
        (s.nomorSurat || '').toLowerCase().includes(q);
      const matchStatus = filterStatus === 'Semua' || s.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [surat, search, filterStatus]);

  const handleSelectWarga = (wargaId) => {
    const found = warga.find((w) => w.id === wargaId);
    if (!found) {
      setForm((prev) => ({ ...prev, wargaId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      wargaId: found.id,
      pemohon: found.nama,
      nik: found.nik,
    }));
  };

  const handleCreateSurat = (e) => {
    e.preventDefault();
    if (!form.pemohon.trim() || !form.nik.trim() || !form.keperluan.trim()) {
      return notify('Nama pemohon, NIK, dan keperluan wajib diisi.', 'error');
    }
    const newItem = {
      id: `SRT-${Date.now().toString().slice(-5)}`,
      nomorSurat: '-',
      wargaId: form.wargaId || '',
      pemohon: form.pemohon,
      nik: form.nik,
      jenis: form.jenis,
      keperluan: form.keperluan,
      tanggalPengajuan: new Date().toISOString().slice(0, 10),
      status: 'Menunggu',
      catatan: '',
    };
    createSuratRecord(newItem);
    addLog('Surat Menyurat', 'Buat Permohonan', `${newItem.jenis} a.n. ${newItem.pemohon}`);
    notify('Permohonan surat pengantar berhasil dibuat.', 'success');
    setForm({ wargaId: '', pemohon: '', nik: '', jenis: JENIS_SURAT_OPTIONS[0].nama, keperluan: '' });
    setAddOpen(false);
  };

  const updateStatus = (item, nextStatus) => {
    const nomorOtomatis =
      nextStatus === 'Diterbitkan' && (!item.nomorSurat || item.nomorSurat === '-')
        ? `${String(surat.length + 1).padStart(3, '0')}/RT04/XII/2026`
        : item.nomorSurat;
    updateSuratStatusRecord({ ...item, status: nextStatus, nomorSurat: nomorOtomatis });
    addLog('Surat Menyurat', `Status ${nextStatus}`, `${item.jenis} a.n. ${item.pemohon}`);
    notify(`Status surat diperbarui menjadi ${nextStatus}.`, 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pemohon, NIK, nomor surat..."
              className={`${inputCls} pl-9 py-2 text-xs`}
            />
          </div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={`${inputCls} w-auto py-2 text-xs`}>
            <option value="Semua">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Verifikasi">Verifikasi</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Diterbitkan">Diterbitkan</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
        <button onClick={() => setAddOpen(true)} className={`${btnPrimary} py-2 px-3.5 text-xs`}>
          <Plus className="w-3.5 h-3.5" /> Buat Surat Pengantar
        </button>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
                <th className="px-4 py-3">Pemohon & Keperluan</th>
                <th className="px-4 py-3">Jenis Surat</th>
                <th className="px-4 py-3">Nomor & Tanggal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={5}><EmptyState title="Belum ada data permohonan surat" /></td></tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white">{s.pemohon}</div>
                      <div className="text-[11px] font-mono text-slate-500">NIK: {s.nik}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{s.keperluan}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-blue-700 dark:text-blue-400 max-w-[240px]">{s.jenis}</td>
                    <td className="px-4 py-3">
                      <div className="font-mono font-semibold">{s.nomorSurat}</div>
                      <div className="text-[11px] text-slate-500">{formatDate(s.tanggalPengajuan)}</div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                      {s.status === 'Menunggu' && (
                        <button onClick={() => updateStatus(s, 'Verifikasi')} className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold cursor-pointer">
                          Verifikasi
                        </button>
                      )}
                      {(s.status === 'Verifikasi' || s.status === 'Disetujui') && (
                        <button onClick={() => updateStatus(s, 'Diterbitkan')} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold cursor-pointer">
                          Terbitkan
                        </button>
                      )}
                      {s.status !== 'Ditolak' && s.status !== 'Diterbitkan' && (
                        <button onClick={() => updateStatus(s, 'Ditolak')} className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-semibold cursor-pointer">
                          Tolak
                        </button>
                      )}
                      <button
                        onClick={() => setPreview(s)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-semibold cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Preview A4
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Permohonan Surat */}
      <GlobalModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Buat Permohonan Surat Pengantar"
        subtitle="Pilih jenis surat pengantar resmi RT dan data warga pemohon"
        footer={
          <>
            <button type="button" onClick={() => setAddOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-surat-cms" className={btnPrimary}><Check className="w-4 h-4" /> Simpan Permohonan</button>
          </>
        }
      >
        <form id="form-surat-cms" onSubmit={handleCreateSurat} className="space-y-3.5">
          <div>
            <label className={labelCls}>Jenis Surat Pengantar *</label>
            <select value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })} className={inputCls}>
              {JENIS_SURAT_OPTIONS.map((j) => (
                <option key={j.kode} value={j.nama}>{j.nama}</option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1.5 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700/60">
              {getSuratMeta(form.jenis).deskripsi}
            </p>
          </div>

          <div>
            <label className={labelCls}>Pilih Warga Terdaftar (Opsional Auto-Fill)</label>
            <select value={form.wargaId} onChange={(e) => handleSelectWarga(e.target.value)} className={inputCls}>
              <option value="">-- Pilih dari Data Warga (atau ketik manual) --</option>
              {warga.map((w) => (
                <option key={w.id} value={w.id}>{w.nama} — NIK: {w.nik}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nama Pemohon *</label>
              <input value={form.pemohon} onChange={(e) => setForm({ ...form, pemohon: e.target.value })} className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>NIK Pemohon *</label>
              <input value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} className={inputCls} required />
            </div>
          </div>

          <div>
            <label className={labelCls}>Keperluan / Keterangan Tambahan *</label>
            <textarea rows={2} value={form.keperluan} onChange={(e) => setForm({ ...form, keperluan: e.target.value })} placeholder="Contoh: Persyaratan pendaftaran sekolah / pengurusan ke Kelurahan..." className={inputCls} required />
          </div>
        </form>
      </GlobalModal>

      {/* Modal Preview & Cetak Surat Resmi Format A4 */}
      <GlobalModal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title="Preview Surat Pengantar Resmi (.PDF A4)"
        subtitle="Format Kertas A4 lengkap dengan Kop Surat & Logo resmi RT"
        maxWidth="max-w-3xl"
        footer={
          <A4PrintFooterButtons
            onClose={() => setPreview(null)}
            docTitle={`Surat-${preview?.pemohon || 'RT'}`}
            printRef={printSuratRef}
          />
        }
      >
        {preview && (() => {
          const bio = getPemohonBiodata(preview);
          const meta = getSuratMeta(preview.jenis);
          return (
            <div className="bg-slate-100 dark:bg-slate-950 p-3 sm:p-5 rounded-xl overflow-auto">
              <div ref={printSuratRef} className="mx-auto bg-white text-slate-900 shadow-md border border-slate-200 p-6 sm:p-10 max-w-[794px] text-xs leading-relaxed">
                <A4KopSurat settings={settings} />

                <div className="doc-title text-center my-5">
                  <h3 className="text-sm font-extrabold uppercase underline">{preview.jenis}</h3>
                  <p className="text-[11px] font-mono mt-0.5">Nomor: {preview.nomorSurat}</p>
                </div>

                <p className="mb-3">
                  Yang bertanda tangan di bawah ini Ketua {settings.rtName}, {settings.kelurahan}, {settings.kecamatan}, {settings.kota}, dengan ini menerangkan bahwa:
                </p>

                <div className="pl-4 space-y-1.5 mb-4">
                  <div className="flex"><span className="w-44 text-slate-600">Nama Lengkap</span><span>: <strong>{preview.pemohon}</strong></span></div>
                  <div className="flex"><span className="w-44 text-slate-600">NIK</span><span className="font-mono">: {preview.nik}</span></div>
                  {bio && (
                    <>
                      <div className="flex"><span className="w-44 text-slate-600">Nomor KK</span><span className="font-mono">: {bio.noKk}</span></div>
                      <div className="flex"><span className="w-44 text-slate-600">Tempat, Tanggal Lahir</span><span>: {bio.tempatLahir || '-'}, {formatDate(bio.tglLahir)}</span></div>
                      <div className="flex"><span className="w-44 text-slate-600">Jenis Kelamin / Agama</span><span>: {bio.jk} / {bio.agama || '-'}</span></div>
                      <div className="flex"><span className="w-44 text-slate-600">Pekerjaan</span><span>: {bio.pekerjaan || '-'}</span></div>
                      <div className="flex"><span className="w-44 text-slate-600">Alamat Domisili</span><span>: {bio.alamat} No. {bio.noRumah}</span></div>
                    </>
                  )}
                </div>

                <p className="mb-2">
                  Surat pengantar ini diterbitkan untuk {meta.perihalDefault}, dengan rincian keperluan sebagai berikut:
                </p>
                <div className="p-3 rounded border border-slate-300 bg-slate-50 font-semibold mb-4">
                  "{preview.keperluan}"
                </div>

                <p className="mb-6">
                  Demikian surat pengantar ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.
                </p>

                <div className="ttd-wrap mt-8 flex justify-end">
                  <div className="ttd-box w-56 text-center">
                    <p>{settings.kota}, {formatDate(preview.tanggalPengajuan)}</p>
                    <p className="font-semibold">Ketua {settings.rtName}</p>
                    <div className="ttd-space h-16" />
                    <p className="font-bold underline">{settings.namaKetuaRt}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </GlobalModal>
    </div>
  );
}

// --- MODUL 05B: PELAYANAN & PENGADUAN ---
function CmsPengaduan() {
  const { pengaduan, updatePengaduanStatusRecord, tindakLanjutPengaduanRecord, authUser, notify, addLog } = useSimart();
  const [selected, setSelected] = useState(null);
  const [catatan, setCatatan] = useState('');

  const handleTindakLanjut = (e) => {
    e.preventDefault();
    if (!selected || !catatan.trim()) return;
    const now = new Date();
    const waktu = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    const entry = { waktu, oleh: authUser?.jabatan || authUser?.role || 'Pengurus RT', catatan };
    const nextStatus = selected.status === 'Menunggu' ? 'Diproses' : selected.status;
    tindakLanjutPengaduanRecord(selected.id, nextStatus, entry);
    setSelected((prev) =>
      prev ? { ...prev, status: nextStatus, tindakLanjut: [...(prev.tindakLanjut || []), entry] } : null
    );
    addLog('Pengaduan', 'Tindak Lanjut', `Menanggapi aduan "${selected.judul}"`);
    notify('Catatan tindak lanjut berhasil ditambahkan.', 'success');
    setCatatan('');
  };

  const handleSetStatus = (item, status) => {
    updatePengaduanStatusRecord(item.id, status);
    if (selected?.id === item.id) setSelected((prev) => ({ ...prev, status }));
    addLog('Pengaduan', `Status ${status}`, `Aduan "${item.judul}" diubah menjadi ${status}`);
    notify(`Status pengaduan diubah menjadi ${status}.`, 'success');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pengaduan.map((a) => (
          <div key={a.id} className={`${cardCls} p-5 flex flex-col justify-between space-y-3`}>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-blue-600">{a.kategori}</span>
                <StatusBadge status={a.status} />
              </div>
              <h3 className="text-sm font-extrabold">{a.judul}</h3>
              <p className="text-xs text-slate-500">Pelapor: <strong>{a.pelapor}</strong> • {formatDate(a.tanggal)}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">{a.isi}</p>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">{(a.tindakLanjut || []).length} Tindak Lanjut</span>
              <div className="flex gap-1.5">
                {a.status !== 'Selesai' && (
                  <button onClick={() => handleSetStatus(a, 'Selesai')} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer">
                    Selesaikan
                  </button>
                )}
                <button onClick={() => setSelected(a)} className={`${btnPrimary} py-1 px-3 text-xs`}>
                  Detail & Respon
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <GlobalModal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.judul} subtitle={`Pelapor: ${selected?.pelapor || ''} • ${selected?.kategori || ''}`}>
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 leading-relaxed">{selected.isi}</div>
            <div className="space-y-2">
              <p className="font-bold">Riwayat Tindak Lanjut Pengurus</p>
              {(selected.tindakLanjut || []).length === 0 ? (
                <p className="text-slate-500 italic">Belum ada catatan tindak lanjut.</p>
              ) : (
                selected.tindakLanjut.map((t, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between font-bold text-blue-600">
                      <span>{t.oleh}</span>
                      <span className="text-[10px] font-mono text-slate-400">{t.waktu}</span>
                    </div>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-300">{t.catatan}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleTindakLanjut} className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className={labelCls}>Tambah Tanggapan / Tindak Lanjut</label>
              <textarea rows={2} value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Tulis progres penanganan pengaduan..." className={inputCls} required />
              <button type="submit" className={btnPrimary}><Send className="w-3.5 h-3.5" /> Kirim Tanggapan</button>
            </form>
          </div>
        )}
      </GlobalModal>
    </div>
  );
}

// --- MODUL 06: KEUANGAN RT ---
function CmsKeuanganRt() {
  const { keuangan, createKeuanganRecord, notify, addLog } = useSimart();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({ jenis: 'Masuk', kategori: 'Iuran Bulanan', nominal: '', keterangan: '', bukti: '', buktiFile: null });

  const masuk = keuangan.filter((k) => k.jenis === 'Masuk').reduce((a, b) => a + b.nominal, 0);
  const keluar = keuangan.filter((k) => k.jenis === 'Keluar').reduce((a, b) => a + b.nominal, 0);

  const handleSave = (e) => {
    e.preventDefault();
    if (!Number(form.nominal)) return notify('Nominal transaksi harus lebih dari 0.', 'error');
    createKeuanganRecord({
      ...form,
      id: `TRX-${Date.now().toString().slice(-5)}`,
      tanggal: new Date().toISOString().slice(0, 10),
      nominal: Number(form.nominal),
      bukti: form.buktiFile?.name || form.bukti || '-',
    });
    addLog('Keuangan RT', `Kas ${form.jenis}`, `${form.kategori} sebesar ${formatRupiah(form.nominal)}`);
    notify('Transaksi keuangan berhasil dicatat.', 'success');
    setForm({ jenis: 'Masuk', kategori: 'Iuran Bulanan', nominal: '', keterangan: '', bukti: '', buktiFile: null });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${cardCls} p-4`}><p className="text-xs text-slate-500">Total Kas Masuk</p><p className="text-lg font-extrabold text-emerald-600">{formatRupiah(masuk)}</p></div>
        <div className={`${cardCls} p-4`}><p className="text-xs text-slate-500">Total Kas Keluar</p><p className="text-lg font-extrabold text-red-600">{formatRupiah(keluar)}</p></div>
        <div className={`${cardCls} p-4`}><p className="text-xs text-slate-500">Saldo Kas Saat Ini</p><p className="text-lg font-extrabold text-blue-600">{formatRupiah(masuk - keluar)}</p></div>
      </div>

      <div className="flex justify-end">
        <button onClick={() => setModalOpen(true)} className={`${btnPrimary} py-2 px-3.5 text-xs`}><Plus className="w-3.5 h-3.5" /> Catat Transaksi</button>
      </div>

      <div className={`${cardCls} overflow-x-auto`}>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500">
              <th className="px-4 py-3">Tanggal</th><th className="px-4 py-3">Jenis</th><th className="px-4 py-3">Kategori</th><th className="px-4 py-3">Keterangan</th><th className="px-4 py-3 text-right">Nominal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {keuangan.map((k) => (
              <tr key={k.id}>
                <td className="px-4 py-3">{formatDate(k.tanggal)}</td>
                <td className="px-4 py-3"><StatusBadge status={k.jenis} /></td>
                <td className="px-4 py-3 font-semibold">{k.kategori}</td>
                <td className="px-4 py-3">{k.keterangan}</td>
                <td className={`px-4 py-3 text-right font-bold ${k.jenis === 'Masuk' ? 'text-emerald-600' : 'text-red-600'}`}>{formatRupiah(k.nominal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <GlobalModal open={modalOpen} onClose={() => setModalOpen(false)} title="Catat Transaksi Keuangan" footer={<><button onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button><button type="submit" form="form-trx" className={btnPrimary}>Simpan</button></>}>
        <form id="form-trx" onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Jenis</label><select value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })} className={inputCls}><option>Masuk</option><option>Keluar</option></select></div>
            <div><label className={labelCls}>Kategori</label><input value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className={inputCls} /></div>
          </div>
          <div><label className={labelCls}>Nominal (Rp) *</label><input type="number" value={form.nominal} onChange={(e) => setForm({ ...form, nominal: e.target.value })} className={inputCls} required /></div>
          <div><label className={labelCls}>Keterangan</label><textarea rows={2} value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} className={inputCls} /></div>
          <div>
            <label className={labelCls}>Lampiran Bukti / Nota (Opsional, Maks 5MB)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setForm({ ...form, buktiFile: file, bukti: file?.name || '' });
              }}
              className="text-xs text-slate-600 dark:text-slate-300"
            />
          </div>
        </form>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 07: IURAN WARGA (QRIS SUPER ADMIN ONLY + REKAP RUMAH + CENTANG MATRIX) ---
function CmsIuranWarga() {
  const {
    iuran,
    keluarga,
    qrisConfig,
    updateQrisConfig,
    toggleIuranRumah,
    isSuperAdmin,
    canCheckIuran,
    notify,
    addLog,
  } = useSimart();

  const periodeOptions = ['Desember 2026', 'November 2026', 'Oktober 2026', 'Januari 2027'];
  const [selectedPeriode, setSelectedPeriode] = useState('Desember 2026');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [activeTab, setActiveTab] = useState('rekap');

  const [qrisModalOpen, setQrisModalOpen] = useState(false);
  const [qrisPreviewOpen, setQrisPreviewOpen] = useState(false);
  const [qrisForm, setQrisForm] = useState(qrisConfig);
  const qrisFileRef = useRef(null);

  const rekapRumah = useMemo(() => {
    return keluarga.map((kk) => {
      const rec = iuran.find((x) => x.noKk === kk.noKk && x.periode === selectedPeriode);
      const isLunas = rec?.status === 'Lunas';
      return {
        ...kk,
        iuranId: rec?.id || null,
        nominal: rec?.nominal || qrisConfig.nominalDefault || 75000,
        status: rec?.status || 'Belum Bayar',
        tanggalBayar: rec?.tanggalBayar || '-',
        isLunas,
      };
    });
  }, [keluarga, iuran, selectedPeriode, qrisConfig.nominalDefault]);

  const filteredRekap = useMemo(() => {
    if (statusFilter === 'Sudah Bayar') return rekapRumah.filter((r) => r.isLunas);
    if (statusFilter === 'Belum Bayar') return rekapRumah.filter((r) => !r.isLunas);
    return rekapRumah;
  }, [rekapRumah, statusFilter]);

  const sudahBayarCount = rekapRumah.filter((r) => r.isLunas).length;
  const totalRumahCount = rekapRumah.length;
  const persenLunas = totalRumahCount ? Math.round((sudahBayarCount / totalRumahCount) * 100) : 0;
  const totalTerkumpul = rekapRumah.filter((r) => r.isLunas).reduce((acc, r) => acc + r.nominal, 0);
  const totalTarget = rekapRumah.reduce((acc, r) => acc + r.nominal, 0);

  const openQrisEditor = () => {
    if (!isSuperAdmin) {
      notify('Hanya Super Admin yang dapat menambahkan atau mengubah QRIS.', 'error');
      return;
    }
    setQrisForm({ ...qrisConfig });
    setQrisModalOpen(true);
  };

  const handleQrisImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Pilih file gambar QRIS (PNG, JPG, WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setQrisForm((prev) => ({ ...prev, imageUrl: String(reader.result) }));
      notify('Gambar QRIS dimuat. Klik Simpan QRIS untuk menerapkan.', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveQris = (e) => {
    e.preventDefault();
    if (!qrisForm.merchantName.trim()) {
      notify('Nama Merchant QRIS wajib diisi.', 'error');
      return;
    }
    const ok = updateQrisConfig({
      ...qrisForm,
      nominalDefault: Number(qrisForm.nominalDefault) || 75000,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    if (ok) {
      addLog('Iuran Warga', 'Kelola QRIS', `Super Admin memperbarui QRIS (${qrisForm.merchantName})`);
      notify('QRIS pembayaran iuran berhasil disimpan!', 'success');
      setQrisModalOpen(false);
    }
  };

  const handleExportRekap = () => {
    const rows = rekapRumah.map((r, idx) => ({
      No: idx + 1,
      Periode: selectedPeriode,
      Alamat_Rumah: r.alamat,
      Kepala_Keluarga: r.kepalaKeluarga,
      No_KK: r.noKk,
      Nominal: r.nominal,
      Status: r.isLunas ? 'Sudah Bayar' : r.status,
      Tanggal_Bayar: r.tanggalBayar,
    }));
    exportToCsv(`rekap-iuran-${selectedPeriode.toLowerCase().replace(/\s+/g, '-')}.csv`, rows);
    notify(`Rekap iuran ${selectedPeriode} diekspor ke CSV.`, 'success');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Rekap Statistik Bulanan */}
        <div className={`lg:col-span-7 ${cardCls} p-5 flex flex-col justify-between space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Rekap Bulanan Pembayaran Iuran Rumah</h3>
              <p className="text-xs text-slate-500">Pantau daftar rumah yang sudah bayar per periode bulanan</p>
            </div>
            <select value={selectedPeriode} onChange={(e) => setSelectedPeriode(e.target.value)} className={`${inputCls} w-auto py-1.5 text-xs font-semibold`}>
              {periodeOptions.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200/60 dark:border-emerald-800/50">
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Sudah Bayar</p>
              <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                {sudahBayarCount} / {totalRumahCount} <span className="text-xs font-semibold">Rumah</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200/60 dark:border-amber-800/50">
              <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">Belum Bayar</p>
              <p className="text-lg font-extrabold text-amber-700 dark:text-amber-400">
                {totalRumahCount - sudahBayarCount} <span className="text-xs font-semibold">Rumah</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200/60 dark:border-blue-800/50">
              <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-300">Terkumpul</p>
              <p className="text-base font-extrabold text-blue-700 dark:text-blue-400">{formatRupiah(totalTerkumpul)}</p>
              <p className="text-[10px] text-slate-500">Target: {formatRupiah(totalTarget)}</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Progres Pelunasan {selectedPeriode}</span>
              <span className="font-bold text-blue-600">{persenLunas}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-300" style={{ width: `${persenLunas}%` }} />
            </div>
          </div>
        </div>

        {/* Kolom QRIS Iuran (Hanya Super Admin) */}
        <div className={`lg:col-span-5 ${cardCls} p-5 flex flex-col justify-between gap-3`}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">QRIS Pembayaran Iuran</h3>
                <p className="text-[11px] text-slate-500">{qrisConfig.isActive ? 'Aktif di Portal Warga' : 'Nonaktif'}</p>
              </div>
            </div>
            {isSuperAdmin ? (
              <button onClick={openQrisEditor} className={`${btnPrimary} py-1.5 px-3 text-xs`}>
                <Plus className="w-3.5 h-3.5" /> {qrisConfig.imageUrl ? 'Ubah QRIS' : 'Tambah QRIS'}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-semibold">
                <Lock className="w-3 h-3" /> Kelola: Super Admin
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => setQrisPreviewOpen(true)}
              className="w-20 h-20 rounded-xl bg-white p-1.5 border border-slate-200 shadow-sm shrink-0 flex items-center justify-center hover:scale-105 transition cursor-pointer"
              title="Perbesar QRIS"
            >
              {qrisConfig.imageUrl ? (
                <img src={qrisConfig.imageUrl} alt="QRIS Iuran" className="w-full h-full object-contain rounded" />
              ) : (
                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900">
                  <rect x="4" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="12" y="12" width="12" height="12" fill="currentColor" />
                  <rect x="68" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="76" y="12" width="12" height="12" fill="currentColor" />
                  <rect x="4" y="68" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="12" y="76" width="12" height="12" fill="currentColor" />
                  <rect x="42" y="10" width="10" height="10" fill="currentColor" />
                  <rect x="42" y="30" width="16" height="16" fill="currentColor" />
                  <rect x="64" y="44" width="12" height="12" fill="currentColor" />
                  <rect x="44" y="56" width="14" height="14" fill="currentColor" />
                  <rect x="66" y="68" width="10" height="10" fill="currentColor" />
                  <rect x="82" y="66" width="12" height="26" fill="currentColor" />
                  <rect x="44" y="80" width="18" height="12" fill="currentColor" />
                </svg>
              )}
            </button>
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{qrisConfig.merchantName}</p>
              <p className="text-[11px] font-mono text-slate-500">NMID: {qrisConfig.nmid}</p>
              <p className="text-[11px] text-slate-500 line-clamp-2">{qrisConfig.keterangan}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab & Info Akses Bendahara */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('rekap')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === 'rekap' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
            }`}
          >
            Rekap Rumah ({selectedPeriode})
          </button>
          <button
            onClick={() => setActiveTab('riwayat')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === 'riwayat' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
            }`}
          >
            Semua Riwayat Tagihan ({iuran.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canCheckIuran ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Hak Centang Pelunasan Aktif
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" /> Centang pelunasan dibatasi Super Admin
            </span>
          )}
          <button onClick={handleExportRekap} className={`${btnSecondary} py-1.5 px-3 text-xs`}>
            <Download className="w-3.5 h-3.5" /> Export Rekap CSV
          </button>
        </div>
      </div>

      {/* TAB 1: REKAP BULANAN DAFTAR RUMAH */}
      {activeTab === 'rekap' && (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/40">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Daftar Rumah — Periode {selectedPeriode}</span>
            <div className="flex gap-1.5">
              {['Semua', 'Sudah Bayar', 'Belum Bayar'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    statusFilter === st ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase text-slate-500">
                  <th className="px-4 py-3 w-16 text-center">Centang</th>
                  <th className="px-4 py-3">Alamat Rumah</th>
                  <th className="px-4 py-3">Kepala Keluarga / No. KK</th>
                  <th className="px-4 py-3">Nominal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Tanggal Bayar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {filteredRekap.length === 0 ? (
                  <tr><td colSpan={6}><EmptyState title="Tidak ada rumah pada filter ini" /></td></tr>
                ) : (
                  filteredRekap.map((r) => (
                    <tr key={r.id} className={r.isLunas ? 'bg-emerald-50/30 dark:bg-emerald-950/10' : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'}>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          disabled={!canCheckIuran}
                          onClick={() => toggleIuranRumah(r, selectedPeriode)}
                          title={canCheckIuran ? (r.isLunas ? 'Klik untuk batalkan lunas' : 'Klik untuk centang lunas') : 'Hak akses centang iuran belum diaktifkan oleh Super Admin'}
                          className={`w-6 h-6 mx-auto rounded-lg border-2 flex items-center justify-center transition ${
                            r.isLunas ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                          } ${canCheckIuran ? 'cursor-pointer hover:scale-105' : 'opacity-50 cursor-not-allowed'}`}
                        >
                          {r.isLunas && <Check className="w-4 h-4 stroke-[3]" />}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">{r.alamat}</div>
                        <div className="text-[11px] text-slate-500">{r.statusRumah}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold">{r.kepalaKeluarga}</div>
                        <div className="text-[11px] font-mono text-slate-500">KK: {r.noKk}</div>
                      </td>
                      <td className="px-4 py-3 font-bold">{formatRupiah(r.nominal)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.isLunas ? 'Lunas' : r.status} />
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-500">
                        {r.tanggalBayar}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: SEMUA RIWAYAT TAGIHAN */}
      {activeTab === 'riwayat' && (
        <div className={`${cardCls} overflow-x-auto`}>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
                <th className="px-4 py-3">Keluarga & No. KK</th>
                <th className="px-4 py-3">Jenis Iuran</th>
                <th className="px-4 py-3">Periode</th>
                <th className="px-4 py-3">Nominal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Tanggal Bayar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {iuran.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <div className="font-bold">{item.namaKeluarga}</div>
                    <div className="text-[11px] font-mono text-slate-500">{item.noKk}</div>
                  </td>
                  <td className="px-4 py-3">{item.jenisIuran}</td>
                  <td className="px-4 py-3 font-semibold">{item.periode}</td>
                  <td className="px-4 py-3 font-bold">{formatRupiah(item.nominal)}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3 text-right font-mono text-slate-500">{item.tanggalBayar}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Kelola QRIS (Khusus Super Admin) */}
      <GlobalModal
        open={qrisModalOpen}
        onClose={() => setQrisModalOpen(false)}
        title="Konfigurasi QRIS Pembayaran Iuran"
        subtitle="Hanya Super Admin yang dapat menambahkan atau memperbarui QRIS resmi RT"
        footer={
          <>
            <button type="button" onClick={() => setQrisModalOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-qris" className={btnPrimary}><Check className="w-4 h-4" /> Simpan QRIS</button>
          </>
        }
      >
        <form id="form-qris" onSubmit={handleSaveQris} className="space-y-3">
          <div>
            <label className={labelCls}>Nama Merchant QRIS *</label>
            <input value={qrisForm.merchantName || ''} onChange={(e) => setQrisForm({ ...qrisForm, merchantName: e.target.value })} className={inputCls} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>NMID</label>
              <input value={qrisForm.nmid || ''} onChange={(e) => setQrisForm({ ...qrisForm, nmid: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Nominal Iuran Default (Rp)</label>
              <input type="number" value={qrisForm.nominalDefault || 75000} onChange={(e) => setQrisForm({ ...qrisForm, nominalDefault: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Upload Gambar Barcode QRIS</label>
            <input ref={qrisFileRef} type="file" accept="image/*" onChange={handleQrisImageUpload} className="hidden" />
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => qrisFileRef.current?.click()} className={`${btnSecondary} py-1.5 px-3 text-xs`}>
                <Upload className="w-3.5 h-3.5" /> Pilih Gambar QRIS
              </button>
              {qrisForm.imageUrl && (
                <button type="button" onClick={() => setQrisForm({ ...qrisForm, imageUrl: '' })} className="text-xs text-red-600 font-semibold cursor-pointer">
                  Hapus Gambar
                </button>
              )}
            </div>
          </div>
          <div>
            <label className={labelCls}>Keterangan / Instruksi Pembayaran</label>
            <textarea rows={2} value={qrisForm.keterangan || ''} onChange={(e) => setQrisForm({ ...qrisForm, keterangan: e.target.value })} className={inputCls} />
          </div>
        </form>
      </GlobalModal>

      {/* Modal Preview QRIS */}
      <GlobalModal open={qrisPreviewOpen} onClose={() => setQrisPreviewOpen(false)} title="QRIS Resmi Iuran Lingkungan" subtitle={qrisConfig.merchantName} maxWidth="max-w-sm">
        <div className="text-center space-y-3">
          <div className="w-56 h-56 mx-auto bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center">
            {qrisConfig.imageUrl ? (
              <img src={qrisConfig.imageUrl} alt="QRIS Iuran" className="w-full h-full object-contain" />
            ) : (
              <QrCode className="w-36 h-36 text-slate-900" />
            )}
          </div>
          <p className="text-xs font-mono text-slate-500">NMID: {qrisConfig.nmid}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300">{qrisConfig.keterangan}</p>
        </div>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 08: AGENDA ---
function CmsAgenda() {
  const { agenda, createAgendaRecord, deleteAgendaRecord, notify, askConfirm, addLog } = useSimart();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    judul: '',
    tanggal: new Date().toISOString().slice(0, 10),
    waktu: '08.00 - 10.00 WIB',
    lokasi: '',
    penanggungJawab: '',
    status: 'Akan Datang',
    deskripsi: '',
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.judul.trim() || !form.lokasi.trim()) {
      return notify('Judul agenda dan lokasi wajib diisi.', 'error');
    }
    createAgendaRecord({ ...form, id: `AGD-${Date.now().toString().slice(-5)}` });
    addLog('Agenda', 'Tambah Agenda', form.judul);
    notify('Agenda kegiatan berhasil ditambahkan.', 'success');
    setForm({
      judul: '',
      tanggal: new Date().toISOString().slice(0, 10),
      waktu: '08.00 - 10.00 WIB',
      lokasi: '',
      penanggungJawab: '',
      status: 'Akan Datang',
      deskripsi: '',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setModalOpen(true)} className={`${btnPrimary} py-2 px-3.5 text-xs`}>
          <Plus className="w-3.5 h-3.5" /> Tambah Agenda
        </button>
      </div>
      <div className="space-y-3">
        {agenda.map((a) => (
          <div key={a.id} className={`${cardCls} p-4 flex flex-wrap items-center justify-between gap-4`}>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <StatusBadge status={a.status} />
                <span className="text-slate-500">{formatDate(a.tanggal)} • {a.waktu}</span>
              </div>
              <h3 className="text-sm font-bold">{a.judul}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{a.lokasi} — {a.deskripsi}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">PJ: {a.penanggungJawab || '-'}</span>
              <button
                onClick={() =>
                  askConfirm({
                    title: 'Hapus Agenda',
                    message: `Hapus agenda "${a.judul}"?`,
                    onConfirm: () => deleteAgendaRecord(a.id),
                  })
                }
                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Tambah Agenda Lingkungan"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-agd" className={btnPrimary}>Simpan</button>
          </>
        }
      >
        <form id="form-agd" onSubmit={handleSave} className="space-y-3">
          <div>
            <label className={labelCls}>Judul Kegiatan *</label>
            <input value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} className={inputCls} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tanggal</label>
              <input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Waktu</label>
              <input value={form.waktu} onChange={(e) => setForm({ ...form, waktu: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Lokasi *</label>
              <input value={form.lokasi} onChange={(e) => setForm({ ...form, lokasi: e.target.value })} className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Penanggung Jawab</label>
              <input value={form.penanggungJawab} onChange={(e) => setForm({ ...form, penanggungJawab: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
              <option>Akan Datang</option>
              <option>Selesai</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Deskripsi Kegiatan</label>
            <textarea rows={2} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} className={inputCls} />
          </div>
        </form>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 14: MANAJEMEN PENGGUNA & MATRIX HAK AKSES (KHUSUS SUPER ADMIN) ---
function CmsManajemenPengguna() {
  const {
    isSupabaseConfigured: supaMode,
    users, warga, adminCreateUser, adminUpdateUser, adminDeleteUser,
    isSuperAdmin, notify, askConfirm, addLog,
  } = useSimart();
  const [modalOpen, setModalOpen] = useState(false);
  const [editUserId, setEditUserId] = useState(null);
  const [savingUser, setSavingUser] = useState(false);
  const [form, setForm] = useState<any>({
    nama: '',
    email: '',
    password: '',
    jabatan: '',
    status: 'Aktif',
    wargaId: '',
    noKk: '',
    permissions: createEmptyPermissions(),
  });

  if (!isSuperAdmin) return <SuperAdminAccessDenied featureName="modul Manajemen Pengguna" />;

  const openAddModal = () => {
    setEditUserId(null);
    setForm({
      nama: '',
      email: '',
      password: '',
      jabatan: '',
      status: 'Aktif',
      wargaId: '',
      noKk: '',
      permissions: createEmptyPermissions(),
    });
    setModalOpen(true);
  };

  const openEditModal = (u) => {
    if (u.role === 'Super Admin') {
      notify('Akun Super Admin utama memiliki All Access permanen.', 'info');
      return;
    }
    setEditUserId(u.id);
    setForm({
      nama: u.nama,
      email: u.email,
      password: '',
      jabatan: u.jabatan || '',
      status: u.status,
      wargaId: u.wargaId || '',
      noKk: u.noKk || '',
      permissions: { ...createEmptyPermissions(), ...(u.permissions || {}) },
    });
    setModalOpen(true);
  };

  const toggleFormPermission = (key) => {
    setForm((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: !prev.permissions?.[key],
      },
    }));
  };

  const applyFormPreset = (type) => {
    if (type === 'all') {
      setForm((prev) => ({ ...prev, permissions: createFullPermissions() }));
    } else if (type === 'none') {
      setForm((prev) => ({ ...prev, permissions: createEmptyPermissions() }));
    } else if (type === 'pengurus') {
      setForm((prev) => ({
        ...prev,
        permissions: {
          ...createEmptyPermissions(),
          dashboard: true,
          kematian: true,
          warga: true,
          keluarga: true,
          mutasi: true,
          surat: true,
          pengaduan: true,
          keuangan: true,
          iuran: true,
          agenda: true,
          pengumuman: true,
          berita: true,
          galeri: true,
          laporan: true,
        },
      }));
    } else if (type === 'warga') {
      setForm((prev) => ({
        ...prev,
        permissions: {
          ...createEmptyPermissions(),
          portal_warga: true,
        },
      }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.nama.trim() || !form.email.trim()) {
      return notify('Nama lengkap dan email wajib diisi.', 'error');
    }

    if (editUserId) {
      setSavingUser(true);
      try {
        const ok = await adminUpdateUser(editUserId, {
          nama: form.nama.trim(),
          email: form.email.trim(),
          jabatan: form.jabatan.trim() || 'Pengguna Terdaftar',
          status: form.status,
          wargaId: form.wargaId || null,
          noKk: form.noKk || null,
          permissions: { ...form.permissions },
        });
        if (ok) {
          addLog('Manajemen Pengguna', 'Edit Pengguna & Matrix', `Memperbarui akun & hak akses ${form.nama}`);
          notify(`Data & matrix hak akses ${form.nama} berhasil diperbarui.`, 'success');
          setModalOpen(false);
        }
      } finally {
        setSavingUser(false);
      }
    } else {
      const duplicate = users.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase());
      if (duplicate) {
        return notify('Email tersebut sudah terdaftar.', 'error');
      }
      if (supaMode && (!form.password || form.password.length < 6)) {
        return notify('Kata sandi minimal 6 karakter untuk akun Supabase Auth.', 'error');
      }
      setSavingUser(true);
      try {
        const created = await adminCreateUser({
          nama: form.nama.trim(),
          email: form.email.trim(),
          password: form.password || 'simart123456',
          jabatan: form.jabatan.trim() || 'Pengguna Terdaftar',
          status: form.status,
          wargaId: form.wargaId || null,
          noKk: form.noKk || null,
          permissions: { ...form.permissions },
        });
        if (created) {
          addLog('Manajemen Pengguna', 'Tambah Pengguna', `Menambahkan ${created.nama} (${created.jabatan}) beserta matrix hak akses`);
          notify(`Pengguna ${created.nama} berhasil ditambahkan!`, 'success');
          setModalOpen(false);
        }
      } catch (err: any) {
        notify(err?.message || 'Gagal menambahkan pengguna baru.', 'error');
      } finally {
        setSavingUser(false);
      }
    }
  };

  // Toggle langsung 1 kotak ceklis pada Tabel Matrix Hak Akses
  const handleToggleMatrixCell = async (userItem, permKey) => {
    if (userItem.role === 'Super Admin') return;
    const nextVal = !userItem.permissions?.[permKey];
    const nextPermissions = {
      ...createEmptyPermissions(),
      ...(userItem.permissions || {}),
      [permKey]: nextVal,
    };
    const ok = await adminUpdateUser(userItem.id, { permissions: nextPermissions });
    if (ok) {
      const colLabel = PERMISSION_COLUMNS.find((c) => c.key === permKey)?.label || permKey;
      addLog(
        'Matrix Hak Akses',
        nextVal ? 'Aktifkan Akses' : 'Cabut Akses',
        `${userItem.nama}: ${colLabel} -> ${nextVal ? 'Diizinkan' : 'Dicabut'}`
      );
    }
  };

  // Centang semua / Kosongkan semua akses 1 baris pengguna pada Matrix
  const handleSetRowAll = async (userItem, enableAll) => {
    if (userItem.role === 'Super Admin') return;
    const nextPermissions = enableAll ? createFullPermissions() : createEmptyPermissions();
    const ok = await adminUpdateUser(userItem.id, { permissions: nextPermissions });
    if (ok) {
      addLog(
        'Matrix Hak Akses',
        enableAll ? 'Centang Semua Akses' : 'Kosongkan Semua Akses',
        `Mengatur seluruh hak akses ${userItem.nama} menjadi ${enableAll ? 'Aktif' : 'Nonaktif'}`
      );
      notify(
        enableAll
          ? `Semua hak akses modul untuk ${userItem.nama} diaktifkan.`
          : `Semua hak akses modul untuk ${userItem.nama} dikosongkan.`,
        'info'
      );
    }
  };

  const handleDeleteUser = (u) => {
    if (u.role === 'Super Admin') {
      notify('Akun Super Admin utama tidak dapat dihapus.', 'error');
      return;
    }
    askConfirm({
      title: 'Hapus Pengguna',
      message: `Yakin ingin menghapus pengguna ${u.nama} (${u.email}) dari sistem?`,
      onConfirm: () => {
        adminDeleteUser(u.id);
        addLog('Manajemen Pengguna', 'Hapus Pengguna', `Menghapus akun ${u.nama}`);
        notify(`Pengguna ${u.nama} berhasil dihapus.`, 'info');
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Bar Super Admin */}
      <div className={`${cardCls} p-4 flex flex-wrap items-center justify-between gap-3`}>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold">Manajemen Pengguna & Matrix Hak Akses (Khusus Super Admin)</h2>
            <p className="text-xs text-slate-500">
              Super Admin memiliki <strong>All Access</strong> penuh dan satu-satunya yang berhak menambahkan pengguna serta menentukan akses modul melalui tabel ceklis matrix.
            </p>
          </div>
        </div>
        <button onClick={openAddModal} className={`${btnPrimary} py-2 px-4 text-xs`}>
          <Plus className="w-4 h-4" /> Tambah Pengguna Baru
        </button>
      </div>

      {/* Bagian 1: Daftar Pengguna Terdaftar */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between">
          <span className="text-xs font-extrabold">1. Daftar Pengguna Sistem ({users.length} Akun)</span>
          <span className="text-[11px] text-slate-500">Hak Akses Bawaan: Super Admin (All Access)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[11px]">
                <th className="px-4 py-3">Nama & Email</th>
                <th className="px-4 py-3">Jabatan / Keterangan</th>
                <th className="px-4 py-3">Tingkat Akses</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map((u) => {
                const isMaster = u.role === 'Super Admin';
                const checkedCount = isMaster
                  ? PERMISSION_COLUMNS.length
                  : Object.values(u.permissions || {}).filter(Boolean).length;
                return (
                  <tr key={u.id} className={isMaster ? 'bg-blue-50/30 dark:bg-blue-950/10' : ''}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white">{u.nama}</div>
                      <div className="text-[11px] text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{u.jabatan || (isMaster ? 'Administrator Utama' : '-')}</td>
                    <td className="px-4 py-3">
                      {isMaster ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold">
                          <ShieldCheck className="w-3 h-3" /> Super Admin (All Access)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
                          {checkedCount} / {PERMISSION_COLUMNS.length} Modul Diizinkan
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {isMaster ? (
                        <span className="text-[11px] font-semibold text-slate-400 inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Permanen
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditModal(u)}
                            className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 cursor-pointer"
                            title="Edit Pengguna & Ceklis Akses"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              adminUpdateUser(u.id, { status: u.status === 'Aktif' ? 'Nonaktif' : 'Aktif' })
                            }
                            className={`${btnSecondary} py-1 px-2.5 text-[11px]`}
                          >
                            {u.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 cursor-pointer"
                            title="Hapus Pengguna"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bagian 2: Tabel Matrix Ceklis Hak Akses Pengguna */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-extrabold">2. Tabel Matrix Ceklis Hak Akses Pengguna</h3>
            <p className="text-[11px] text-slate-500">
              Centang kotak pada kolom modul/fitur untuk menentukan apa saja yang dapat diakses oleh masing-masing pengguna yang ditambahkan Super Admin.
            </p>
          </div>
          {users.length <= 1 && (
            <button onClick={openAddModal} className={`${btnSecondary} py-1.5 px-3 text-xs`}>
              <Plus className="w-3.5 h-3.5" /> Tambah Pengguna untuk Atur Matrix
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800 text-[10px] uppercase text-slate-600 dark:text-slate-300">
                <th className="px-4 py-3 sticky left-0 z-10 bg-slate-100 dark:bg-slate-800 min-w-[190px] border-r border-slate-200 dark:border-slate-700">
                  Pengguna
                </th>
                <th className="px-3 py-3 text-center min-w-[110px] border-r border-slate-200 dark:border-slate-700">
                  Aksi Cepat
                </th>
                {PERMISSION_COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    title={`${col.group}: ${col.label}`}
                    className="px-2.5 py-3 text-center min-w-[82px] border-r border-slate-200/70 dark:border-slate-700/70"
                  >
                    <div className="text-[9px] text-blue-600 dark:text-blue-400 font-bold">{col.group}</div>
                    <div className="font-extrabold mt-0.5">{col.short}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map((u) => {
                const isMaster = u.role === 'Super Admin';
                return (
                  <tr key={u.id} className={isMaster ? 'bg-blue-50/40 dark:bg-blue-950/15' : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'}>
                    <td className="px-4 py-3 sticky left-0 z-10 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
                      <div className="font-bold text-slate-900 dark:text-white truncate">{u.nama}</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {isMaster ? 'Super Admin (All Access)' : u.jabatan || u.email}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-center border-r border-slate-200 dark:border-slate-800 whitespace-nowrap">
                      {isMaster ? (
                        <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                          ALL AKSES
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleSetRowAll(u, true)}
                            className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold hover:bg-emerald-100 cursor-pointer"
                            title="Centang Semua Modul"
                          >
                            Semua
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetRowAll(u, false)}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold hover:bg-slate-200 cursor-pointer"
                            title="Kosongkan Semua Modul"
                          >
                            Reset
                          </button>
                        </div>
                      )}
                    </td>

                    {PERMISSION_COLUMNS.map((col) => {
                      const checked = isMaster ? true : Boolean(u.permissions?.[col.key]);
                      return (
                        <td
                          key={col.key}
                          className="px-2.5 py-3 text-center border-r border-slate-200/50 dark:border-slate-800/50"
                        >
                          <button
                            type="button"
                            disabled={isMaster}
                            onClick={() => handleToggleMatrixCell(u, col.key)}
                            title={
                              isMaster
                                ? 'Super Admin memiliki seluruh akses'
                                : `${u.nama} — ${col.label}: ${checked ? 'Diizinkan (klik untuk cabut)' : 'Tidak diizinkan (klik untuk izinkan)'}`
                            }
                            className={`w-6 h-6 mx-auto rounded-lg border-2 flex items-center justify-center transition ${
                              checked
                                ? isMaster
                                  ? 'bg-blue-600 border-blue-600 text-white opacity-90 cursor-default'
                                  : 'bg-emerald-600 border-emerald-600 text-white cursor-pointer hover:scale-105'
                                : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 cursor-pointer hover:border-blue-500'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 bg-slate-50/70 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>* Modul <strong>Manajemen Pengguna</strong>, <strong>Audit Log</strong>, <strong>Pengaturan Sistem</strong>, <strong>About</strong>, dan <strong>Kelola QRIS</strong> terkunci eksklusif hanya untuk <strong>Super Admin</strong>.</span>
          <span>Perubahan ceklis langsung tersimpan otomatis.</span>
        </div>
      </div>

      {/* Modal Tambah / Edit Pengguna + Matrix Ceklis */}
      <GlobalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editUserId ? 'Edit Pengguna & Matrix Hak Akses' : 'Tambah Pengguna Baru (Khusus Super Admin)'}
        subtitle="Tentukan identitas pengguna dan centang modul apa saja yang boleh diakses"
        maxWidth="max-w-2xl"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button>
            <button type="submit" form="form-usr" disabled={savingUser} className={btnPrimary}><Check className="w-4 h-4" /> {savingUser ? 'Menyimpan...' : 'Simpan Pengguna & Hak Akses'}</button>
          </>
        }
      >
        <form id="form-usr" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nama Lengkap *</label>
              <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Contoh: Rina Kusuma" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Email Login *</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nama@simart.demo" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>Jabatan / Keterangan Pengguna</label>
              <input value={form.jabatan} onChange={(e) => setForm({ ...form, jabatan: e.target.value })} placeholder="Contoh: Staf Sekretariat / Bendahara / Warga" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Status Akun</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
            {!editUserId && supaMode && (
              <div>
                <label className={labelCls}>Kata Sandi Login *</label>
                <input
                  type="password"
                  value={form.password || ''}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className={inputCls}
                  required
                />
              </div>
            )}
            <div className={!editUserId && supaMode ? '' : 'sm:col-span-2'}>
              <label className={labelCls}>Tautkan Data Warga / KK (Opsional untuk Portal Warga)</label>
              <select
                value={form.wargaId || ''}
                onChange={(e) => {
                  const chosen = warga.find((w) => w.id === e.target.value);
                  setForm({
                    ...form,
                    wargaId: chosen ? chosen.id : '',
                    noKk: chosen ? chosen.noKk : '',
                  });
                }}
                className={inputCls}
              >
                <option value="">-- Tidak ditautkan (Khusus Pengurus / Umum) --</option>
                {warga.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.nama} — KK: {w.noKk}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Checklist Matrix Hak Akses di dalam Modal */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold">Ceklis Matrix Hak Akses Modul & Fitur</p>
                <p className="text-[11px] text-slate-500">Pilih menu/fitur yang dapat diakses oleh pengguna ini</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => applyFormPreset('all')} className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold cursor-pointer">
                  Centang Semua
                </button>
                <button type="button" onClick={() => applyFormPreset('pengurus')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                  Semua CMS
                </button>
                <button type="button" onClick={() => applyFormPreset('warga')} className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold cursor-pointer">
                  Portal Warga Saja
                </button>
                <button type="button" onClick={() => applyFormPreset('none')} className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer">
                  Kosongkan
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {PERMISSION_COLUMNS.map((col) => {
                const isChecked = Boolean(form.permissions?.[col.key]);
                return (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => toggleFormPermission(col.key)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                        isChecked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400">{col.group}</div>
                      <div className="text-xs font-bold truncate">{col.label}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 09: PENGUMUMAN ---
function CmsPengumuman() {
  const { pengumuman, createPengumumanRecord, deletePengumumanRecord, notify, askConfirm, addLog } = useSimart();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ judul: '', kategori: 'Umum', status: 'Publikasi', isi: '' });

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.judul.trim() || !form.isi.trim()) return notify('Judul dan isi pengumuman wajib diisi.', 'error');
    createPengumumanRecord({ ...form, id: `PNG-${Date.now().toString().slice(-5)}`, tanggal: new Date().toISOString().slice(0, 10) });
    addLog('Pengumuman', 'Buat Pengumuman', form.judul);
    notify('Pengumuman berhasil disimpan.', 'success');
    setForm({ judul: '', kategori: 'Umum', status: 'Publikasi', isi: '' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setModalOpen(true)} className={`${btnPrimary} py-2 px-3.5 text-xs`}><Plus className="w-3.5 h-3.5" /> Buat Pengumuman</button>
      </div>
      <div className="space-y-3">
        {pengumuman.map((p) => (
          <div key={p.id} className={`${cardCls} p-4 flex items-start justify-between gap-4`}>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <StatusBadge status={p.status} />
                <span className="font-bold text-blue-600">{p.kategori}</span>
                <span className="text-slate-400">{formatDate(p.tanggal)}</span>
              </div>
              <h3 className="text-sm font-bold">{p.judul}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{p.isi}</p>
            </div>
            <button
              onClick={() => askConfirm({ title: 'Hapus Pengumuman', message: `Hapus pengumuman "${p.judul}"?`, onConfirm: () => deletePengumumanRecord(p.id) })}
              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      <GlobalModal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Pengumuman Baru" footer={<><button onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button><button type="submit" form="form-png" className={btnPrimary}>Simpan</button></>}>
        <form id="form-png" onSubmit={handleSave} className="space-y-3">
          <div><label className={labelCls}>Judul Pengumuman *</label><input value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} className={inputCls} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Kategori</label><select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className={inputCls}><option>Umum</option><option>Penting</option><option>Keuangan</option><option>Keamanan</option></select></div>
            <div><label className={labelCls}>Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}><option>Publikasi</option><option>Arsip</option></select></div>
          </div>
          <div><label className={labelCls}>Isi Pengumuman *</label><textarea rows={3} value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} className={inputCls} required /></div>
        </form>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 10: BERITA ---
function CmsBerita() {
  const { berita, createBeritaRecord, deleteBeritaRecord, authUser, notify, askConfirm, addLog } = useSimart();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ judul: '', kategori: 'Lingkungan', status: 'Publikasi', ringkasan: '', isi: '' });

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.judul.trim()) return notify('Judul berita wajib diisi.', 'error');
    createBeritaRecord({
      ...form,
      id: `BRT-${Date.now().toString().slice(-5)}`,
      penulis: authUser?.nama || 'Pengurus RT',
      tanggal: new Date().toISOString().slice(0, 10),
      warnaCover: 'from-blue-600 to-indigo-700',
    });
    addLog('Berita', 'Tambah Berita', form.judul);
    notify('Artikel berita berhasil disimpan.', 'success');
    setForm({ judul: '', kategori: 'Lingkungan', status: 'Publikasi', ringkasan: '', isi: '' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setModalOpen(true)} className={`${btnPrimary} py-2 px-3.5 text-xs`}><Plus className="w-3.5 h-3.5" /> Tulis Berita</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {berita.map((b) => (
          <div key={b.id} className={`${cardCls} p-4 flex flex-col justify-between space-y-2`}>
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <StatusBadge status={b.status} />
                <span className="text-slate-400">{formatDate(b.tanggal)}</span>
              </div>
              <h3 className="text-sm font-bold">{b.judul}</h3>
              <p className="text-xs text-slate-500 mt-1">{b.ringkasan}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
              <span className="text-slate-500">Oleh {b.penulis}</span>
              <button
                onClick={() => askConfirm({ title: 'Hapus Berita', message: `Hapus artikel "${b.judul}"?`, onConfirm: () => deleteBeritaRecord(b.id) })}
                className="text-red-600 hover:underline font-semibold cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
      <GlobalModal open={modalOpen} onClose={() => setModalOpen(false)} title="Tulis Berita Lingkungan" footer={<><button onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button><button type="submit" form="form-brt" className={btnPrimary}>Simpan</button></>}>
        <form id="form-brt" onSubmit={handleSave} className="space-y-3">
          <div><label className={labelCls}>Judul Berita *</label><input value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} className={inputCls} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Kategori</label><input value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}><option>Publikasi</option><option>Draft</option></select></div>
          </div>
          <div><label className={labelCls}>Ringkasan</label><input value={form.ringkasan} onChange={(e) => setForm({ ...form, ringkasan: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Isi Lengkap</label><textarea rows={3} value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} className={inputCls} /></div>
        </form>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 11: GALERI ---
function CmsGaleri() {
  const { galeri, createGaleriRecord, deleteGaleriRecord, notify, askConfirm, addLog } = useSimart();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ judul: '', album: 'Lingkungan', deskripsi: '' });

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.judul.trim()) return notify('Judul dokumentasi wajib diisi.', 'error');
    createGaleriRecord({
      ...form,
      id: `GAL-${Date.now().toString().slice(-5)}`,
      tanggal: new Date().toISOString().slice(0, 10),
      warna: 'from-sky-500 to-blue-700',
    });
    addLog('Galeri', 'Tambah Dokumentasi', form.judul);
    notify('Item galeri berhasil ditambahkan.', 'success');
    setForm({ judul: '', album: 'Lingkungan', deskripsi: '' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setModalOpen(true)} className={`${btnPrimary} py-2 px-3.5 text-xs`}><Plus className="w-3.5 h-3.5" /> Tambah Dokumentasi</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {galeri.map((g) => (
          <div key={g.id} className={`${cardCls} overflow-hidden flex flex-col`}>
            <div className={`h-32 bg-gradient-to-br ${g.warna} flex items-center justify-center text-white`}>
              <Camera className="w-8 h-8" />
            </div>
            <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <span className="text-[10px] font-bold text-blue-600 uppercase">{g.album}</span>
                <h4 className="text-xs font-bold">{g.judul}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">{g.deskripsi}</p>
              </div>
              <button
                onClick={() => askConfirm({ title: 'Hapus Galeri', message: `Hapus "${g.judul}"?`, onConfirm: () => deleteGaleriRecord(g.id) })}
                className="text-[11px] text-red-600 font-semibold self-start cursor-pointer"
              >
                Hapus Item
              </button>
            </div>
          </div>
        ))}
      </div>
      <GlobalModal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Item Galeri" footer={<><button onClick={() => setModalOpen(false)} className={btnSecondary}>Batal</button><button type="submit" form="form-gal" className={btnPrimary}>Simpan</button></>}>
        <form id="form-gal" onSubmit={handleSave} className="space-y-3">
          <div><label className={labelCls}>Judul Kegiatan *</label><input value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} className={inputCls} required /></div>
          <div><label className={labelCls}>Album</label><input value={form.album} onChange={(e) => setForm({ ...form, album: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Deskripsi</label><textarea rows={2} value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} className={inputCls} /></div>
        </form>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 12: LAPORAN ---
function CmsLaporan() {
  const { warga, keluarga, keuangan, iuran, surat, kematian, settings, notify } = useSimart();
  const [jenisLaporan, setJenisLaporan] = useState('warga');
  const [printOpen, setPrintOpen] = useState(false);
  const printLapRef = useRef(null);

  const reportConfigs = {
    warga: {
      title: 'LAPORAN DATA KEPENDUDUKAN WARGA',
      headers: ['NIK', 'Nama Lengkap', 'Jenis Kelamin', 'Pekerjaan', 'Alamat', 'Status'],
      cols: ['nik', 'nama', 'jk', 'pekerjaan', 'alamat', 'statusTinggal'],
      data: warga,
    },
    keluarga: {
      title: 'LAPORAN DATA KARTU KELUARGA (KK)',
      headers: ['No. KK', 'Kepala Keluarga', 'Alamat', 'Status Rumah', 'Anggota'],
      cols: ['noKk', 'kepalaKeluarga', 'alamat', 'statusRumah', 'jumlahAnggota'],
      data: keluarga,
    },
    keuangan: {
      title: 'LAPORAN ARUS KAS KEUANGAN RT',
      headers: ['Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Nominal'],
      cols: ['tanggal', 'jenis', 'kategori', 'keterangan', 'nominal'],
      data: keuangan,
    },
    iuran: {
      title: 'LAPORAN PEMBAYARAN IURAN WARGA',
      headers: ['Keluarga', 'Periode', 'Nominal', 'Status', 'Tanggal Bayar'],
      cols: ['namaKeluarga', 'periode', 'nominal', 'status', 'tanggalBayar'],
      data: iuran,
    },
    surat: {
      title: 'LAPORAN REKAPITULASI SURAT PENGANTAR',
      headers: ['Nomor Surat', 'Pemohon', 'Jenis Surat', 'Tanggal', 'Status'],
      cols: ['nomorSurat', 'pemohon', 'jenis', 'tanggalPengajuan', 'status'],
      data: surat,
    },
    kematian: {
      title: 'LAPORAN DATA KEMATIAN WARGA',
      headers: ['Nama Warga', 'NIK', 'Tgl Meninggal', 'Tempat', 'Pelapor'],
      cols: ['namaWarga', 'nik', 'tanggalMeninggal', 'tempatMeninggal', 'namaPelapor'],
      data: kematian,
    },
  };

  const current = reportConfigs[jenisLaporan] || reportConfigs.warga;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select value={jenisLaporan} onChange={(e) => setJenisLaporan(e.target.value)} className={`${inputCls} w-auto text-xs font-bold`}>
          <option value="warga">Laporan Data Warga ({warga.length})</option>
          <option value="keluarga">Laporan Kartu Keluarga ({keluarga.length})</option>
          <option value="keuangan">Laporan Keuangan Kas RT ({keuangan.length})</option>
          <option value="iuran">Laporan Iuran Warga ({iuran.length})</option>
          <option value="surat">Laporan Surat Menyurat ({surat.length})</option>
          <option value="kematian">Laporan Data Kematian ({kematian.length})</option>
        </select>

        <div className="flex gap-2">
          <button onClick={() => { exportToCsv(`laporan-${jenisLaporan}.csv`, current.data); notify('Laporan diekspor ke CSV.', 'success'); }} className={`${btnSecondary} py-2 px-3 text-xs`}>
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button onClick={() => setPrintOpen(true)} className={`${btnPrimary} py-2 px-3.5 text-xs`}>
            <Printer className="w-3.5 h-3.5" /> Preview Cetak PDF (A4)
          </button>
        </div>
      </div>

      <div className={`${cardCls} overflow-x-auto`}>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500">
              <th className="px-4 py-3 w-10">No</th>
              {current.headers.map((h) => (
                <th key={h} className="px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {current.data.map((row, idx) => (
              <tr key={idx}>
                <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                {current.cols.map((col) => (
                  <td key={col} className="px-4 py-3">
                    {col === 'nominal' ? formatRupiah(row[col]) : String(row[col] ?? '-')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Preview Cetak PDF Format A4 Laporan */}
      <GlobalModal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        title={`Preview ${current.title} (.PDF A4)`}
        subtitle="Format Kertas A4 lengkap dengan Kop Surat & Logo resmi RT"
        maxWidth="max-w-4xl"
        footer={
          <A4PrintFooterButtons
            onClose={() => setPrintOpen(false)}
            docTitle={`${current.title.replace(/\s+/g, '-')}-A4`}
            printRef={printLapRef}
          />
        }
      >
        <div className="bg-slate-100 dark:bg-slate-950 p-3 sm:p-5 rounded-xl overflow-auto">
          <div ref={printLapRef} className="mx-auto bg-white text-slate-900 shadow-md border border-slate-200 p-6 sm:p-8 max-w-[794px]">
            <A4KopSurat settings={settings} />
            <div className="doc-title text-center my-4">
              <h3 className="text-sm font-extrabold uppercase underline">{current.title}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {settings.rtName} • {settings.kelurahan} • Dicetak pada {formatDate(new Date().toISOString().slice(0, 10))}
              </p>
            </div>
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-400 px-2 py-1.5 text-center w-8">No</th>
                  {current.headers.map((h) => (
                    <th key={h} className="border border-slate-400 px-2 py-1.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {current.data.map((row, idx) => (
                  <tr key={idx}>
                    <td className="border border-slate-400 px-2 py-1.5 text-center">{idx + 1}</td>
                    {current.cols.map((col) => (
                      <td key={col} className="border border-slate-400 px-2 py-1.5">
                        {col === 'nominal' ? formatRupiah(row[col]) : String(row[col] ?? '-')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="ttd-wrap mt-8 flex justify-end">
              <div className="ttd-box w-52 text-center text-xs">
                <p>{settings.kota}, {formatDate(new Date().toISOString().slice(0, 10))}</p>
                <p className="font-semibold">Ketua {settings.rtName}</p>
                <div className="ttd-space h-14" />
                <p className="font-bold underline">{settings.namaKetuaRt}</p>
              </div>
            </div>
          </div>
        </div>
      </GlobalModal>
    </div>
  );
}

// --- MODUL 15: AUDIT LOG (KHUSUS SUPER ADMIN) ---
function CmsAuditLog() {
  const { auditLogs, isSuperAdmin } = useSimart();
  if (!isSuperAdmin) return <SuperAdminAccessDenied featureName="modul Audit Log" />;

  return (
    <div className={`${cardCls} overflow-x-auto`}>
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500">
            <th className="px-4 py-3">Waktu</th><th className="px-4 py-3">Pengguna</th><th className="px-4 py-3">Modul</th><th className="px-4 py-3">Tindakan</th><th className="px-4 py-3">Detail</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {auditLogs.map((l) => (
            <tr key={l.id}>
              <td className="px-4 py-3 font-mono text-slate-500">{l.waktu}</td>
              <td className="px-4 py-3 font-semibold">{l.user}</td>
              <td className="px-4 py-3">{l.modul}</td>
              <td className="px-4 py-3 font-bold text-blue-600">{l.tindakan}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{l.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- MODUL 16: PENGATURAN SISTEM (KHUSUS SUPER ADMIN) ---
function CmsPengaturan() {
  const { settings, updateSettings, isSuperAdmin, notify, addLog } = useSimart();
  const [form, setForm] = useState(settings);

  if (!isSuperAdmin) return <SuperAdminAccessDenied featureName="modul Pengaturan Sistem" />;

  const handleSave = (e) => {
    e.preventDefault();
    const ok = updateSettings(form);
    if (ok) {
      addLog('Pengaturan Sistem', 'Update Konfigurasi', `Memperbarui identitas ${form.rtName}`);
      notify('Pengaturan sistem berhasil disimpan!', 'success');
    }
  };

  return (
    <form onSubmit={handleSave} className={`${cardCls} p-6 space-y-4 max-w-3xl`}>
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <h3 className="text-sm font-bold">Konfigurasi Identitas RT & Website</h3>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600"><Lock className="w-3.5 h-3.5" /> Super Admin Only</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className={labelCls}>Nama Aplikasi</label><input value={form.appName} onChange={(e) => setForm({ ...form, appName: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Nama RT / RW</label><input value={form.rtName} onChange={(e) => setForm({ ...form, rtName: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Ketua RT</label><input value={form.namaKetuaRt} onChange={(e) => setForm({ ...form, namaKetuaRt: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Format Nomor Surat</label><input value={form.formatNomorSurat} onChange={(e) => setForm({ ...form, formatNomorSurat: e.target.value })} className={inputCls} /></div>
      </div>
      <div><label className={labelCls}>Alamat Sekretariat</label><input value={form.alamatSekretariat} onChange={(e) => setForm({ ...form, alamatSekretariat: e.target.value })} className={inputCls} /></div>
      <div><label className={labelCls}>Sambutan Ketua RT (Beranda)</label><textarea rows={3} value={form.sambutanKetua} onChange={(e) => setForm({ ...form, sambutanKetua: e.target.value })} className={inputCls} /></div>
      <button type="submit" className={btnPrimary}><Check className="w-4 h-4" /> Simpan Pengaturan</button>
    </form>
  );
}

// --- CMS LAYOUT & SIDEBAR ---
function CmsLayout() {
  const {
    darkMode, setDarkMode,
    cmsPage, setCmsPage,
    setViewMode,
    authUser, isSuperAdmin, hasPermission,
    users, loginAs, logout,
    loadingPage, triggerPageTransition,
    settings, notify,
  } = useSimart();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuGroups = useMemo(() => {
    const rawGroups = [
      {
        title: 'OVERVIEW',
        items: [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard' },
          { id: 'kematian', label: 'Data Kematian', icon: UserX, perm: 'kematian' },
        ],
      },
      {
        title: 'KEPENDUDUKAN',
        items: [
          { id: 'warga', label: 'Data Warga', icon: Users, perm: 'warga' },
          { id: 'keluarga', label: 'Data Kartu Keluarga (KK)', icon: Home, perm: 'keluarga' },
          { id: 'mutasi', label: 'Mutasi Warga', icon: ArrowLeftRight, perm: 'mutasi' },
        ],
      },
      {
        title: 'ADMINISTRASI',
        items: [
          { id: 'surat', label: 'Surat Menyurat', icon: FileText, perm: 'surat' },
          { id: 'pengaduan', label: 'Pelayanan & Pengaduan', icon: MessageSquareWarning, perm: 'pengaduan' },
        ],
      },
      {
        title: 'KEUANGAN',
        items: [
          { id: 'keuangan', label: 'Keuangan RT', icon: Wallet, perm: 'keuangan' },
          { id: 'iuran', label: 'Iuran Warga', icon: Receipt, perm: 'iuran' },
        ],
      },
      {
        title: 'KEGIATAN & INFORMASI',
        items: [
          { id: 'agenda', label: 'Agenda', icon: Calendar, perm: 'agenda' },
          { id: 'pengumuman', label: 'Pengumuman', icon: Megaphone, perm: 'pengumuman' },
          { id: 'berita', label: 'Berita', icon: Newspaper, perm: 'berita' },
          { id: 'galeri', label: 'Galeri', icon: Image, perm: 'galeri' },
        ],
      },
      {
        title: 'MANAJEMEN',
        items: [
          { id: 'laporan', label: 'Laporan', icon: BarChart3, perm: 'laporan' },
          ...(isSuperAdmin
            ? [
                { id: 'pengguna', label: 'Manajemen Pengguna', icon: UserCog, superOnly: true },
                { id: 'audit', label: 'Audit Log', icon: History, superOnly: true },
                { id: 'pengaturan', label: 'Pengaturan Sistem', icon: Settings, superOnly: true },
                { id: 'about', label: 'About Aplikasi', icon: Info, superOnly: true },
              ]
            : []),
        ],
      },
    ];

    return rawGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => isSuperAdmin || (item.perm && hasPermission(item.perm))),
      }))
      .filter((g) => g.items.length > 0);
  }, [isSuperAdmin, authUser]);

  const handleSelectPage = (id) => {
    if (SUPER_ADMIN_ONLY_PAGES.includes(id) && !isSuperAdmin) {
      notify('Akses ditolak! Modul ini khusus Super Admin.', 'error');
      return;
    }
    if (!isSuperAdmin && !hasPermission(id)) {
      notify('Akses ditolak! Modul ini tidak dicentang pada Matrix Hak Akses Anda.', 'error');
      return;
    }
    triggerPageTransition(() => setCmsPage(id));
    setMobileOpen(false);
  };

  const renderModule = () => {
    if (loadingPage) return <PageSkeleton />;
    if (!isSuperAdmin && !SUPER_ADMIN_ONLY_PAGES.includes(cmsPage) && !hasPermission(cmsPage)) {
      return <SuperAdminAccessDenied featureName="modul ini (belum diizinkan di Matrix Hak Akses)" />;
    }
    switch (cmsPage) {
      case 'dashboard': return <CmsDashboard />;
      case 'kematian': return <CmsDataKematian />;
      case 'warga': return <CmsDataWarga />;
      case 'keluarga': return <CmsDataKeluarga />;
      case 'mutasi': return <CmsMutasiWarga />;
      case 'surat': return <CmsSuratMenyurat />;
      case 'pengaduan': return <CmsPengaduan />;
      case 'keuangan': return <CmsKeuanganRt />;
      case 'iuran': return <CmsIuranWarga />;
      case 'agenda': return <CmsAgenda />;
      case 'pengumuman': return <CmsPengumuman />;
      case 'berita': return <CmsBerita />;
      case 'galeri': return <CmsGaleri />;
      case 'laporan': return <CmsLaporan />;
      case 'pengguna': return isSuperAdmin ? <CmsManajemenPengguna /> : <SuperAdminAccessDenied featureName="Manajemen Pengguna" />;
      case 'audit': return isSuperAdmin ? <CmsAuditLog /> : <SuperAdminAccessDenied featureName="Audit Log" />;
      case 'pengaturan': return isSuperAdmin ? <CmsPengaturan /> : <SuperAdminAccessDenied featureName="Pengaturan Sistem" />;
      case 'about': return isSuperAdmin ? <AboutSectionCard /> : <SuperAdminAccessDenied featureName="About Aplikasi" />;
      default: return <CmsDashboard />;
    }
  };

  const allItems = menuGroups.flatMap((g) => g.items);
  const currentTitle = allItems.find((i) => i.id === cmsPage)?.label || 'Dashboard';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="text-sm font-extrabold truncate">{settings.appName}</div>
                <div className="text-[10px] text-slate-400 truncate">{settings.rtName}</div>
              </div>
            )}
          </div>
          <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:block text-slate-400 hover:text-white cursor-pointer">
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-4">
          {menuGroups.map((group) => (
            <div key={group.title}>
              {!collapsed && <p className="px-3 mb-1.5 text-[10px] font-bold tracking-wider text-slate-500">{group.title}</p>}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = cmsPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectPage(item.id)}
                      title={item.label}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        active ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-1">
          {(isSuperAdmin || hasPermission('portal_warga')) && (
            <button onClick={() => setViewMode('portal')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-blue-300 hover:bg-slate-800 cursor-pointer">
              <Users className="w-4 h-4 shrink-0" /> {!collapsed && 'Portal Warga'}
            </button>
          )}
          <button onClick={() => setViewMode('public')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer">
            <Globe className="w-4 h-4 shrink-0" /> {!collapsed && 'Website Publik'}
          </button>
          <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-950/40 cursor-pointer">
            <LogOut className="w-4 h-4 shrink-0" /> {!collapsed && 'Keluar'}
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-base font-extrabold truncate">{currentTitle}</h1>
          </div>

          <div className="flex items-center gap-2">
            {isSupabaseConfigured ? (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>{authUser?.nama}</span>
                <span className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[10px]">
                  {authUser?.role === 'Super Admin' ? 'Super Admin' : authUser?.jabatan || 'Pengguna'}
                </span>
              </div>
            ) : (
              /* Switcher Akun Demo (hanya aktif jika Supabase belum dikonfigurasi) */
              <select
                value={authUser?.id || ''}
                onChange={(e) => {
                  const target = users.find((u) => u.id === e.target.value);
                  if (target) loginAs(target);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                title="Uji Login Pengguna"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    Akun: {u.nama} ({u.role === 'Super Admin' ? 'Super Admin' : u.jabatan || 'Pengguna'})
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 flex-1">{renderModule()}</main>
      </div>
    </div>
  );
}

// ============================================================================
// 8. PORTAL WARGA
// ============================================================================

function PortalWarga() {
  const {
    isSupabaseConfigured: supaMode,
    darkMode, setDarkMode,
    portalPage, setPortalPage,
    setViewMode, authUser, isSuperAdmin, hasAnyCmsPermission, users, loginAs, logout,
    settings, warga, keluarga, surat, createSuratRecord,
    iuran, bayarIuranRecord, qrisConfig, pengumuman, agenda,
    pengaduan, createPengaduanRecord,
    submitWargaSelfData,
    notify, askConfirm, addLog,
  } = useSimart();

  const [suratForm, setSuratForm] = useState({ jenis: JENIS_SURAT_OPTIONS[0].nama, keperluan: '' });
  const [aduanForm, setAduanForm] = useState({ kategori: 'Fasilitas Umum', judul: '', isi: '' });
  const [previewSurat, setPreviewSurat] = useState(null);
  const [qrisWargaOpen, setQrisWargaOpen] = useState(false);
  const [zoomAsset, setZoomAsset] = useState(null);
  const [cropTarget, setCropTarget] = useState(null); // { field: 'wargaFoto' | 'fotoKepala', src }
  const printSuratWargaRef = useRef(null);
  const portalFotoInputRef = useRef(null);
  const kepalaFotoInputRef = useRef(null);
  const scanKkInputRef = useRef(null);

  const myProfile = warga.find((w) => w.id === authUser?.wargaId) || warga[0] || {
    id: authUser?.wargaId || '',
    nik: '',
    noKk: authUser?.noKk || '',
    nama: authUser?.nama || 'Warga',
    jk: 'Laki-laki',
    tempatLahir: '',
    tglLahir: '',
    agama: 'Islam',
    statusKawin: 'Belum Kawin',
    pendidikan: 'SMA',
    pekerjaan: '-',
    golDarah: 'O',
    telepon: '-',
    alamat: '-',
    noRumah: '',
    hubungan: 'Kepala Keluarga',
    statusTinggal: 'Tetap',
    foto: '',
    aktif: true,
    wargaLocked: false,
  };
  const myFamily = warga.filter((w) => w.noKk === myProfile.noKk);
  const myKk = keluarga.find((k) => k.noKk === myProfile.noKk);
  const isMyDataLocked = Boolean(myProfile?.wargaLocked || myKk?.wargaLocked);

  // State formulir lengkap Data Warga & Data KK (1x pengisian)
  const [wargaForm, setWargaForm] = useState(() => ({ ...myProfile }));
  const [kkForm, setKkForm] = useState(() => ({
    noKk: myKk?.noKk || myProfile.noKk || '',
    kepalaKeluarga: myKk?.kepalaKeluarga || myProfile.nama || '',
    nikKepala: myKk?.nikKepala || myProfile.nik || '',
    fotoKepala: myKk?.fotoKepala || myProfile.foto || '',
    alamat: myKk?.alamat || myProfile.alamat || '',
    rtRw: myKk?.rtRw || settings.rtName,
    statusRumah: myKk?.statusRumah || 'Milik Sendiri',
    tanggalTerdaftar: myKk?.tanggalTerdaftar || new Date().toISOString().slice(0, 10),
    scanKk: myKk?.scanKk || '',
  }));
  const [familyDraft, setFamilyDraft] = useState(() => myFamily.map((m) => ({ ...m })));
  const [newFamilyMember, setNewFamilyMember] = useState({
    nama: '',
    nik: '',
    hubungan: 'Anak',
    jk: 'Laki-laki',
    tempatLahir: '',
    tglLahir: '',
    agama: 'Islam',
    pendidikan: 'SMA',
    pekerjaan: '',
    golDarah: 'O',
  });

  // Sinkronkan form apabila data di store berubah (mis. diedit Ketua RT / Super Admin atau ganti role)
  useEffect(() => {
    setWargaForm({ ...myProfile });
    setKkForm({
      noKk: myKk?.noKk || myProfile.noKk || '',
      kepalaKeluarga: myKk?.kepalaKeluarga || myProfile.nama || '',
      nikKepala: myKk?.nikKepala || myProfile.nik || '',
      fotoKepala: myKk?.fotoKepala || myProfile.foto || '',
      alamat: myKk?.alamat || myProfile.alamat || '',
      rtRw: myKk?.rtRw || settings.rtName,
      statusRumah: myKk?.statusRumah || 'Milik Sendiri',
      tanggalTerdaftar: myKk?.tanggalTerdaftar || new Date().toISOString().slice(0, 10),
      scanKk: myKk?.scanKk || '',
    });
    setFamilyDraft(myFamily.map((m) => ({ ...m })));
  }, [myProfile.id, myProfile.wargaLocked, myKk?.id, myKk?.wargaLocked, warga.length, keluarga.length]);

  const mySurat = surat.filter((s) => s.pemohon === myProfile.nama);
  const myIuran = iuran.filter((i) => i.noKk === myProfile.noKk);
  const myAduan = pengaduan.filter((a) => a.pelapor === myProfile.nama);

  const handleAjukanSurat = (e) => {
    e.preventDefault();
    if (!suratForm.keperluan.trim()) return notify('Keperluan surat wajib diisi.', 'error');
    createSuratRecord({
      id: `SRT-${Date.now().toString().slice(-5)}`,
      nomorSurat: '-',
      wargaId: myProfile.id || '',
      pemohonUserId: authUser?.id || null,
      pemohon: myProfile.nama,
      nik: myProfile.nik || '-',
      jenis: suratForm.jenis,
      keperluan: suratForm.keperluan,
      tanggalPengajuan: new Date().toISOString().slice(0, 10),
      status: 'Menunggu',
      catatan: '',
    });
    addLog('Portal Warga', 'Ajukan Surat', `${myProfile.nama} mengajukan ${suratForm.jenis}`);
    notify('Permohonan surat berhasil diajukan!', 'success');
    setSuratForm({ ...suratForm, keperluan: '' });
  };

  const handleBayarIuran = (item) => {
    bayarIuranRecord(item);
    addLog('Portal Warga', 'Bayar Iuran', `${myProfile.nama} melunasi iuran ${item.periode}`);
    notify(`Pembayaran iuran ${item.periode} berhasil dicatat!`, 'success');
  };

  const handleKirimAduan = (e) => {
    e.preventDefault();
    if (!aduanForm.judul.trim() || !aduanForm.isi.trim()) return notify('Judul dan detail pengaduan wajib diisi.', 'error');
    createPengaduanRecord({
      id: `ADU-${Date.now().toString().slice(-5)}`,
      pelaporUserId: authUser?.id || null,
      pelapor: myProfile.nama,
      kategori: aduanForm.kategori,
      judul: aduanForm.judul,
      tanggal: new Date().toISOString().slice(0, 10),
      status: 'Menunggu',
      isi: aduanForm.isi,
      tindakLanjut: [],
    });
    notify('Pengaduan Anda berhasil dikirim.', 'success');
    setAduanForm({ kategori: 'Fasilitas Umum', judul: '', isi: '' });
  };

  const portalNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profil', label: 'Profil & Keluarga', icon: Users },
    { id: 'surat', label: 'Pengajuan Surat', icon: FileText },
    { id: 'iuran', label: 'Iuran & QRIS', icon: Receipt },
    { id: 'info', label: 'Pengumuman & Agenda', icon: Megaphone },
    { id: 'aduan', label: 'Pengaduan', icon: MessageSquareWarning },
    { id: 'akun', label: 'Pengaturan Akun', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0"><Building2 className="w-5 h-5" /></div>
          <div className="truncate">
            <div className="text-sm font-extrabold truncate">Portal Warga {settings.appName}</div>
            <div className="text-[11px] text-slate-500 truncate">{myProfile.nama} • {myProfile.alamat}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!supaMode && (
            <select
              value={authUser?.id || ''}
              onChange={(e) => {
                const target = users.find((u) => u.id === e.target.value);
                if (target) loginAs(target);
              }}
              className="hidden sm:block px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
              title="Ganti Akun Pengguna"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  Akun: {u.nama} ({u.role === 'Super Admin' ? 'Super Admin' : u.jabatan || 'Pengguna'})
                </option>
              ))}
            </select>
          )}
          {(isSuperAdmin || hasAnyCmsPermission) && (
            <button onClick={() => setViewMode('cms')} className={`${btnPrimary} py-1.5 px-3 text-xs`}>Ke CMS</button>
          )}
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setViewMode('public')} className={`${btnSecondary} py-1.5 px-3 text-xs`}>Website</button>
          <button onClick={logout} className={`${btnDanger} py-1.5 px-3 text-xs`}>Keluar</button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 space-y-1">
          {portalNav.map((n) => (
            <button
              key={n.id}
              onClick={() => setPortalPage(n.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                portalPage === n.id ? 'bg-blue-600 text-white shadow-sm' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
              }`}
            >
              <n.icon className="w-4 h-4" /> {n.label}
            </button>
          ))}
        </aside>

        <section className="lg:col-span-9 space-y-5">
          {portalPage === 'dashboard' && (
            <div className="space-y-4">
              {isMyDataLocked ? (
                <div className={`${cardCls} p-4 bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50 flex items-center justify-between gap-3`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-600 text-white shrink-0"><Lock className="w-4 h-4" /></div>
                    <div>
                      <p className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200">Data Warga & Kartu Keluarga Terkunci (1x Pengisian)</p>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-300">Data kependudukan Anda sudah terverifikasi. Perubahan hanya dapat dilakukan oleh Ketua RT atau Super Admin.</p>
                    </div>
                  </div>
                  <button onClick={() => setPortalPage('profil')} className={`${btnSecondary} py-1.5 px-3 text-xs shrink-0`}>Lihat Data</button>
                </div>
              ) : (
                <div className={`${cardCls} p-4 bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/60 flex items-center justify-between gap-3`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0"><ShieldCheck className="w-4 h-4" /></div>
                    <div>
                      <p className="text-xs font-extrabold text-blue-900 dark:text-blue-200">Lengkapi & Kunci Data Warga & Kartu Keluarga (1x Pengisian)</p>
                      <p className="text-[11px] text-blue-700 dark:text-blue-300">Pastikan seluruh biodata warga, anggota keluarga, dan scan KK sudah lengkap sebelum dikunci.</p>
                    </div>
                  </div>
                  <button onClick={() => setPortalPage('profil')} className={`${btnPrimary} py-1.5 px-3 text-xs shrink-0`}>Lengkapi Sekarang</button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`${cardCls} p-4`}><p className="text-xs text-slate-500">Anggota Keluarga</p><p className="text-2xl font-extrabold">{myFamily.length}</p></div>
                <div className={`${cardCls} p-4`}><p className="text-xs text-slate-500">Permohonan Surat</p><p className="text-2xl font-extrabold">{mySurat.length}</p></div>
                <div className={`${cardCls} p-4`}><p className="text-xs text-slate-500">Tagihan Belum Lunas</p><p className="text-2xl font-extrabold text-amber-600">{myIuran.filter((i) => i.status !== 'Lunas').length}</p></div>
              </div>
            </div>
          )}

          {portalPage === 'profil' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isMyDataLocked) {
                  notify('Data Warga & KK sudah terkunci. Hanya Ketua RT atau Super Admin yang dapat mengubahnya.', 'error');
                  return;
                }
                if (!wargaForm.nama.trim() || !wargaForm.nik.trim() || !kkForm.noKk.trim() || !kkForm.kepalaKeluarga.trim()) {
                  notify('Nama Warga, NIK, Nomor KK, dan Nama Kepala Keluarga wajib diisi.', 'error');
                  return;
                }
                askConfirm({
                  title: 'Simpan & Kunci Data Warga dan KK (1x Pengisian)',
                  message:
                    'Apakah Anda yakin seluruh Data Warga, Daftar Anggota Keluarga, dan Kartu Keluarga (KK) sudah benar? Setelah disimpan, Warga TIDAK DAPAT mengubah data ini lagi — hanya Ketua RT atau Super Admin yang dapat melakukan perubahan.',
                  confirmText: 'Ya, Simpan & Kunci Data',
                  danger: false,
                  onConfirm: () => {
                    submitWargaSelfData({
                      profileForm: wargaForm,
                      kkForm,
                      membersList: familyDraft,
                    });
                  },
                });
              }}
              className="space-y-5"
            >
              {/* Banner Status Penguncian 1x */}
              {isMyDataLocked ? (
                <div className={`${cardCls} p-4 bg-slate-100/90 dark:bg-slate-900 border-slate-300 dark:border-slate-700 flex items-start gap-3`}>
                  <div className="p-2.5 rounded-xl bg-slate-800 text-white shrink-0"><Lock className="w-4 h-4" /></div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                      Status: Data Warga & Kartu Keluarga Terkunci (Sudah Diisi 1x)
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      Sesuai ketentuan administrasi RT, Warga hanya dapat mengisi data satu kali. Apabila terdapat perubahan data kependudukan, kelahiran, atau perbaikan berkas, silakan hubungi <strong>Ketua RT</strong> atau <strong>Super Admin</strong>.
                    </p>
                  </div>
                </div>
              ) : (
                <div className={`${cardCls} p-4 bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 flex items-start gap-3`}>
                  <div className="p-2.5 rounded-xl bg-amber-500 text-white shrink-0"><AlertTriangle className="w-4 h-4" /></div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                      Perhatian: Pengisian Data Warga & KK Berlaku 1x (Satu Kali)
                    </h4>
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                      Harap lengkapi seluruh biodata warga, data Kartu Keluarga (KK), dan daftar anggota keluarga dengan teliti. Setelah Anda menekan <strong>Simpan & Kunci Data</strong>, data akan dikunci dan hanya dapat diubah oleh <strong>Ketua RT</strong> atau <strong>Super Admin</strong>.
                    </p>
                  </div>
                </div>
              )}

              {/* KARTU 1: DATA WARGA LENGKAP */}
              <div className={`${cardCls} p-5 space-y-4`}>
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold">1. Biodata Lengkap Warga</h3>
                    <p className="text-[11px] text-slate-500">Tersinkron langsung dengan database Data Warga RT</p>
                  </div>
                  <StatusBadge status={isMyDataLocked ? 'Diterbitkan' : 'Menunggu'} />
                </div>

                {/* Pas Foto 4x6 Warga */}
                <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() =>
                      setZoomAsset({
                        src: wargaForm.foto,
                        initials: (wargaForm.nama || 'WR').slice(0, 2).toUpperCase(),
                        title: `Pas Foto Warga — ${wargaForm.nama}`,
                        subtitle: `NIK: ${wargaForm.nik}`,
                      })
                    }
                    className="w-16 h-24 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 cursor-zoom-in"
                    title="Klik untuk memperbesar pas foto"
                  >
                    {wargaForm.foto ? <img src={wargaForm.foto} alt={wargaForm.nama} className="w-full h-full object-cover" /> : <Camera className="w-6 h-6" />}
                  </button>
                  <div className="space-y-1">
                    <p className="text-xs font-bold">Pas Foto Warga — Format 4x6</p>
                    <p className="text-[11px] text-slate-500">
                      {isMyDataLocked ? 'Klik foto untuk memperbesar (Zoom).' : 'Unggah pas foto 4x6 dan posisikan wajah di tengah bingkai.'}
                    </p>
                    {!isMyDataLocked && (
                      <>
                        <input
                          ref={portalFotoInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (!file.type.startsWith('image/')) return notify('Pilih file gambar JPG/PNG.', 'error');
                            const reader = new FileReader();
                            reader.onload = () => setCropTarget({ field: 'wargaFoto', src: String(reader.result) });
                            reader.readAsDataURL(file);
                            e.target.value = '';
                          }}
                          className="hidden"
                        />
                        <div className="flex flex-wrap gap-2 pt-0.5">
                          <button type="button" onClick={() => portalFotoInputRef.current?.click()} className={`${btnSecondary} py-1 px-3 text-xs`}>
                            <Upload className="w-3.5 h-3.5" /> {wargaForm.foto ? 'Ganti Foto' : 'Upload Foto'}
                          </button>
                          {wargaForm.foto && (
                            <button type="button" onClick={() => setCropTarget({ field: 'wargaFoto', src: wargaForm.foto })} className={`${btnSecondary} py-1 px-2.5 text-xs`}>
                              <Crop className="w-3.5 h-3.5" /> Atur 4x6
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className={labelCls}>NIK *</label>
                    <input disabled={isMyDataLocked} value={wargaForm.nik || ''} onChange={(e) => setWargaForm({ ...wargaForm, nik: e.target.value })} className={`${inputCls} font-mono disabled:opacity-70`} required />
                  </div>
                  <div>
                    <label className={labelCls}>Nama Lengkap *</label>
                    <input disabled={isMyDataLocked} value={wargaForm.nama || ''} onChange={(e) => setWargaForm({ ...wargaForm, nama: e.target.value })} className={`${inputCls} disabled:opacity-70`} required />
                  </div>
                  <div>
                    <label className={labelCls}>Jenis Kelamin</label>
                    <select disabled={isMyDataLocked} value={wargaForm.jk || 'Laki-laki'} onChange={(e) => setWargaForm({ ...wargaForm, jk: e.target.value })} className={`${inputCls} disabled:opacity-70`}>
                      <option>Laki-laki</option><option>Perempuan</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Tempat Lahir</label>
                    <input disabled={isMyDataLocked} value={wargaForm.tempatLahir || ''} onChange={(e) => setWargaForm({ ...wargaForm, tempatLahir: e.target.value })} className={`${inputCls} disabled:opacity-70`} />
                  </div>
                  <div>
                    <label className={labelCls}>Tanggal Lahir</label>
                    <input disabled={isMyDataLocked} type="date" value={wargaForm.tglLahir || ''} onChange={(e) => setWargaForm({ ...wargaForm, tglLahir: e.target.value })} className={`${inputCls} disabled:opacity-70`} />
                  </div>
                  <div>
                    <label className={labelCls}>Agama</label>
                    <select disabled={isMyDataLocked} value={wargaForm.agama || 'Islam'} onChange={(e) => setWargaForm({ ...wargaForm, agama: e.target.value })} className={`${inputCls} disabled:opacity-70`}>
                      <option>Islam</option><option>Kristen</option><option>Katolik</option><option>Hindu</option><option>Buddha</option><option>Konghucu</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Status Perkawinan</label>
                    <select disabled={isMyDataLocked} value={wargaForm.statusKawin || 'Belum Kawin'} onChange={(e) => setWargaForm({ ...wargaForm, statusKawin: e.target.value })} className={`${inputCls} disabled:opacity-70`}>
                      <option>Belum Kawin</option><option>Kawin</option><option>Cerai Hidup</option><option>Cerai Mati</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Pendidikan Terakhir</label>
                    <select disabled={isMyDataLocked} value={wargaForm.pendidikan || 'SMA'} onChange={(e) => setWargaForm({ ...wargaForm, pendidikan: e.target.value })} className={`${inputCls} disabled:opacity-70`}>
                      <option>SD</option><option>SMP</option><option>SMA</option><option>D3</option><option>S1</option><option>S2</option><option>S3</option><option>Belum Sekolah</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Pekerjaan</label>
                    <input disabled={isMyDataLocked} value={wargaForm.pekerjaan || ''} onChange={(e) => setWargaForm({ ...wargaForm, pekerjaan: e.target.value })} className={`${inputCls} disabled:opacity-70`} />
                  </div>
                  <div>
                    <label className={labelCls}>Golongan Darah</label>
                    <select disabled={isMyDataLocked} value={wargaForm.golDarah || 'O'} onChange={(e) => setWargaForm({ ...wargaForm, golDarah: e.target.value })} className={`${inputCls} disabled:opacity-70`}>
                      <option>A</option><option>B</option><option>AB</option><option>O</option><option>Tidak Tahu</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Nomor HP / WhatsApp</label>
                    <input disabled={isMyDataLocked} value={wargaForm.telepon || ''} onChange={(e) => setWargaForm({ ...wargaForm, telepon: e.target.value })} className={`${inputCls} disabled:opacity-70`} />
                  </div>
                  <div>
                    <label className={labelCls}>Nomor Rumah</label>
                    <input disabled={isMyDataLocked} value={wargaForm.noRumah || ''} onChange={(e) => setWargaForm({ ...wargaForm, noRumah: e.target.value })} className={`${inputCls} disabled:opacity-70`} />
                  </div>
                  <div>
                    <label className={labelCls}>Hubungan Dalam Keluarga</label>
                    <select disabled={isMyDataLocked} value={wargaForm.hubungan || 'Kepala Keluarga'} onChange={(e) => setWargaForm({ ...wargaForm, hubungan: e.target.value })} className={`${inputCls} disabled:opacity-70`}>
                      <option>Kepala Keluarga</option><option>Istri</option><option>Anak</option><option>Orang Tua</option><option>Famili Lain</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Status Kependudukan</label>
                    <select disabled={isMyDataLocked} value={wargaForm.statusTinggal || 'Tetap'} onChange={(e) => setWargaForm({ ...wargaForm, statusTinggal: e.target.value })} className={`${inputCls} disabled:opacity-70`}>
                      <option>Tetap</option><option>Kontrak</option><option>Sementara</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* KARTU 2: DATA KARTU KELUARGA (KK) & ANGGOTA KELUARGA */}
              <div className={`${cardCls} p-5 space-y-4`}>
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold">2. Data Kartu Keluarga (KK) & Daftar Anggota</h3>
                    <p className="text-[11px] text-slate-500">Tersinkron langsung dengan modul Data Kartu Keluarga (KK) RT</p>
                  </div>
                  <span className="text-xs font-bold text-blue-600">{familyDraft.length} Anggota</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className={labelCls}>Nomor Kartu Keluarga (KK) *</label>
                    <input disabled={isMyDataLocked} value={kkForm.noKk || ''} onChange={(e) => setKkForm({ ...kkForm, noKk: e.target.value })} className={`${inputCls} font-mono disabled:opacity-70`} required />
                  </div>
                  <div>
                    <label className={labelCls}>Nama Kepala Keluarga *</label>
                    <input disabled={isMyDataLocked} value={kkForm.kepalaKeluarga || ''} onChange={(e) => setKkForm({ ...kkForm, kepalaKeluarga: e.target.value })} className={`${inputCls} disabled:opacity-70`} required />
                  </div>
                  <div>
                    <label className={labelCls}>NIK Kepala Keluarga *</label>
                    <input disabled={isMyDataLocked} value={kkForm.nikKepala || ''} onChange={(e) => setKkForm({ ...kkForm, nikKepala: e.target.value })} className={`${inputCls} font-mono disabled:opacity-70`} required />
                  </div>
                  <div>
                    <label className={labelCls}>RT / RW</label>
                    <input disabled={isMyDataLocked} value={kkForm.rtRw || ''} onChange={(e) => setKkForm({ ...kkForm, rtRw: e.target.value })} className={`${inputCls} disabled:opacity-70`} />
                  </div>
                  <div>
                    <label className={labelCls}>Status Kepemilikan Rumah</label>
                    <select disabled={isMyDataLocked} value={kkForm.statusRumah || 'Milik Sendiri'} onChange={(e) => setKkForm({ ...kkForm, statusRumah: e.target.value })} className={`${inputCls} disabled:opacity-70`}>
                      <option>Milik Sendiri</option><option>Kontrak</option><option>Dinas</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Tanggal Terdaftar</label>
                    <input disabled={isMyDataLocked} type="date" value={kkForm.tanggalTerdaftar || ''} onChange={(e) => setKkForm({ ...kkForm, tanggalTerdaftar: e.target.value })} className={`${inputCls} disabled:opacity-70`} />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className={labelCls}>Alamat Lengkap Kartu Keluarga *</label>
                    <input disabled={isMyDataLocked} value={kkForm.alamat || ''} onChange={(e) => setKkForm({ ...kkForm, alamat: e.target.value })} className={`${inputCls} disabled:opacity-70`} required />
                  </div>
                </div>

                {/* Upload / Preview Foto Scan KK */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold">Foto / Scan Dokumen Kartu Keluarga (KK)</p>
                    {!isMyDataLocked && (
                      <>
                        <input
                          ref={scanKkInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (!file.type.startsWith('image/')) return notify('Pilih file gambar JPG/PNG.', 'error');
                            const reader = new FileReader();
                            reader.onload = () => {
                              setKkForm((prev) => ({ ...prev, scanKk: String(reader.result) }));
                              notify('Scan Kartu Keluarga berhasil dimuat.', 'info');
                            };
                            reader.readAsDataURL(file);
                          }}
                          className="hidden"
                        />
                        <button type="button" onClick={() => scanKkInputRef.current?.click()} className={`${btnSecondary} py-1 px-3 text-xs`}>
                          <Upload className="w-3.5 h-3.5" /> {kkForm.scanKk ? 'Ganti Scan KK' : 'Upload Scan KK'}
                        </button>
                      </>
                    )}
                  </div>
                  {kkForm.scanKk ? (
                    <img
                      src={kkForm.scanKk}
                      alt="Scan Kartu Keluarga"
                      onClick={() =>
                        setZoomAsset({
                          src: kkForm.scanKk,
                          title: `Scan Kartu Keluarga — ${kkForm.kepalaKeluarga}`,
                          subtitle: `No. KK: ${kkForm.noKk}`,
                          pdfTitle: `Scan-KK-${kkForm.noKk}`,
                          pdfHeaderTitle: 'SALINAN ARSIP SCAN KARTU KELUARGA (KK)',
                          pdfMeta: {
                            noKk: kkForm.noKk,
                            kepalaKeluarga: kkForm.kepalaKeluarga,
                            alamat: `${kkForm.alamat} (${kkForm.rtRw})`,
                          },
                        })
                      }
                      className="w-full max-h-48 object-contain rounded-lg border border-slate-200 bg-white cursor-zoom-in"
                    />
                  ) : (
                    <p className="text-[11px] text-slate-500">Belum ada foto/scan KK diunggah.</p>
                  )}
                </div>

                {/* Daftar Anggota Keluarga Lengkap */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold">Daftar Anggota Keluarga</p>
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                          <th className="px-3 py-2">Nama Lengkap</th>
                          <th className="px-3 py-2">NIK</th>
                          <th className="px-3 py-2">Hubungan</th>
                          <th className="px-3 py-2">JK / TTL</th>
                          <th className="px-3 py-2">Pendidikan / Pekerjaan</th>
                          {!isMyDataLocked && <th className="px-3 py-2 text-right">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {familyDraft.map((m, idx) => {
                          const displayRow = m.id === myProfile.id ? { ...m, ...wargaForm } : m;
                          return (
                            <tr key={m.id || idx}>
                              <td className="px-3 py-2 font-bold">{displayRow.nama}</td>
                              <td className="px-3 py-2 font-mono text-slate-500">{displayRow.nik || '-'}</td>
                              <td className="px-3 py-2">{displayRow.hubungan}</td>
                              <td className="px-3 py-2">{displayRow.jk} • {displayRow.tempatLahir || '-'}, {formatDate(displayRow.tglLahir)}</td>
                              <td className="px-3 py-2">{displayRow.pendidikan || '-'} • {displayRow.pekerjaan || '-'}</td>
                              {!isMyDataLocked && (
                                <td className="px-3 py-2 text-right">
                                  {m.id !== myProfile.id ? (
                                    <button
                                      type="button"
                                      onClick={() => setFamilyDraft((prev) => prev.filter((_, i) => i !== idx))}
                                      className="text-red-600 hover:underline font-semibold text-[11px] cursor-pointer"
                                    >
                                      Hapus
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-slate-400">Akun Utama</span>
                                  )}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Form Tambah Anggota Keluarga (Hanya saat belum dikunci) */}
                  {!isMyDataLocked && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                      <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200">Tambah Anggota Keluarga Baru ke Kartu Keluarga</p>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          value={newFamilyMember.nama}
                          onChange={(e) => setNewFamilyMember({ ...newFamilyMember, nama: e.target.value })}
                          placeholder="Nama lengkap anggota"
                          className={`${inputCls} py-1.5 text-xs`}
                        />
                        <input
                          value={newFamilyMember.nik}
                          onChange={(e) => setNewFamilyMember({ ...newFamilyMember, nik: e.target.value })}
                          placeholder="16 digit NIK"
                          className={`${inputCls} py-1.5 text-xs font-mono`}
                        />
                        <select
                          value={newFamilyMember.hubungan}
                          onChange={(e) => setNewFamilyMember({ ...newFamilyMember, hubungan: e.target.value })}
                          className={`${inputCls} py-1.5 text-xs`}
                        >
                          <option>Istri</option><option>Anak</option><option>Orang Tua</option><option>Famili Lain</option>
                        </select>
                        <select
                          value={newFamilyMember.jk}
                          onChange={(e) => setNewFamilyMember({ ...newFamilyMember, jk: e.target.value })}
                          className={`${inputCls} py-1.5 text-xs`}
                        >
                          <option>Laki-laki</option><option>Perempuan</option>
                        </select>
                        <input
                          value={newFamilyMember.tempatLahir}
                          onChange={(e) => setNewFamilyMember({ ...newFamilyMember, tempatLahir: e.target.value })}
                          placeholder="Tempat lahir"
                          className={`${inputCls} py-1.5 text-xs`}
                        />
                        <input
                          type="date"
                          value={newFamilyMember.tglLahir}
                          onChange={(e) => setNewFamilyMember({ ...newFamilyMember, tglLahir: e.target.value })}
                          className={`${inputCls} py-1.5 text-xs`}
                        />
                        <input
                          value={newFamilyMember.pekerjaan}
                          onChange={(e) => setNewFamilyMember({ ...newFamilyMember, pekerjaan: e.target.value })}
                          placeholder="Pekerjaan / Pelajar"
                          className={`${inputCls} py-1.5 text-xs`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newFamilyMember.nama.trim() || !newFamilyMember.nik.trim()) {
                              notify('Nama dan NIK anggota keluarga wajib diisi.', 'error');
                              return;
                            }
                            setFamilyDraft((prev) => [
                              ...prev,
                              { ...newFamilyMember, id: `WRG-NEW-${Date.now().toString().slice(-3)}`, aktif: true },
                            ]);
                            setNewFamilyMember({
                              nama: '',
                              nik: '',
                              hubungan: 'Anak',
                              jk: 'Laki-laki',
                              tempatLahir: '',
                              tglLahir: '',
                              agama: 'Islam',
                              pendidikan: 'SMA',
                              pekerjaan: '',
                              golDarah: 'O',
                            });
                            notify('Anggota keluarga ditambahkan ke daftar sementara. Klik Simpan & Kunci Data di bawah.', 'info');
                          }}
                          className={`${btnPrimary} py-1.5 px-3 text-xs`}
                        >
                          <Plus className="w-3.5 h-3.5" /> Tambah Anggota
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tombol Simpan & Kunci (1x Pengisian) */}
                {!isMyDataLocked && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500">
                      * Setelah dikunci, perubahan hanya dapat dilakukan oleh Ketua RT atau Super Admin.
                    </span>
                    <button type="submit" className={btnPrimary}>
                      <Lock className="w-4 h-4" /> Simpan & Kunci Data Warga & KK (1x)
                    </button>
                  </div>
                )}
              </div>
            </form>
          )}

          {portalPage === 'surat' && (
            <div className="space-y-5">
              <form onSubmit={handleAjukanSurat} className={`${cardCls} p-5 space-y-3`}>
                <h3 className="text-sm font-extrabold">Ajukan Surat Pengantar Online</h3>
                <div>
                  <label className={labelCls}>Jenis Surat Pengantar</label>
                  <select value={suratForm.jenis} onChange={(e) => setSuratForm({ ...suratForm, jenis: e.target.value })} className={inputCls}>
                    {JENIS_SURAT_OPTIONS.map((j) => (
                      <option key={j.kode} value={j.nama}>{j.nama}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Keperluan Surat *</label>
                  <textarea rows={2} value={suratForm.keperluan} onChange={(e) => setSuratForm({ ...suratForm, keperluan: e.target.value })} placeholder="Jelaskan keperluan pengajuan surat..." className={inputCls} required />
                </div>
                <button type="submit" className={btnPrimary}><Send className="w-4 h-4" /> Kirim Permohonan</button>
              </form>

              <div className={`${cardCls} overflow-x-auto`}>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                      <th className="px-4 py-3">Jenis Surat</th>
                      <th className="px-4 py-3">Tanggal</th>
                      <th className="px-4 py-3">Nomor</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Cetak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {mySurat.map((s) => (
                      <tr key={s.id}>
                        <td className="px-4 py-3 font-bold">{s.jenis}</td>
                        <td className="px-4 py-3">{formatDate(s.tanggalPengajuan)}</td>
                        <td className="px-4 py-3 font-mono">{s.nomorSurat}</td>
                        <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => setPreviewSurat(s)} className={`${btnSecondary} py-1 px-2.5 text-xs`}>
                            <Printer className="w-3.5 h-3.5" /> PDF A4
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {portalPage === 'iuran' && (
            <div className="space-y-4">
              <div className={`${cardCls} p-4 flex flex-wrap items-center justify-between gap-3`}>
                <div>
                  <h3 className="text-sm font-extrabold">Tagihan Iuran Keluarga ({myProfile.noKk})</h3>
                  <p className="text-xs text-slate-500">Bayar praktis melalui QRIS resmi {settings.rtName}</p>
                </div>
                <button onClick={() => setQrisWargaOpen(true)} className={btnPrimary}>
                  <QrCode className="w-4 h-4" /> Tampilkan QRIS RT
                </button>
              </div>
              <div className={`${cardCls} overflow-x-auto`}>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                      <th className="px-4 py-3">Periode</th>
                      <th className="px-4 py-3">Jenis Iuran</th>
                      <th className="px-4 py-3">Nominal</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {myIuran.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 font-bold">{item.periode}</td>
                        <td className="px-4 py-3">{item.jenisIuran}</td>
                        <td className="px-4 py-3 font-bold">{formatRupiah(item.nominal)}</td>
                        <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                        <td className="px-4 py-3 text-right">
                          {item.status !== 'Lunas' ? (
                            <button onClick={() => handleBayarIuran(item)} className={`${btnPrimary} py-1 px-3 text-xs`}>
                              Bayar Demo
                            </button>
                          ) : (
                            <span className="text-slate-400 font-mono">{item.tanggalBayar}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {portalPage === 'info' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold">Pengumuman Resmi</h3>
                {pengumuman.filter((p) => p.status === 'Publikasi').map((p) => (
                  <div key={p.id} className={`${cardCls} p-4 space-y-1`}>
                    <span className="text-[11px] font-bold text-blue-600">{p.kategori} • {formatDate(p.tanggal)}</span>
                    <h4 className="text-xs font-extrabold">{p.judul}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{p.isi}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold">Agenda Lingkungan</h3>
                {agenda.map((a) => (
                  <div key={a.id} className={`${cardCls} p-4 space-y-1`}>
                    <div className="flex justify-between"><StatusBadge status={a.status} /><span className="text-[11px] text-slate-500">{formatDate(a.tanggal)}</span></div>
                    <h4 className="text-xs font-extrabold pt-1">{a.judul}</h4>
                    <p className="text-xs text-slate-500">{a.waktu} • {a.lokasi}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {portalPage === 'aduan' && (
            <div className="space-y-4">
              <form onSubmit={handleKirimAduan} className={`${cardCls} p-5 space-y-3`}>
                <h3 className="text-sm font-extrabold">Kirim Pengaduan / Aspirasi Warga</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Kategori</label>
                    <select value={aduanForm.kategori} onChange={(e) => setAduanForm({ ...aduanForm, kategori: e.target.value })} className={inputCls}>
                      <option>Fasilitas Umum</option><option>Kebersihan</option><option>Keamanan</option><option>Sosial</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Judul Laporan *</label>
                    <input value={aduanForm.judul} onChange={(e) => setAduanForm({ ...aduanForm, judul: e.target.value })} className={inputCls} required />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Detail Pengaduan *</label>
                  <textarea rows={2} value={aduanForm.isi} onChange={(e) => setAduanForm({ ...aduanForm, isi: e.target.value })} className={inputCls} required />
                </div>
                <button type="submit" className={btnPrimary}><Send className="w-4 h-4" /> Kirim Pengaduan</button>
              </form>

              <div className="space-y-3">
                {myAduan.map((a) => (
                  <div key={a.id} className={`${cardCls} p-4 space-y-1.5`}>
                    <div className="flex justify-between text-xs"><span className="font-bold text-blue-600">{a.kategori}</span><StatusBadge status={a.status} /></div>
                    <h4 className="text-xs font-extrabold">{a.judul}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{a.isi}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {portalPage === 'akun' && (
            <div className={`${cardCls} p-5 space-y-4 max-w-xl`}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Informasi Akun & Status Penguncian Data</h3>
                <StatusBadge status={isMyDataLocked ? 'Diterbitkan' : 'Menunggu'} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className={labelCls}>Nama Lengkap</label>
                  <input value={myProfile.nama} disabled className={`${inputCls} opacity-75`} />
                </div>
                <div>
                  <label className={labelCls}>NIK</label>
                  <input value={myProfile.nik} disabled className={`${inputCls} font-mono opacity-75`} />
                </div>
                <div>
                  <label className={labelCls}>Nomor KK</label>
                  <input value={myProfile.noKk} disabled className={`${inputCls} font-mono opacity-75`} />
                </div>
                <div>
                  <label className={labelCls}>Nomor HP / WhatsApp</label>
                  <input value={myProfile.telepon || '-'} disabled className={`${inputCls} opacity-75`} />
                </div>
                <div>
                  <label className={labelCls}>Pekerjaan</label>
                  <input value={myProfile.pekerjaan || '-'} disabled className={`${inputCls} opacity-75`} />
                </div>
                <div>
                  <label className={labelCls}>Status Pengisian Data</label>
                  <input
                    value={isMyDataLocked ? 'Terkunci (Sudah Diisi 1x)' : 'Terbuka (Dapat Diisi 1x)'}
                    disabled
                    className={`${inputCls} opacity-75 font-semibold`}
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {isMyDataLocked
                  ? 'Data kependudukan Anda sudah dikunci. Untuk perubahan biodata atau Kartu Keluarga, hubungi Ketua RT atau Super Admin.'
                  : 'Silakan buka menu "Profil & Keluarga" untuk melengkapi dan mengunci Data Warga & Kartu Keluarga Anda (1x pengisian).'}
              </p>
              <button type="button" onClick={() => setPortalPage('profil')} className={btnPrimary}>
                <Users className="w-4 h-4" /> Buka Data Warga & Kartu Keluarga
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Modal Zoom Pas Foto / Scan KK di Portal Warga */}
      <PhotoZoomModal
        photo={zoomAsset}
        title={zoomAsset?.title}
        subtitle={zoomAsset?.subtitle}
        onClose={() => setZoomAsset(null)}
      />

      {/* Modal Atur Posisi Pas Foto 4x6 Warga (Portal Warga) */}
      <PhotoCrop4x6Modal
        src={cropTarget?.src}
        title="Atur Posisi Pas Foto Anda (Format 4x6)"
        onCancel={() => setCropTarget(null)}
        onConfirm={(cropped) => {
          setWargaForm((prev) => ({ ...prev, foto: cropped }));
          if (wargaForm.hubungan === 'Kepala Keluarga' || wargaForm.nik === kkForm.nikKepala) {
            setKkForm((prev) => ({ ...prev, fotoKepala: cropped }));
          }
          setCropTarget(null);
          notify('Pas foto 4x6 diterapkan. Jangan lupa klik Simpan & Kunci Data (1x).', 'info');
        }}
      />

      {/* Modal Preview Surat Warga Format A4 */}
      <GlobalModal
        open={Boolean(previewSurat)}
        onClose={() => setPreviewSurat(null)}
        title="Surat Pengantar Resmi (.PDF A4)"
        subtitle="Format Kertas A4 lengkap dengan Kop Surat & Logo resmi RT"
        maxWidth="max-w-3xl"
        footer={
          <A4PrintFooterButtons
            onClose={() => setPreviewSurat(null)}
            docTitle={`Surat-${previewSurat?.pemohon || 'Warga'}`}
            printRef={printSuratWargaRef}
          />
        }
      >
        {previewSurat && (() => {
          const meta = JENIS_SURAT_OPTIONS.find((j) => j.nama === previewSurat.jenis) || JENIS_SURAT_OPTIONS[0];
          return (
            <div className="bg-slate-100 dark:bg-slate-950 p-3 sm:p-5 rounded-xl overflow-auto">
              <div ref={printSuratWargaRef} className="mx-auto bg-white text-slate-900 shadow-md border border-slate-200 p-6 sm:p-10 max-w-[794px] text-xs leading-relaxed">
                <A4KopSurat settings={settings} />
                <div className="doc-title text-center my-5">
                  <h3 className="text-sm font-extrabold uppercase underline">{previewSurat.jenis}</h3>
                  <p className="text-[11px] font-mono mt-0.5">Nomor: {previewSurat.nomorSurat}</p>
                </div>
                <p className="mb-3">
                  Yang bertanda tangan di bawah ini Ketua {settings.rtName}, {settings.kelurahan}, {settings.kecamatan}, {settings.kota}, menerangkan bahwa:
                </p>
                <div className="pl-4 space-y-1.5 mb-4">
                  <div className="flex"><span className="w-40 text-slate-600">Nama Lengkap</span><span>: <strong>{myProfile.nama}</strong></span></div>
                  <div className="flex"><span className="w-40 text-slate-600">NIK</span><span className="font-mono">: {myProfile.nik}</span></div>
                  <div className="flex"><span className="w-40 text-slate-600">Nomor KK</span><span className="font-mono">: {myProfile.noKk}</span></div>
                  <div className="flex"><span className="w-40 text-slate-600">Alamat Domisili</span><span>: {myProfile.alamat} No. {myProfile.noRumah}</span></div>
                </div>
                <p className="mb-2">
                  Surat pengantar ini diberikan untuk {meta.perihalDefault}, dengan keperluan:
                </p>
                <div className="p-3 rounded border border-slate-300 bg-slate-50 font-semibold mb-4">
                  "{previewSurat.keperluan}"
                </div>
                <p className="mb-6">Demikian surat pengantar ini dibuat agar dapat dipergunakan sebagaimana mestinya.</p>
                <div className="ttd-wrap mt-8 flex justify-end">
                  <div className="ttd-box w-56 text-center">
                    <p>{settings.kota}, {formatDate(previewSurat.tanggalPengajuan)}</p>
                    <p className="font-semibold">Ketua {settings.rtName}</p>
                    <div className="ttd-space h-16" />
                    <p className="font-bold underline">{settings.namaKetuaRt}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </GlobalModal>

      {/* Modal QRIS Warga */}
      <GlobalModal open={qrisWargaOpen} onClose={() => setQrisWargaOpen(false)} title="Scan QRIS Pembayaran Iuran" subtitle={qrisConfig.merchantName} maxWidth="max-w-sm">
        <div className="text-center space-y-3">
          <div className="w-56 h-56 mx-auto bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center">
            {qrisConfig.imageUrl ? (
              <img src={qrisConfig.imageUrl} alt="QRIS Iuran" className="w-full h-full object-contain" />
            ) : (
              <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900">
                <rect x="4" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="12" y="12" width="12" height="12" fill="currentColor" />
                <rect x="68" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="76" y="12" width="12" height="12" fill="currentColor" />
                <rect x="4" y="68" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="12" y="76" width="12" height="12" fill="currentColor" />
                <rect x="42" y="10" width="10" height="10" fill="currentColor" />
                <rect x="42" y="30" width="16" height="16" fill="currentColor" />
                <rect x="64" y="44" width="12" height="12" fill="currentColor" />
                <rect x="44" y="56" width="14" height="14" fill="currentColor" />
                <rect x="66" y="68" width="10" height="10" fill="currentColor" />
                <rect x="82" y="66" width="12" height="26" fill="currentColor" />
                <rect x="44" y="80" width="18" height="12" fill="currentColor" />
              </svg>
            )}
          </div>
          <p className="text-xs font-mono text-slate-500">NMID: {qrisConfig.nmid}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300">{qrisConfig.keterangan}</p>
        </div>
      </GlobalModal>
    </div>
  );
}

// ============================================================================
// 9. ROOT APP SHELL
// ============================================================================

function SimartRoot() {
  const { darkMode, viewMode, authReady } = useSimart();
  useEffect(() => {
    ensurePdfLibraries().catch(() => {});
  }, []);
  if (!authReady) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
          <div className="w-full max-w-md space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto animate-pulse">
              <Building2 className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Memuat sesi SIMART...</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={darkMode ? 'dark' : ''}>
      {viewMode === 'public' && <PublicWebsite />}
      {viewMode === 'cms' && <CmsLayout />}
      {viewMode === 'portal' && <PortalWarga />}
      <ToastContainer />
      <ConfirmDialog />
    </div>
  );
}

export default function App() {
  return (
    <SimartProvider>
      <SimartRoot />
    </SimartProvider>
  );
}