import { supabase, isSupabaseConfigured, createIsolatedAuthClient } from '../lib/supabase';
import {
  ALLOWED_DOC_TYPES,
  ALLOWED_IMAGE_TYPES,
  deleteFromSimartStorage,
  isDataUrl,
  resolveSignedUrlsBatch,
  resolveStorageUrl,
  sanitizeFilename,
  uploadToSimartStorage,
} from './storageService';

// Helper tanggal aman untuk Postgres ('' -> null)
const toPgDate = (val?: string | null) => (!val || val === '-' ? null : val);

// ============================================================================
// MAPPERS: POSTGRES (SNAKE_CASE) <-> UI STATE (CAMELCASE)
// ============================================================================

export function mapSettingsFromDb(row: any, pengurusRows: any[]) {
  if (!row) return null;
  return {
    appName: row.app_name,
    tagline: row.tagline,
    rtName: row.rt_name,
    kelurahan: row.kelurahan,
    kecamatan: row.kecamatan,
    kota: row.kota,
    alamatSekretariat: row.alamat_sekretariat,
    telepon: row.telepon,
    whatsapp: row.whatsapp,
    email: row.email,
    jamLayanan: row.jam_layanan,
    namaKetuaRt: row.nama_ketua_rt,
    sambutanKetua: row.sambutan_ketua,
    visi: row.visi,
    misi: Array.isArray(row.misi) ? row.misi : [],
    formatNomorSurat: row.format_nomor_surat,
    pengurus: (pengurusRows || []).map((p) => ({
      id: p.id,
      nama: p.nama,
      jabatan: p.jabatan,
      periode: p.periode,
      kontak: p.kontak,
    })),
  };
}

export function mapAboutFromDb(row: any, photoUrl = '') {
  if (!row) return null;
  return {
    appVersion: row.app_version,
    releaseYear: row.release_year,
    aboutAppTitle: row.about_app_title,
    aboutAppDescription: row.about_app_description,
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    programmerName: row.programmer_name,
    programmerRole: row.programmer_role,
    programmerBio: row.programmer_bio,
    programmerLocation: row.programmer_location,
    programmerEmail: row.programmer_email,
    programmerGithub: row.programmer_github,
    programmerPhoto: photoUrl || '',
    programmerPhotoPath: row.programmer_photo_path || '',
  };
}

export function mapWargaFromDb(row: any, signedUrls: Record<string, string>) {
  return {
    id: row.id,
    keluargaId: row.keluarga_id || '',
    nik: row.nik,
    noKk: row.no_kk,
    nama: row.nama,
    jk: row.jk,
    tempatLahir: row.tempat_lahir || '',
    tglLahir: row.tgl_lahir || '',
    agama: row.agama || 'Islam',
    statusKawin: row.status_kawin || 'Belum Kawin',
    pendidikan: row.pendidikan || 'SMA',
    pekerjaan: row.pekerjaan || '-',
    golDarah: row.gol_darah || 'O',
    telepon: row.telepon || '-',
    alamat: row.alamat || '',
    noRumah: row.no_rumah || '',
    hubungan: row.hubungan || 'Anggota Keluarga',
    statusTinggal: row.status_tinggal || 'Tetap',
    foto: row.foto_path ? signedUrls[row.foto_path] || '' : '',
    fotoPath: row.foto_path || '',
    aktif: Boolean(row.aktif),
    wargaLocked: Boolean(row.warga_locked),
  };
}

export function mapKeluargaFromDb(row: any, signedUrls: Record<string, string>) {
  return {
    id: row.id,
    noKk: row.no_kk,
    kepalaKeluarga: row.kepala_keluarga,
    nikKepala: row.nik_kepala,
    fotoKepala: row.foto_kepala_path ? signedUrls[row.foto_kepala_path] || '' : '',
    fotoKepalaPath: row.foto_kepala_path || '',
    alamat: row.alamat,
    rtRw: row.rt_rw,
    statusRumah: row.status_rumah,
    jumlahAnggota: row.jumlah_anggota,
    tanggalTerdaftar: row.tanggal_terdaftar || '',
    scanKk: row.scan_kk_path ? signedUrls[row.scan_kk_path] || '' : '',
    scanKkPath: row.scan_kk_path || '',
    wargaLocked: Boolean(row.warga_locked),
  };
}

export function mapKematianFromDb(row: any, signedUrls: Record<string, string>) {
  return {
    id: row.id,
    wargaId: row.warga_id || '',
    keluargaId: row.keluarga_id || '',
    noKk: row.no_kk || '',
    namaWarga: row.nama_warga,
    nik: row.nik,
    tanggalMeninggal: row.tanggal_meninggal,
    tempatMeninggal: row.tempat_meninggal,
    penyebab: row.penyebab || '',
    namaPelapor: row.nama_pelapor,
    suratKematian: row.surat_kematian_path ? signedUrls[row.surat_kematian_path] || '' : '',
    suratKematianPath: row.surat_kematian_path || '',
    suratKematianNama: row.surat_kematian_nama || '',
  };
}

