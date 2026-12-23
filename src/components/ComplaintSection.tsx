'use client';

import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  MapPin,
  Plus,
  Wrench,
  X,
} from 'lucide-react';
import { createComplaint } from '@/lib/store';
import { compressAndUploadImage } from '@/lib/upload';
import {
  Complaint,
  ComplaintCategory,
  House,
} from '@/types/portal';

interface ComplaintSectionProps {
  complaints: Complaint[];
  currentHouse: House | null;
  onOpenLogin: () => void;
  onRefresh: () => void;
}

const CATEGORIES: ComplaintCategory[] = [
  'Keamanan',
  'Kebersihan',
  'Fasum & Jalan',
  'Ketertiban',
  'Lainnya',
];

export default function ComplaintSection({
  complaints,
  currentHouse,
  onOpenLogin,
  onRefresh,
}: ComplaintSectionProps) {
  const [filterMode, setFilterMode] = useState<'public' | 'mine'>('public');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [category, setCategory] = useState<ComplaintCategory>('Fasum & Jalan');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const visibleComplaints = complaints.filter((c) => {
    if (filterMode === 'mine') {
      if (!currentHouse) return false;
      if (c.house_code.toUpperCase() !== currentHouse.house_code.toUpperCase()) return false;
    } else {
      // Tab Publik hanya menampilkan keluhan publik (atau milik sendiri jika login)
      const isMine =
        currentHouse && c.house_code.toUpperCase() === currentHouse.house_code.toUpperCase();
      if (!c.is_public && !isMine && currentHouse?.role !== 'admin') return false;
    }
    if (selectedCategory !== 'ALL' && c.category !== selectedCategory) return false;
    return true;
  });

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (photoUrls.length + files.length > 3) {
      setError('Maksimal 3 foto per keluhan.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const url = await compressAndUploadImage(file, 'complaints');
        uploaded.push(url);
      }
      setPhotoUrls((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal upload foto.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentHouse) return;
    setError('');
    setSubmitting(true);
    try {
      await createComplaint({
        house_code: currentHouse.house_code,
        reporter_name: currentHouse.resident_name,
        category,
        title: title.trim(),
        description: description.trim(),
        location: location.trim() || `Sekitar Blok ${currentHouse.house_code}`,
        is_public: isPublic,
        photo_urls: photoUrls,
      });
      setTitle('');
      setLocation('');
      setDescription('');
      setPhotoUrls([]);
      setIsPublic(true);
      setShowForm(false);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim keluhan.');
    } finally {
      setSubmitting(false);
    }
  }

  function statusBadge(status: Complaint['status']) {
    if (status === 'Selesai') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Selesai
        </span>
      );
    }
    if (status === 'Diproses') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
          <Wrench className="h-3.5 w-3.5" />
          Diproses
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
        <Clock className="h-3.5 w-3.5" />
        Menunggu
      </span>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Keluhan */}
      <section className="rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Keluhan Warga Cluster
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Laporkan masalah keamanan, kebersihan, atau fasilitas umum beserta foto bukti.
            </p>
          </div>

          {currentHouse ? (
            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showForm ? 'Tutup Form' : 'Buat Keluhan'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-white"
            >
              <Lock className="h-4 w-4 text-amber-400" />
              Masuk untuk Melapor
            </button>
          )}
        </div>
      </section>

      {/* Form Buat Keluhan */}
      {showForm && currentHouse && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-xl"
        >
          <h3 className="text-base font-bold text-white">
            Form Keluhan (Pelapor: Blok {currentHouse.house_code})
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Lokasi / Blok Kejadian
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Dekat Taman Blok A1"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Judul Keluhan</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Lampu jalan mati / Sampah belum diangkut"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Detail Keterangan
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi secara singkat agar pengurus mudah menindaklanjuti..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              required
            />
          </div>

          {/* Upload Foto Bukti */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Upload Foto Bukti (Maks. 3 foto, otomatis dikompres)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {photoUrls.map((url, idx) => (
                <div
                  key={idx}
                  className="relative h-20 w-20 overflow-hidden rounded-xl border border-slate-700"
                >
                  <img src={url} alt="Bukti" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute right-1 top-1 rounded-full bg-slate-950/80 p-0.5 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {photoUrls.length < 3 && (
                <label className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/70 text-xs font-semibold text-slate-300 hover:bg-slate-800">
                  <Camera className="mb-1 h-5 w-5 text-amber-400" />
                  <span>{uploading ? 'Upload...' : 'Pilih Foto'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Pilihan Publik / Privat */}
          <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-slate-200">Visibilitas Laporan</p>
              <p className="text-[11px] text-slate-400">
                Publik tampil di papan cluster (identitas rumah disamarkan). Privat hanya untuk
                pengurus.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  isPublic
                    ? 'bg-emerald-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Publik
              </button>
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  !isPublic
                    ? 'bg-amber-400 text-slate-950'
                    : 'border border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                Privat
              </button>
            </div>
          </div>

          {error && <p className="rounded-xl bg-rose-500/15 p-2.5 text-xs font-medium text-rose-300">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="rounded-xl bg-amber-400 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
            >
              {submitting ? 'Mengirim...' : 'Kirim Keluhan'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl border border-slate-800 bg-[#131a27] p-1">
          <button
            type="button"
            onClick={() => setFilterMode('public')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              filterMode === 'public' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400'
            }`}
          >
            Papan Cluster
          </button>
          {currentHouse && (
            <button
              type="button"
              onClick={() => setFilterMode('mine')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                filterMode === 'mine' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400'
              }`}
            >
              Laporan Saya ({currentHouse.house_code})
            </button>
          )}
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-xl border border-slate-800 bg-[#131a27] px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none"
        >
          <option value="ALL">Semua Kategori</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Daftar Keluhan */}
      {visibleComplaints.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#131a27] p-10 text-center text-sm text-slate-400">
          Belum ada laporan keluhan di filter ini.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleComplaints.map((c) => {
            const isMine =
              currentHouse && c.house_code.toUpperCase() === currentHouse.house_code.toUpperCase();
            const showIdentity = isMine || currentHouse?.role === 'admin';
            const ticketCode = `#TK-${c.id.replace(/-/g, '').slice(0, 6).toUpperCase()}`;
            const stepIndex = c.status === 'Selesai' ? 3 : c.status === 'Diproses' ? 2 : 1;
            return (
              <div
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-md bg-amber-400/15 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                        {ticketCode}
                      </span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-200">
                        {c.category}
                      </span>
                      {!c.is_public && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                          <Lock className="h-3 w-3" />
                          Privat
                        </span>
                      )}
                    </div>
                    {statusBadge(c.status)}
                  </div>

                  {/* Progress Tiket 3 Tahap */}
                  <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                    <div className="mb-1.5 flex justify-between text-[10px] font-semibold">
                      <span className={stepIndex >= 1 ? 'text-amber-400' : 'text-slate-500'}>
                        1. Menunggu
                      </span>
                      <span className={stepIndex >= 2 ? 'text-amber-400' : 'text-slate-500'}>
                        2. Diproses
                      </span>
                      <span className={stepIndex >= 3 ? 'text-emerald-400' : 'text-slate-500'}>
                        3. Selesai
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          stepIndex >= 1 ? 'bg-amber-400' : 'bg-slate-800'
                        }`}
                      />
                      <div
                        className={`h-1.5 rounded-full ${
                          stepIndex >= 2 ? 'bg-amber-400' : 'bg-slate-800'
                        }`}
                      />
                      <div
                        className={`h-1.5 rounded-full ${
                          stepIndex >= 3 ? 'bg-emerald-400' : 'bg-slate-800'
                        }`}
                      />
                    </div>
                  </div>

                  <h4 className="mt-3 text-base font-bold text-white">{c.title}</h4>
                  <p className="mt-1 text-sm text-slate-300">{c.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {c.location}
                    </span>
                    <span>
                      Pelapor:{' '}
                      <strong className="text-slate-200">
                        {showIdentity ? `Blok ${c.house_code}` : 'Warga Cluster'}
                      </strong>
                    </span>
                  </div>

                  {/* Foto Bukti Warga */}
                  {c.photo_urls && c.photo_urls.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {c.photo_urls.map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="h-20 w-20 overflow-hidden rounded-xl border border-slate-200"
                        >
                          <img src={url} alt="Foto keluhan" className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tindak Lanjut Pengurus (Before-After) */}
                {(c.resolution_note || c.resolution_photo_url) && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                    <p className="text-xs font-bold text-emerald-900">Tindak Lanjut Pengurus:</p>
                    {c.resolution_note && (
                      <p className="mt-0.5 text-xs text-emerald-800">{c.resolution_note}</p>
                    )}
                    {c.resolution_photo_url && (
                      <a
                        href={c.resolution_photo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block overflow-hidden rounded-lg border border-emerald-300"
                      >
                        <img
                          src={c.resolution_photo_url}
                          alt="Foto hasil perbaikan"
                          className="h-24 w-36 object-cover"
                        />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
