import imageCompression from 'browser-image-compression';
import { isSupabaseConfigured, supabase } from './supabase';

/**
 * Mengompres gambar di browser (~150KB, maks 1200px) agar hemat kuota storage gratis
 * dan cepat diupload lewat jaringan GSM.
 */
export async function compressAndUploadImage(
  file: File,
  folder: 'candidates' | 'complaints' | 'resolutions' | 'cash'
): Promise<string> {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (!validTypes.includes(file.type)) {
    throw new Error('Format file harus JPG, PNG, atau WebP.');
  }

  const compressedFile = await imageCompression(file, {
    maxSizeMB: 0.2,
    maxWidthOrHeight: 1200,
    useWebWorker: true,
    fileType: 'image/webp',
  });

  if (isSupabaseConfigured && supabase) {
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
    const { error } = await supabase.storage
      .from('cluster-uploads')
      .upload(fileName, compressedFile, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      throw new Error(`Gagal upload foto: ${error.message}`);
    }

    const { data } = supabase.storage.from('cluster-uploads').getPublicUrl(fileName);
    return data.publicUrl;
  }

  // Fallback Mode Demo Lokal (tanpa Supabase): konversi ke Data URL agar langsung bisa dicoba
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(compressedFile);
  });
}