export function mapMutasiFromDb(row: any) {
  return {
    id: row.id,
    wargaId: row.warga_id || '',
    tanggal: row.tanggal,
    nama: row.nama,
    jenis: row.jenis,
    alamatAsal: row.alamat_asal || '',
    alamatTujuan: row.alamat_tujuan || '',
    keterangan: row.keterangan || '',
  };
}

export function mapSuratFromDb(row: any) {
  return {
    id: row.id,
    nomorSurat: row.nomor_surat || '-',
    wargaId: row.warga_id || '',
    pemohonUserId: row.pemohon_user_id || null,
    pemohon: row.pemohon,
    nik: row.nik,
    jenis: row.jenis,
    keperluan: row.keperluan,
    tanggalPengajuan: row.tanggal_pengajuan,
    status: row.status,
    catatan: row.catatan || '',
  };
}

export function mapKeuanganFromDb(row: any, signedUrls: Record<string, string>) {
  return {
    id: row.id,
    tanggal: row.tanggal,
    jenis: row.jenis,
    kategori: row.kategori,
    nominal: Number(row.nominal || 0),
    keterangan: row.keterangan || '',
    bukti: row.bukti_nama || '',
    buktiPath: row.bukti_path || '',
    buktiUrl: row.bukti_path ? signedUrls[row.bukti_path] || '' : '',
  };
}

export function mapIuranFromDb(row: any) {
  return {
    id: row.id,
    keluargaId: row.keluarga_id || '',
    noKk: row.no_kk,
    namaKeluarga: row.nama_keluarga,
    jenisIuran: row.jenis_iuran,
    periode: row.periode,
    nominal: Number(row.nominal || 0),
    status: row.status,
    tanggalBayar: row.tanggal_bayar || '-',
  };
}

export function mapQrisFromDb(row: any, imageUrl = '') {
  if (!row) return null;
  return {
    merchantName: row.merchant_name,
    nmid: row.nmid,
    nominalDefault: Number(row.nominal_default || 75000),
    keterangan: row.keterangan || '',
    imageUrl: imageUrl || '',
    imagePath: row.image_path || '',
    isActive: Boolean(row.is_active),
    updatedAt: row.updated_at ? String(row.updated_at).slice(0, 10) : '',
  };
}

export function mapAgendaFromDb(row: any) {
  return {
    id: row.id,
    judul: row.judul,
    tanggal: row.tanggal,
    waktu: row.waktu || '',
    lokasi: row.lokasi,
    penanggungJawab: row.penanggung_jawab || '',
    status: row.status,
    deskripsi: row.deskripsi || '',
  };
}

export function mapPengumumanFromDb(row: any) {
  return {
    id: row.id,
    judul: row.judul,
    kategori: row.kategori,
    tanggal: row.tanggal,
    status: row.status,
    isi: row.isi,
  };
}

export function mapBeritaFromDb(row: any, publicUrls: Record<string, string>) {
  return {
    id: row.id,
    judul: row.judul,
    kategori: row.kategori,
    penulis: row.penulis,
    tanggal: row.tanggal,
    status: row.status,
    ringkasan: row.ringkasan || '',
    isi: row.isi || '',
    warnaCover: row.warna_cover || 'from-blue-600 to-indigo-700',
    imagePath: row.image_path || '',
    imageUrl: row.image_path ? publicUrls[row.image_path] || '' : '',
  };
}

export function mapGaleriFromDb(row: any, publicUrls: Record<string, string>) {
  return {
    id: row.id,
    judul: row.judul,
    album: row.album,
    tanggal: row.tanggal,
    deskripsi: row.deskripsi || '',
    warna: row.warna || 'from-sky-500 to-blue-700',
    imagePath: row.image_path || '',
    imageUrl: row.image_path ? publicUrls[row.image_path] || '' : '',
  };
}

export function mapPengaduanFromDb(row: any, tindakLanjutRows: any[]) {
  return {
    id: row.id,
    pelaporUserId: row.pelapor_user_id || null,
    pelapor: row.pelapor,
    kategori: row.kategori,
    judul: row.judul,
    tanggal: row.tanggal,
    status: row.status,
    isi: row.isi,
    tindakLanjut: tindakLanjutRows
      .filter((t) => t.pengaduan_id === row.id)
      .map((t) => ({
        id: t.id,
        waktu: new Date(t.waktu).toISOString().slice(0, 16).replace('T', ' '),
        oleh: t.oleh,
        catatan: t.catatan,
      })),
  };
}

export function mapAppUserFromDb(row: any) {
  return {
    id: row.id,
    nama: row.nama,
    email: row.email,
    jabatan: row.jabatan || '',
    role: row.role,
    status: row.status,
    wargaId: row.warga_id || null,
    noKk: row.no_kk || null,
    lastLogin: row.last_login ? new Date(row.last_login).toISOString().slice(0, 16).replace('T', ' ') : '-',
    permissions: row.permissions || {},
  };
}

