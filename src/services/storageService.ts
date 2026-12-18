import { supabase, isSupabaseConfigured } from '../lib/supabase';

export type BucketName = 'simart-public' | 'simart-private';

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_DOC_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

export interface UploadResult {
  path: string;
  url: string;
}

export function isDataUrl(value?: string | null): boolean {
  return typeof value === 'string' && value.startsWith('data:');
}

export function isHttpUrl(value?: string | null): boolean {
  return typeof value === 'string' && (value.startsWith('http://') || value.startsWith('https://'));
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export function validateUploadBlob(
  blob: Blob,
  allowedTypes: string[] = ALLOWED_IMAGE_TYPES,
  maxBytes: number = MAX_FILE_SIZE_BYTES
): void {
  if (!allowedTypes.includes(blob.type)) {
    throw new Error(
      `Tipe file tidak didukung (${blob.type || 'tidak diketahui'}). Tipe diizinkan: ${allowedTypes.join(', ')}`
    );
  }
  if (blob.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(1);
    throw new Error(`Ukuran file terlalu besar (${(blob.size / (1024 * 1024)).toFixed(2)} MB). Maksimal ${maxMb} MB.`);
  }
}

/**
 * Mengunggah File atau DataURL ke Supabase Storage dengan validasi ukuran & tipe file.
 * Jika Supabase belum dikonfigurasi (mode demo lokal), mengembalikan DataURL apa adanya.
 */
export async function uploadToSimartStorage(
  bucket: BucketName,
  objectPath: string,
  fileOrDataUrl: File | string,
  allowedTypes: string[] = ALLOWED_IMAGE_TYPES
): Promise<UploadResult> {
  let blob: Blob;
  if (typeof fileOrDataUrl === 'string') {
    if (!isDataUrl(fileOrDataUrl)) {
      return { path: objectPath, url: fileOrDataUrl };
    }
    blob = dataUrlToBlob(fileOrDataUrl);
  } else {
    blob = fileOrDataUrl;
  }

  validateUploadBlob(blob, allowedTypes, MAX_FILE_SIZE_BYTES);

  if (!isSupabaseConfigured || !supabase) {
    if (typeof fileOrDataUrl === 'string') {
      return { path: '', url: fileOrDataUrl };
    }
    const localUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Gagal membaca file lokal.'));
      reader.readAsDataURL(fileOrDataUrl);
    });
    return { path: '', url: localUrl };
  }

  const ext = blob.type === 'application/pdf' ? 'pdf' : blob.type.split('/')[1] || 'jpg';
  const finalPath = objectPath.includes('.') ? objectPath : `${objectPath}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from(bucket)
    .upload(finalPath, blob, {
      contentType: blob.type,
      upsert: true,
    });

  if (uploadErr) {
    throw new Error(`Gagal mengunggah file ke Storage: ${uploadErr.message}`);
  }

  const url = await resolveStorageUrl(bucket, finalPath);
  return { path: finalPath, url };
}

export async function resolveStorageUrl(bucket: BucketName, path?: string | null): Promise<string> {
  if (!path) return '';
  if (isDataUrl(path) || isHttpUrl(path)) return path;
  if (!isSupabaseConfigured || !supabase) return path;

  if (bucket === 'simart-public') {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl || '';
  }

  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  if (error || !data?.signedUrl) return '';
  return data.signedUrl;
}

export async function resolveSignedUrlsBatch(
  bucket: BucketName,
  paths: (string | null | undefined)[]
): Promise<Record<string, string>> {
  const cleanPaths = Array.from(
    new Set(paths.filter((p): p is string => Boolean(p) && !isDataUrl(p) && !isHttpUrl(p)))
  );
  if (!cleanPaths.length || !isSupabaseConfigured || !supabase) return {};

  if (bucket === 'simart-public') {
    const out: Record<string, string> = {};
    cleanPaths.forEach((p) => {
      const { data } = supabase!.storage.from(bucket).getPublicUrl(p);
      if (data.publicUrl) out[p] = data.publicUrl;
    });
    return out;
  }

  const { data, error } = await supabase.storage.from(bucket).createSignedUrls(cleanPaths, 3600);
  if (error || !data) return {};
  const map: Record<string, string> = {};
  data.forEach((item) => {
    if (item.path && item.signedUrl) {
      map[item.path] = item.signedUrl;
    }
  });
  return map;
}

export async function deleteFromSimartStorage(bucket: BucketName, path?: string | null): Promise<void> {
  if (!path || isDataUrl(path) || isHttpUrl(path) || !isSupabaseConfigured || !supabase) return;
  await supabase.storage.from(bucket).remove([path]);
}