export function mapAuditFromDb(row: any) {
  return {
    id: row.id,
    waktu: new Date(row.waktu).toISOString().slice(0, 16).replace('T', ' '),
    user: row.user_label,
    modul: row.modul,
    tindakan: row.tindakan,
    detail: row.detail,
  };
}

// ============================================================================
// PUBLIC DATA LOADER (AMAN TANPA EKSPOSE DATA PRIBADI WARGA)
// ============================================================================

export async function fetchPublicData() {
  if (!isSupabaseConfigured || !supabase) return null;

  const [settingsRes, pengurusRes, agendaRes, pengumumanRes, beritaRes, galeriRes, statsRes] = await Promise.all([
    supabase.from('rt_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('rt_pengurus').select('*').order('urutan', { ascending: true }),
    supabase.from('agenda').select('*').order('tanggal', { ascending: false }),
    supabase.from('pengumuman').select('*').order('tanggal', { ascending: false }),
    supabase.from('berita').select('*').order('tanggal', { ascending: false }),
    supabase.from('galeri').select('*').order('tanggal', { ascending: false }),
    supabase.rpc('get_public_rt_stats'),
  ]);

  const publicPaths = [
    ...(beritaRes.data || []).map((b: any) => b.image_path),
    ...(galeriRes.data || []).map((g: any) => g.image_path),
  ];
  const publicUrls = await resolveSignedUrlsBatch('simart-public', publicPaths);

  return {
    settings: mapSettingsFromDb(settingsRes.data, pengurusRes.data || []),
    agenda: (agendaRes.data || []).map(mapAgendaFromDb),
    pengumuman: (pengumumanRes.data || []).map(mapPengumumanFromDb),
    berita: (beritaRes.data || []).map((b: any) => mapBeritaFromDb(b, publicUrls)),
    galeri: (galeriRes.data || []).map((g: any) => mapGaleriFromDb(g, publicUrls)),
    publicStats: statsRes.data || null,
  };
}

// ============================================================================
// AUTHENTICATED DATA LOADER (TERLINDUNGI RLS SESUAI HAK AKSES MATRIX)
// ============================================================================

export async function fetchAuthenticatedData(authProfile: any) {
  if (!isSupabaseConfigured || !supabase || !authProfile) return null;
  const isSuper = authProfile.role === 'Super Admin';
  const perms = authProfile.permissions || {};
  const has = (k: string) => isSuper || Boolean(perms[k]);

  const queries: Record<string, PromiseLike<any>> = {};

  if (isSuper) {
    queries.about = supabase.from('app_about').select('*').eq('id', 1).maybeSingle();
    queries.users = supabase.from('app_users').select('*').order('created_at', { ascending: true });
    queries.audit = supabase.from('audit_logs').select('*').order('waktu', { ascending: false }).limit(200);
  }
  if (has('warga') || has('keluarga') || has('kematian') || has('surat') || has('laporan') || has('portal_warga')) {
    queries.warga = supabase.from('warga').select('*').order('created_at', { ascending: false });
  }
  if (has('keluarga') || has('warga') || has('kematian') || has('iuran') || has('laporan') || has('portal_warga')) {
    queries.keluarga = supabase.from('keluarga').select('*').order('created_at', { ascending: false });
  }
  if (has('kematian') || has('laporan')) {
    queries.kematian = supabase.from('kematian').select('*').order('tanggal_meninggal', { ascending: false });
  }
  if (has('mutasi')) {
    queries.mutasi = supabase.from('mutasi_warga').select('*').order('tanggal', { ascending: false });
  }
  if (has('surat') || has('laporan') || has('portal_warga')) {
    queries.surat = supabase.from('surat_pengantar').select('*').order('tanggal_pengajuan', { ascending: false });
  }
  if (has('keuangan') || has('laporan')) {
    queries.keuangan = supabase.from('keuangan_rt').select('*').order('tanggal', { ascending: false });
  }
  if (has('iuran') || has('laporan') || has('portal_warga')) {
    queries.iuran = supabase.from('iuran_warga').select('*').order('periode', { ascending: false });
  }
  if (has('pengaduan') || has('portal_warga')) {
    queries.pengaduan = supabase.from('pengaduan').select('*').order('tanggal', { ascending: false });
    queries.tindakLanjut = supabase.from('pengaduan_tindak_lanjut').select('*').order('waktu', { ascending: true });
  }
  queries.qris = supabase.from('qris_config').select('*').eq('id', 1).maybeSingle();

  const keys = Object.keys(queries);
  const results = await Promise.all(keys.map((k) => queries[k]));
  const resMap: Record<string, any> = {};
  keys.forEach((k, idx) => {
    resMap[k] = results[idx]?.data ?? null;
  });

  // Resolve signed URLs for private files
  const privatePaths = [
    ...(resMap.warga || []).map((w: any) => w.foto_path),
    ...(resMap.keluarga || []).flatMap((k: any) => [k.foto_kepala_path, k.scan_kk_path]),
    ...(resMap.kematian || []).map((k: any) => k.surat_kematian_path),
    ...(resMap.keuangan || []).map((k: any) => k.bukti_path),
  ];
  const signedUrls = await resolveSignedUrlsBatch('simart-private', privatePaths);

  const qrisImgUrl = resMap.qris?.image_path
    ? await resolveStorageUrl('simart-public', resMap.qris.image_path)
    : '';
  const aboutPhotoUrl = resMap.about?.programmer_photo_path
    ? await resolveStorageUrl('simart-public', resMap.about.programmer_photo_path)
    : '';

  return {
    aboutInfo: resMap.about ? mapAboutFromDb(resMap.about, aboutPhotoUrl) : null,
    users: resMap.users ? resMap.users.map(mapAppUserFromDb) : null,
    auditLogs: resMap.audit ? resMap.audit.map(mapAuditFromDb) : null,
    warga: resMap.warga ? resMap.warga.map((w: any) => mapWargaFromDb(w, signedUrls)) : null,
    keluarga: resMap.keluarga ? resMap.keluarga.map((k: any) => mapKeluargaFromDb(k, signedUrls)) : null,
    kematian: resMap.kematian ? resMap.kematian.map((k: any) => mapKematianFromDb(k, signedUrls)) : null,
    mutasi: resMap.mutasi ? resMap.mutasi.map(mapMutasiFromDb) : null,
    surat: resMap.surat ? resMap.surat.map(mapSuratFromDb) : null,
    keuangan: resMap.keuangan ? resMap.keuangan.map((k: any) => mapKeuanganFromDb(k, signedUrls)) : null,
    iuran: resMap.iuran ? resMap.iuran.map(mapIuranFromDb) : null,
    qrisConfig: resMap.qris ? mapQrisFromDb(resMap.qris, qrisImgUrl) : null,
    pengaduan: resMap.pengaduan
      ? resMap.pengaduan.map((p: any) => mapPengaduanFromDb(p, resMap.tindakLanjut || []))
      : null,
  };
}

// ============================================================================
// DATABASE MUTATION HELPERS (REAL CRUD + STORAGE)
// ============================================================================

export async function dbInsertAuditLog(entry: {
  id: string;
  userId?: string | null;
  userLabel: string;
  modul: string;
  tindakan: string;
  detail: string;
}) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('audit_logs').insert({
    id: entry.id,
    user_id: entry.userId || null,
    user_label: entry.userLabel,
    modul: entry.modul,
    tindakan: entry.tindakan,
    detail: entry.detail,
  });
}

export async function dbSaveSettings(nextSettings: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('rt_settings')
    .upsert({
      id: 1,
      app_name: nextSettings.appName,
      tagline: nextSettings.tagline,
      rt_name: nextSettings.rtName,
      kelurahan: nextSettings.kelurahan,
      kecamatan: nextSettings.kecamatan,
      kota: nextSettings.kota,
      alamat_sekretariat: nextSettings.alamatSekretariat,
      telepon: nextSettings.telepon,
      whatsapp: nextSettings.whatsapp,
      email: nextSettings.email,
      jam_layanan: nextSettings.jamLayanan,
      nama_ketua_rt: nextSettings.namaKetuaRt,
      sambutan_ketua: nextSettings.sambutanKetua,
      visi: nextSettings.visi,
      misi: nextSettings.misi || [],
      format_nomor_surat: nextSettings.formatNomorSurat,
    });
  if (error) throw error;
}

export async function dbSaveAbout(nextAbout: any, prevPhotoPath = '') {
  if (!isSupabaseConfigured || !supabase) return nextAbout;

  let photoPath = nextAbout.programmerPhotoPath ?? prevPhotoPath;
  let photoUrl = nextAbout.programmerPhoto || '';

  if (isDataUrl(nextAbout.programmerPhoto)) {
    const uploaded = await uploadToSimartStorage(
      'simart-public',
      `about/programmer_${Date.now()}`,
      nextAbout.programmerPhoto,
      ALLOWED_IMAGE_TYPES
    );
    if (prevPhotoPath && prevPhotoPath !== uploaded.path) {
      await deleteFromSimartStorage('simart-public', prevPhotoPath);
    }
    photoPath = uploaded.path;
    photoUrl = uploaded.url;
  } else if (!nextAbout.programmerPhoto && prevPhotoPath) {
    await deleteFromSimartStorage('simart-public', prevPhotoPath);
    photoPath = '';
    photoUrl = '';
  }

  const { error } = await supabase.from('app_about').upsert({
    id: 1,
    app_version: nextAbout.appVersion,
    release_year: nextAbout.releaseYear,
    about_app_title: nextAbout.aboutAppTitle,
    about_app_description: nextAbout.aboutAppDescription,
    tech_stack: nextAbout.techStack || [],
    programmer_name: nextAbout.programmerName,
    programmer_role: nextAbout.programmerRole,
    programmer_bio: nextAbout.programmerBio,
    programmer_location: nextAbout.programmerLocation,
    programmer_email: nextAbout.programmerEmail,
    programmer_github: nextAbout.programmerGithub,
    programmer_photo_path: photoPath,
  });
  if (error) throw error;

  return { ...nextAbout, programmerPhoto: photoUrl, programmerPhotoPath: photoPath };
}

export async function dbSaveQris(nextQris: any, prevImagePath = '') {
  if (!isSupabaseConfigured || !supabase) return nextQris;

  let imagePath = nextQris.imagePath ?? prevImagePath;
  let imageUrl = nextQris.imageUrl || '';

  if (isDataUrl(nextQris.imageUrl)) {
    const uploaded = await uploadToSimartStorage(
      'simart-public',
      `qris/qris_${Date.now()}`,
      nextQris.imageUrl,
      ALLOWED_IMAGE_TYPES
    );
    if (prevImagePath && prevImagePath !== uploaded.path) {
      await deleteFromSimartStorage('simart-public', prevImagePath);
    }
    imagePath = uploaded.path;
    imageUrl = uploaded.url;
  } else if (!nextQris.imageUrl && prevImagePath) {
    await deleteFromSimartStorage('simart-public', prevImagePath);
    imagePath = '';
    imageUrl = '';
  }

  const { error } = await supabase.from('qris_config').upsert({
    id: 1,
    merchant_name: nextQris.merchantName,
    nmid: nextQris.nmid,
    nominal_default: Number(nextQris.nominalDefault || 75000),
    keterangan: nextQris.keterangan || '',
    image_path: imagePath,
    is_active: Boolean(nextQris.isActive),
  });
  if (error) throw error;

  return { ...nextQris, imageUrl, imagePath };
}

export async function dbUpsertWarga(wargaRecord: any, prevFotoPath = '') {
  if (!isSupabaseConfigured || !supabase) return wargaRecord;

  const cleanNoKk = (wargaRecord.noKk || 'umum').trim();
  let fotoPath = wargaRecord.fotoPath ?? prevFotoPath;
  let fotoUrl = wargaRecord.foto || '';

  if (isDataUrl(wargaRecord.foto)) {
    const uploaded = await uploadToSimartStorage(
      'simart-private',
      `warga-photos/${cleanNoKk}/${wargaRecord.id}_${Date.now()}`,
      wargaRecord.foto,
      ALLOWED_IMAGE_TYPES
    );
    if (prevFotoPath && prevFotoPath !== uploaded.path) {
      await deleteFromSimartStorage('simart-private', prevFotoPath);
    }
    fotoPath = uploaded.path;
    fotoUrl = uploaded.url;
  } else if (!wargaRecord.foto && prevFotoPath) {
    await deleteFromSimartStorage('simart-private', prevFotoPath);
    fotoPath = '';
    fotoUrl = '';
  }

  const { error } = await supabase.from('warga').upsert({
    id: wargaRecord.id,
    keluarga_id: wargaRecord.keluargaId || null,
    nik: wargaRecord.nik,
    no_kk: cleanNoKk,
    nama: wargaRecord.nama,
    jk: wargaRecord.jk,
    tempat_lahir: wargaRecord.tempatLahir || '',
    tgl_lahir: toPgDate(wargaRecord.tglLahir),
    agama: wargaRecord.agama || 'Islam',
    status_kawin: wargaRecord.statusKawin || 'Belum Kawin',
    pendidikan: wargaRecord.pendidikan || 'SMA',
    pekerjaan: wargaRecord.pekerjaan || '-',
    gol_darah: wargaRecord.golDarah || 'O',
    telepon: wargaRecord.telepon || '-',
    alamat: wargaRecord.alamat || '',
    no_rumah: wargaRecord.noRumah || '',
    hubungan: wargaRecord.hubungan || 'Anggota Keluarga',
    status_tinggal: wargaRecord.statusTinggal || 'Tetap',
    foto_path: fotoPath,
    aktif: Boolean(wargaRecord.aktif),
    warga_locked: Boolean(wargaRecord.wargaLocked),
  });
  if (error) throw error;

  return { ...wargaRecord, foto: fotoUrl, fotoPath };
}

export async function dbDeleteWarga(wargaRecord: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('warga').delete().eq('id', wargaRecord.id);
  if (error) throw error;
  if (wargaRecord.fotoPath) {
    await deleteFromSimartStorage('simart-private', wargaRecord.fotoPath);
  }
}

export async function dbUpsertKeluarga(kkRecord: any, prevFotoKepalaPath = '', prevScanKkPath = '') {
  if (!isSupabaseConfigured || !supabase) return kkRecord;

  const cleanNoKk = (kkRecord.noKk || 'umum').trim();
  let fotoKepalaPath = kkRecord.fotoKepalaPath ?? prevFotoKepalaPath;
  let fotoKepalaUrl = kkRecord.fotoKepala || '';

  if (isDataUrl(kkRecord.fotoKepala)) {
    const uploaded = await uploadToSimartStorage(
      'simart-private',
      `warga-photos/${cleanNoKk}/${kkRecord.id}_kepala_${Date.now()}`,
      kkRecord.fotoKepala,
      ALLOWED_IMAGE_TYPES
    );
    if (prevFotoKepalaPath && prevFotoKepalaPath !== uploaded.path) {
      await deleteFromSimartStorage('simart-private', prevFotoKepalaPath);
    }
    fotoKepalaPath = uploaded.path;
    fotoKepalaUrl = uploaded.url;
  } else if (!kkRecord.fotoKepala && prevFotoKepalaPath) {
    await deleteFromSimartStorage('simart-private', prevFotoKepalaPath);
    fotoKepalaPath = '';
    fotoKepalaUrl = '';
  }

  let scanKkPath = kkRecord.scanKkPath ?? prevScanKkPath;
  let scanKkUrl = kkRecord.scanKk || '';

  if (isDataUrl(kkRecord.scanKk)) {
    const uploaded = await uploadToSimartStorage(
      'simart-private',
      `kk-scans/${cleanNoKk}/${kkRecord.id}_scan_${Date.now()}`,
      kkRecord.scanKk,
      ALLOWED_IMAGE_TYPES
    );
    if (prevScanKkPath && prevScanKkPath !== uploaded.path) {
      await deleteFromSimartStorage('simart-private', prevScanKkPath);
    }
    scanKkPath = uploaded.path;
    scanKkUrl = uploaded.url;
  } else if (!kkRecord.scanKk && prevScanKkPath) {
    await deleteFromSimartStorage('simart-private', prevScanKkPath);
    scanKkPath = '';
    scanKkUrl = '';
  }

  const { error } = await supabase.from('keluarga').upsert({
    id: kkRecord.id,
    no_kk: cleanNoKk,
    kepala_keluarga: kkRecord.kepalaKeluarga,
    nik_kepala: kkRecord.nikKepala,
    foto_kepala_path: fotoKepalaPath,
    alamat: kkRecord.alamat || '-',
    rt_rw: kkRecord.rtRw || 'RT 004 / RW 002',
    status_rumah: kkRecord.statusRumah || 'Milik Sendiri',
    jumlah_anggota: Number(kkRecord.jumlahAnggota || 1),
    tanggal_terdaftar: toPgDate(kkRecord.tanggalTerdaftar) || new Date().toISOString().slice(0, 10),
    scan_kk_path: scanKkPath,
    warga_locked: Boolean(kkRecord.wargaLocked),
  });
  if (error) throw error;

  return {
    ...kkRecord,
    fotoKepala: fotoKepalaUrl,
    fotoKepalaPath,
    scanKk: scanKkUrl,
    scanKkPath,
  };
}

export async function dbDeleteKeluarga(kkRecord: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('keluarga').delete().eq('id', kkRecord.id);
  if (error) throw error;
  if (kkRecord.fotoKepalaPath) await deleteFromSimartStorage('simart-private', kkRecord.fotoKepalaPath);
  if (kkRecord.scanKkPath) await deleteFromSimartStorage('simart-private', kkRecord.scanKkPath);
}

export async function dbUpsertKematian(record: any, prevDocPath = '', userId?: string | null) {
  if (!isSupabaseConfigured || !supabase) return record;

  let docPath = record.suratKematianPath ?? prevDocPath;
  let docUrl = record.suratKematian || '';

  if (isDataUrl(record.suratKematian)) {
    const safeName = sanitizeFilename(record.suratKematianNama || `surat_${Date.now()}`);
    const uploaded = await uploadToSimartStorage(
      'simart-private',
      `kematian-docs/${record.id}_${Date.now()}_${safeName}`,
      record.suratKematian,
      ALLOWED_DOC_TYPES
    );
    if (prevDocPath && prevDocPath !== uploaded.path) {
      await deleteFromSimartStorage('simart-private', prevDocPath);
    }
    docPath = uploaded.path;
    docUrl = uploaded.url;
  } else if (!record.suratKematian && !record.suratKematianNama && prevDocPath) {
    await deleteFromSimartStorage('simart-private', prevDocPath);
    docPath = '';
    docUrl = '';
  }

  const { error } = await supabase.from('kematian').upsert({
    id: record.id,
    warga_id: record.wargaId || null,
    keluarga_id: record.keluargaId || null,
    no_kk: record.noKk || '',
    nama_warga: record.namaWarga,
    nik: record.nik,
    tanggal_meninggal: toPgDate(record.tanggalMeninggal),
    tempat_meninggal: record.tempatMeninggal,
    penyebab: record.penyebab || '',
    nama_pelapor: record.namaPelapor,
    surat_kematian_path: docPath,
    surat_kematian_nama: record.suratKematianNama || '',
    created_by: userId || null,
  });
  if (error) throw error;

  return { ...record, suratKematian: docUrl, suratKematianPath: docPath };
}

export async function dbDeleteKematian(record: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('kematian').delete().eq('id', record.id);
  if (error) throw error;
  if (record.suratKematianPath) {
    await deleteFromSimartStorage('simart-private', record.suratKematianPath);
  }
}

export async function dbInsertMutasi(record: any, userId?: string | null) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('mutasi_warga').insert({
    id: record.id,
    warga_id: record.wargaId || null,
    tanggal: toPgDate(record.tanggal),
    nama: record.nama,
    jenis: record.jenis,
    alamat_asal: record.alamatAsal || '',
    alamat_tujuan: record.alamatTujuan || '',
    keterangan: record.keterangan || '',
    created_by: userId || null,
  });
  if (error) throw error;
}

export async function dbUpsertSurat(record: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('surat_pengantar').upsert({
    id: record.id,
    nomor_surat: record.nomorSurat || '-',
    warga_id: record.wargaId || null,
    pemohon_user_id: record.pemohonUserId || null,
    pemohon: record.pemohon,
    nik: record.nik,
    jenis: record.jenis,
    keperluan: record.keperluan,
    tanggal_pengajuan: toPgDate(record.tanggalPengajuan),
    status: record.status,
    catatan: record.catatan || '',
  });
  if (error) throw error;
}

export async function dbInsertKeuangan(record: any, userId?: string | null) {
  if (!isSupabaseConfigured || !supabase) return record;
  let buktiPath = record.buktiPath || '';
  let buktiUrl = record.buktiUrl || '';

  if (record.buktiFile instanceof File) {
    const safe = sanitizeFilename(record.buktiFile.name);
    const uploaded = await uploadToSimartStorage(
      'simart-private',
      `keuangan-bukti/${record.id}_${Date.now()}_${safe}`,
      record.buktiFile,
      ALLOWED_DOC_TYPES
    );
    buktiPath = uploaded.path;
    buktiUrl = uploaded.url;
  }

  const { error } = await supabase.from('keuangan_rt').insert({
    id: record.id,
    tanggal: toPgDate(record.tanggal),
    jenis: record.jenis,
    kategori: record.kategori,
    nominal: Number(record.nominal),
    keterangan: record.keterangan || '',
    bukti_path: buktiPath,
    bukti_nama: record.bukti || '',
    created_by: userId || null,
  });
  if (error) throw error;
  return { ...record, buktiPath, buktiUrl };
}

export async function dbUpsertIuran(record: any, userId?: string | null) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('iuran_warga').upsert(
    {
      id: record.id,
      keluarga_id: record.keluargaId || null,
      no_kk: record.noKk,
      nama_keluarga: record.namaKeluarga,
      jenis_iuran: record.jenisIuran,
      periode: record.periode,
      nominal: Number(record.nominal),
      status: record.status,
      tanggal_bayar: toPgDate(record.tanggalBayar),
      updated_by: userId || null,
    },
    { onConflict: 'no_kk,periode' }
  );
  if (error) throw error;
}

export async function dbInsertAgenda(record: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('agenda').insert({
    id: record.id,
    judul: record.judul,
    tanggal: toPgDate(record.tanggal),
    waktu: record.waktu || '',
    lokasi: record.lokasi,
    penanggung_jawab: record.penanggungJawab || '',
    status: record.status,
    deskripsi: record.deskripsi || '',
  });
  if (error) throw error;
}

export async function dbDeleteAgenda(id: string) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('agenda').delete().eq('id', id);
  if (error) throw error;
}

export async function dbInsertPengumuman(record: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('pengumuman').insert({
    id: record.id,
    judul: record.judul,
    kategori: record.kategori,
    tanggal: toPgDate(record.tanggal),
    status: record.status,
    isi: record.isi,
  });
  if (error) throw error;
}

export async function dbDeletePengumuman(id: string) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('pengumuman').delete().eq('id', id);
  if (error) throw error;
}

export async function dbInsertBerita(record: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('berita').insert({
    id: record.id,
    judul: record.judul,
    kategori: record.kategori,
    penulis: record.penulis,
    tanggal: toPgDate(record.tanggal),
    status: record.status,
    ringkasan: record.ringkasan || '',
    isi: record.isi || '',
    warna_cover: record.warnaCover || 'from-blue-600 to-indigo-700',
    image_path: record.imagePath || '',
  });
  if (error) throw error;
}

export async function dbDeleteBerita(id: string) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('berita').delete().eq('id', id);
  if (error) throw error;
}

export async function dbInsertGaleri(record: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('galeri').insert({
    id: record.id,
    judul: record.judul,
    album: record.album,
    tanggal: toPgDate(record.tanggal),
    deskripsi: record.deskripsi || '',
    warna: record.warna || 'from-sky-500 to-blue-700',
    image_path: record.imagePath || '',
  });
  if (error) throw error;
}

export async function dbDeleteGaleri(id: string) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('galeri').delete().eq('id', id);
  if (error) throw error;
}

export async function dbInsertPengaduan(record: any) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('pengaduan').insert({
    id: record.id,
    pelapor_user_id: record.pelaporUserId || null,
    pelapor: record.pelapor,
    kategori: record.kategori,
    judul: record.judul,
    tanggal: toPgDate(record.tanggal),
    status: record.status,
    isi: record.isi,
  });
  if (error) throw error;
}

export async function dbUpdatePengaduanStatus(id: string, status: string) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('pengaduan').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function dbInsertTindakLanjut(pengaduanId: string, entry: { oleh: string; catatan: string; userId?: string | null }) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('pengaduan_tindak_lanjut').insert({
    pengaduan_id: pengaduanId,
    oleh: entry.oleh,
    catatan: entry.catatan,
    created_by: entry.userId || null,
  });
  if (error) throw error;
}

export async function dbInsertPesanKontak(payload: { nama: string; email: string; pesan: string }) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('pesan_kontak').insert({
    nama: payload.nama,
    email: payload.email || '',
    pesan: payload.pesan,
  });
  if (error) throw error;
}

// ============================================================================
// SUPER ADMIN USER & MATRIX MANAGEMENT (VIA EDGE FUNCTION + RLS)
// ============================================================================

export async function dbAdminUpdateUserMatrix(userId: string, updates: {
  nama?: string;
  email?: string;
  jabatan?: string;
  status?: string;
  permissions?: Record<string, boolean>;
  wargaId?: string | null;
  noKk?: string | null;
}) {
  if (!isSupabaseConfigured || !supabase) return;
  const payload: Record<string, any> = {};
  if (updates.nama !== undefined) payload.nama = updates.nama;
  if (updates.email !== undefined) payload.email = updates.email;
  if (updates.jabatan !== undefined) payload.jabatan = updates.jabatan;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.permissions !== undefined) payload.permissions = updates.permissions;
  if (updates.wargaId !== undefined) payload.warga_id = updates.wargaId;
  if (updates.noKk !== undefined) payload.no_kk = updates.noKk;

  const { error } = await supabase.from('app_users').update(payload).eq('id', userId);
  if (error) throw error;
}

export async function dbAdminCreateUser(payload: {
  nama: string;
  email: string;
  password: string;
  jabatan: string;
  status: string;
  permissions: Record<string, boolean>;
  wargaId?: string | null;
  noKk?: string | null;
}) {
  if (!isSupabaseConfigured || !supabase) return null;

  // 1. Prioritaskan Edge Function (menggunakan service_role secara aman di server)
  try {
    const { data, error } = await supabase.functions.invoke('admin-manage-user', {
      body: { action: 'create', ...payload },
    });
    if (!error && data?.user) {
      return mapAppUserFromDb(data.user);
    }
    if (error && !String(error.message || '').includes('Failed to send')) {
      throw new Error(error.message || 'Gagal membuat user via Edge Function.');
    }
  } catch (fnErr: any) {
    // Jika Edge Function belum di-deploy, lanjut ke fallback isolated signUp
    if (fnErr?.message && !String(fnErr.message).includes('FunctionsFetchError')) {
      // tetap coba fallback hanya jika edge function unreachable
    }
  }

  // 2. Fallback menggunakan isolated auth client (tidak mengganti sesi Super Admin)
  const isolated = createIsolatedAuthClient();
  if (!isolated) throw new Error('Supabase client tidak tersedia.');

  const { data: signUpData, error: signUpErr } = await isolated.auth.signUp({
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
    options: {
      data: {
        nama: payload.nama.trim(),
        jabatan: payload.jabatan.trim() || 'Pengguna Terdaftar',
      },
    },
  });

  if (signUpErr || !signUpData.user) {
    throw new Error(
      signUpErr?.message ||
        'Gagal membuat akun. Pastikan Edge Function "admin-manage-user" sudah di-deploy atau email signup diaktifkan.'
    );
  }

  // Trigger handle_new_auth_user sudah membuat baris di app_users, lalu Super Admin mengupdate permissions via RLS
  await supabase
    .from('app_users')
    .upsert({
      id: signUpData.user.id,
      nama: payload.nama.trim(),
      email: payload.email.trim().toLowerCase(),
      jabatan: payload.jabatan.trim() || 'Pengguna Terdaftar',
      role: 'Pengguna Kustom',
      status: payload.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
      warga_id: payload.wargaId || null,
      no_kk: payload.noKk || null,
      permissions: payload.permissions || {},
    });

  const { data: fetched } = await supabase
    .from('app_users')
    .select('*')
    .eq('id', signUpData.user.id)
    .single();

  return fetched ? mapAppUserFromDb(fetched) : null;
}

export async function dbAdminDeleteUser(userId: string) {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const { data, error } = await supabase.functions.invoke('admin-manage-user', {
      body: { action: 'delete', userId },
    });
    if (!error && data?.success) return;
  } catch {
    // Fallback hapus profil app_users via RLS jika Edge Function belum di-deploy
  }
  const { error } = await supabase.from('app_users').delete().eq('id', userId);
  if (error) throw error;
}
