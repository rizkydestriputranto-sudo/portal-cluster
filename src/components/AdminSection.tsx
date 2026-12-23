'use client';

import { useEffect, useState } from 'react';
import {
  Camera,
  Megaphone,
  MessageSquareText,
  Pencil,
  Plus,
  Settings,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import {
  createCashEntry,
  createHouse,
  deleteCandidate,
  deleteCashEntry,
  deleteHouse,
  pushAnnouncement,
  resetHousePin,
  saveCandidate,
  updateComplaintStatus,
  updateSettings,
} from '@/lib/store';
import { compressAndUploadImage } from '@/lib/upload';
import {
  Candidate,
  CashEntry,
  CashType,
  Complaint,
  ComplaintStatus,
  ElectionSettings,
  ElectionType,
  House,
  VoteRecord,
} from '@/types/portal';

interface AdminSectionProps {
  settings: ElectionSettings;
  candidates: Candidate[];
  votes: VoteRecord[];
  complaints: Complaint[];
  houses: House[];
  cashLedger: CashEntry[];
  initialEditCandidate?: Candidate | null;
  onClearInitialEdit?: () => void;
  onRefresh: () => void;
}

export default function AdminSection({
  settings,
  candidates,
  votes,
  complaints,
  houses,
  cashLedger,
  initialEditCandidate,
  onClearInitialEdit,
  onRefresh,
}: AdminSectionProps) {
  const [subTab, setSubTab] = useState<
    'candidates' | 'comments' | 'complaints' | 'cash' | 'houses' | 'settings'
  >('candidates');
  const voteComments = votes.filter((v) => v.comment && v.comment.trim().length > 0);

  // Candidate Form State
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [candType, setCandType] = useState<ElectionType>('RT');
  const [candNum, setCandNum] = useState(1);
  const [candName, setCandName] = useState('');
  const [candHouse, setCandHouse] = useState('');
  const [candPhoto, setCandPhoto] = useState<string | null>(null);
  const [candVision, setCandVision] = useState('');
  const [candMission, setCandMission] = useState('');
  const [candUploading, setCandUploading] = useState(false);
  const [candSaving, setCandSaving] = useState(false);
  const [adminMsg, setAdminMsg] = useState('');

  // Complaint Update State
  const [editingComplaint, setEditingComplaint] = useState<Complaint | null>(null);
  const [compStatus, setCompStatus] = useState<ComplaintStatus>('Diproses');
  const [compNote, setCompNote] = useState('');
  const [compPhoto, setCompPhoto] = useState<string | null>(null);
  const [compUploading, setCompUploading] = useState(false);

  // House Form State
  const [newHouseCode, setNewHouseCode] = useState('');
  const [newResidentName, setNewResidentName] = useState('');
  const [newPin, setNewPin] = useState('123456');

  // Announcement State
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');

  // Cash Ledger Form State
  const [cashType, setCashType] = useState<CashType>('Masuk');
  const [cashTitle, setCashTitle] = useState('');
  const [cashCategory, setCashCategory] = useState('Iuran Warga');
  const [cashAmount, setCashAmount] = useState('');
  const [cashDate, setCashDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cashNote, setCashNote] = useState('');
  const [cashReceipt, setCashReceipt] = useState<string | null>(null);
  const [cashUploading, setCashUploading] = useState(false);

  async function handleCandidatePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCandUploading(true);
    try {
      const url = await compressAndUploadImage(file, 'candidates');
      setCandPhoto(url);
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : 'Gagal upload foto kandidat.');
    } finally {
      setCandUploading(false);
      e.target.value = '';
    }
  }

  async function handleSaveCandidate(e: React.FormEvent) {
    e.preventDefault();
    setCandSaving(true);
    setAdminMsg('');
    try {
      await saveCandidate({
        id: editingId,
        election_type: candType,
        candidate_number: Number(candNum),
        name: candName.trim(),
        house_code: candHouse.trim().toUpperCase(),
        photo_url: candPhoto,
        vision: candVision.trim(),
        mission: candMission.trim(),
      });
      setEditingId(undefined);
      setCandName('');
      setCandHouse('');
      setCandPhoto(null);
      setCandVision('');
      setCandMission('');
      setAdminMsg('Data kandidat berhasil disimpan!');
      onRefresh();
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : 'Gagal menyimpan kandidat.');
    } finally {
      setCandSaving(false);
    }
  }

  function startEditCandidate(c: Candidate) {
    setEditingId(c.id);
    setCandType(c.election_type);
    setCandNum(c.candidate_number);
    setCandName(c.name);
    setCandHouse(c.house_code);
    setCandPhoto(c.photo_url);
    setCandVision(c.vision);
    setCandMission(c.mission);
  }

  useEffect(() => {
    if (initialEditCandidate) {
      setSubTab('candidates');
      startEditCandidate(initialEditCandidate);
      onClearInitialEdit?.();
    }
  }, [initialEditCandidate, onClearInitialEdit]);

  async function handleResolutionPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompUploading(true);
    try {
      const url = await compressAndUploadImage(file, 'resolutions');
      setCompPhoto(url);
    } finally {
      setCompUploading(false);
      e.target.value = '';
    }
  }

  async function handleSaveComplaintUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingComplaint) return;
    await updateComplaintStatus(editingComplaint, compStatus, compNote, compPhoto);
    setEditingComplaint(null);
    setCompNote('');
    setCompPhoto(null);
    onRefresh();
  }

  async function handleAddHouse(e: React.FormEvent) {
    e.preventDefault();
    setAdminMsg('');
    try {
      await createHouse({
        house_code: newHouseCode,
        resident_name: newResidentName,
        pin: newPin,
        role: 'warga',
      });
      setNewHouseCode('');
      setNewResidentName('');
      setNewPin('123456');
      setAdminMsg('Akun rumah berhasil ditambahkan!');
      onRefresh();
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : 'Gagal menambah rumah.');
    }
  }

  async function handleSendAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    await pushAnnouncement(annTitle.trim(), annMsg.trim());
    setAnnTitle('');
    setAnnMsg('');
    setAdminMsg('Pengumuman web berhasil dikirim ke semua warga!');
    onRefresh();
  }

  async function handleCashReceiptPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCashUploading(true);
    try {
      const url = await compressAndUploadImage(file, 'cash');
      setCashReceipt(url);
    } finally {
      setCashUploading(false);
      e.target.value = '';
    }
  }

  async function handleAddCashEntry(e: React.FormEvent) {
    e.preventDefault();
    setAdminMsg('');
    const numAmount = Number(cashAmount);
    if (!numAmount || numAmount <= 0) {
      setAdminMsg('Nominal harus lebih dari 0.');
      return;
    }
    try {
      await createCashEntry({
        type: cashType,
        title: cashTitle.trim(),
        category: cashCategory.trim(),
        amount: numAmount,
        transaction_date: cashDate,
        note: cashNote.trim() || null,
        receipt_url: cashReceipt,
      });
      setCashTitle('');
      setCashAmount('');
      setCashNote('');
      setCashReceipt(null);
      setAdminMsg('Catatan kas warga berhasil ditambahkan!');
      onRefresh();
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : 'Gagal menyimpan transaksi kas.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-[#131a27] p-3 shadow-lg">
        {[
          { id: 'candidates', label: 'Kelola & Upload Kandidat', icon: Plus },
          { id: 'comments', label: `Komentar Pemilih (${voteComments.length})`, icon: MessageSquareText },
          { id: 'complaints', label: `Keluhan Masuk (${complaints.length})`, icon: Wrench },
          { id: 'cash', label: `Kas Warga (${cashLedger.length})`, icon: Wallet },
          { id: 'houses', label: `Data Rumah (${houses.length})`, icon: Users },
          { id: 'settings', label: 'Pengaturan & Pengumuman', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id as typeof subTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                subTab === item.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {adminMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-300">
          {adminMsg}
        </div>
      )}

      {/* TAB 1: KELOLA KANDIDAT & UPLOAD FOTO MANUAL */}
      {subTab === 'candidates' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleSaveCandidate}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg"
          >
            <h3 className="text-base font-bold text-white">
              {editingId ? 'Edit Kandidat' : 'Tambah Kandidat Baru (Upload Manual)'}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Posisi</label>
                <select
                  value={candType}
                  onChange={(e) => setCandType(e.target.value as ElectionType)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                >
                  <option value="RT">Ketua RT</option>
                  <option value="RW">Ketua RW</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Nomor Urut
                </label>
                <input
                  type="number"
                  min={1}
                  value={candNum}
                  onChange={(e) => setCandNum(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  required
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Nama Kandidat
                </label>
                <input
                  type="text"
                  value={candName}
                  onChange={(e) => setCandName(e.target.value)}
                  placeholder="Contoh: Bpk. Budi Santoso"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Blok / No. Rumah
                </label>
                <input
                  type="text"
                  value={candHouse}
                  onChange={(e) => setCandHouse(e.target.value.toUpperCase())}
                  placeholder="Contoh: A1-05"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm uppercase text-white placeholder:text-slate-500"
                  required
                />
              </div>
            </div>

            {/* Upload / Ganti / Hapus Foto Kandidat Manual */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Upload Foto Profil Kandidat
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="h-20 w-20 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
                  {candPhoto ? (
                    <img src={candPhoto} alt="Preview" className="h-full w-full object-cover object-top" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                      No Foto
                    </div>
                  )}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700">
                  <Camera className="h-4 w-4 text-amber-400" />
                  {candUploading ? 'Mengupload...' : candPhoto ? 'Ganti Foto' : 'Pilih Foto dari HP/PC'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={candUploading}
                    onChange={handleCandidatePhoto}
                    className="hidden"
                  />
                </label>
                {candPhoto && (
                  <button
                    type="button"
                    onClick={() => setCandPhoto(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Visi (Tampil di bawah profil)
              </label>
              <textarea
                rows={2}
                value={candVision}
                onChange={(e) => setCandVision(e.target.value)}
                placeholder="Tuliskan visi kandidat..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Misi (Pisahkan tiap poin dengan Enter)
              </label>
              <textarea
                rows={4}
                value={candMission}
                onChange={(e) => setCandMission(e.target.value)}
                placeholder={'Poin misi 1\nPoin misi 2\nPoin misi 3'}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500"
                required
              />
            </div>

            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(undefined);
                    setCandName('');
                    setCandHouse('');
                    setCandPhoto(null);
                    setCandVision('');
                    setCandMission('');
                  }}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300"
                >
                  Batal Edit
                </button>
              )}
              <button
                type="submit"
                disabled={candSaving || candUploading}
                className="flex-1 rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
              >
                {candSaving ? 'Menyimpan...' : editingId ? 'Update Kandidat' : 'Simpan Kandidat'}
              </button>
            </div>
          </form>

          {/* List Kandidat */}
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg">
            <h3 className="text-base font-bold text-white">
              Daftar Kandidat Terdaftar ({candidates.length})
            </h3>
            {candidates.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">Belum ada kandidat.</p>
            ) : (
              candidates.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded-xl bg-slate-800">
                      {c.photo_url ? (
                        <img src={c.photo_url} alt={c.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs font-bold text-slate-400">
                          0{c.candidate_number}
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                        {c.election_type} • No. 0{c.candidate_number}
                      </span>
                      <p className="text-sm font-bold text-white">{c.name}</p>
                      <p className="text-xs text-slate-400">Blok {c.house_code}</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditCandidate(c)}
                      className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCandidate(c.id);
                        onRefresh();
                      }}
                      className="rounded-lg border border-rose-500/30 p-2 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: KOMENTAR PEMILIH */}
      {subTab === 'comments' && (
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg">
          <h3 className="text-base font-bold text-white">
            Komentar & Harapan Warga Saat Memilih ({voteComments.length})
          </h3>
          {voteComments.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Belum ada komentar dari pemilih.
            </p>
          ) : (
            <div className="space-y-3">
              {voteComments.map((v) => {
                const cand = candidates.find((c) => c.id === v.candidate_id);
                return (
                  <div
                    key={v.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-amber-400/20 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                          {v.receipt_code}
                        </span>
                        <span className="text-xs font-semibold text-slate-300">
                          Pemilihan {v.election_type} • Memilih{' '}
                          <strong className="text-white">
                            No. 0{cand?.candidate_number ?? '?'} ({cand?.name ?? '-'})
                          </strong>
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {new Date(v.created_at).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200">{v.comment}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: KELOLA KELUHAN WARGA */}
      {subTab === 'complaints' && (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-bold text-slate-200">
                    Blok {c.house_code}
                  </span>
                  <span className="rounded bg-blue-500/20 px-2 py-0.5 text-xs font-semibold text-blue-300">
                    {c.category}
                  </span>
                  <span className="text-xs font-bold text-amber-400">Status: {c.status}</span>
                </div>
                <h4 className="mt-1.5 text-base font-bold text-white">{c.title}</h4>
                <p className="text-xs text-slate-400">{c.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingComplaint(c);
                  setCompStatus(c.status);
                  setCompNote(c.resolution_note || '');
                  setCompPhoto(c.resolution_photo_url);
                }}
                className="shrink-0 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                Update Status & Foto
              </button>
            </div>
          ))}

          {editingComplaint && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
              <form
                onSubmit={handleSaveComplaintUpdate}
                className="w-full max-w-md space-y-4 rounded-2xl border border-slate-800 bg-[#131a27] p-6 shadow-2xl"
              >
                <h3 className="text-base font-bold text-white">
                  Update Progres: {editingComplaint.title}
                </h3>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">Status</label>
                  <select
                    value={compStatus}
                    onChange={(e) => setCompStatus(e.target.value as ComplaintStatus)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  >
                    <option value="Menunggu">Menunggu</option>
                    <option value="Diproses">Diproses</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Catatan Tindak Lanjut
                  </label>
                  <textarea
                    rows={3}
                    value={compNote}
                    onChange={(e) => setCompNote(e.target.value)}
                    placeholder="Contoh: Lampu jalan sudah diganti baru."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Upload Foto Hasil Perbaikan (Before-After)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {compPhoto && (
                      <img
                        src={compPhoto}
                        alt="Hasil"
                        className="h-16 w-20 rounded-xl object-cover"
                      />
                    )}
                    <label className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700">
                      {compUploading ? 'Mengupload...' : compPhoto ? 'Ganti Foto' : 'Pilih Foto Perbaikan'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleResolutionPhoto}
                        className="hidden"
                      />
                    </label>
                    {compPhoto && (
                      <button
                        type="button"
                        onClick={() => setCompPhoto(null)}
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingComplaint(null)}
                    className="flex-1 rounded-xl border border-slate-700 py-2 text-sm font-semibold text-slate-300"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={compUploading}
                    className="flex-1 rounded-xl bg-amber-400 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300"
                  >
                    Simpan & Kirim Notif
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: KELOLA KAS WARGA */}
      {subTab === 'cash' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleAddCashEntry}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Wallet className="h-5 w-5 text-amber-400" />
              Catat Transaksi Kas Warga
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Jenis</label>
                <select
                  value={cashType}
                  onChange={(e) => setCashType(e.target.value as CashType)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                >
                  <option value="Masuk">Pemasukan (+)</option>
                  <option value="Keluar">Pengeluaran (-)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Tanggal</label>
                <input
                  type="date"
                  value={cashDate}
                  onChange={(e) => setCashDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  required
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Kategori</label>
                <input
                  type="text"
                  value={cashCategory}
                  onChange={(e) => setCashCategory(e.target.value)}
                  placeholder="Contoh: Iuran Warga / Listrik / Kebersihan"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  min={1000}
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  placeholder="Contoh: 150000"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Judul / Keterangan Singkat
              </label>
              <input
                type="text"
                value={cashTitle}
                onChange={(e) => setCashTitle(e.target.value)}
                placeholder="Contoh: Iuran IPL Desember / Beli Lampu Jalan"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                rows={2}
                value={cashNote}
                onChange={(e) => setCashNote(e.target.value)}
                placeholder="Detail transaksi..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Upload Foto Nota / Bukti (Opsional)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {cashReceipt && (
                  <img
                    src={cashReceipt}
                    alt="Nota"
                    className="h-16 w-20 rounded-xl border border-slate-700 object-cover"
                  />
                )}
                <label className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700">
                  {cashUploading ? 'Mengupload...' : cashReceipt ? 'Ganti Nota' : 'Upload Foto Nota'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={cashUploading}
                    onChange={handleCashReceiptPhoto}
                    className="hidden"
                  />
                </label>
                {cashReceipt && (
                  <button
                    type="button"
                    onClick={() => setCashReceipt(null)}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={cashUploading}
              className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
            >
              Simpan Transaksi Kas
            </button>
          </form>

          <div className="space-y-2 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg">
            <h3 className="mb-3 text-base font-bold text-white">Riwayat Kas ({cashLedger.length})</h3>
            <div className="max-h-[460px] space-y-2 overflow-y-auto">
              {cashLedger.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">Belum ada transaksi kas.</p>
              ) : (
                cashLedger.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span
                        className={`mr-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          item.type === 'Masuk'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="text-slate-500">{item.transaction_date}</span>
                      <p className="mt-1 font-bold text-white">{item.title}</p>
                      <p className="text-amber-400 tabular-nums">
                        Rp {Number(item.amount).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCashEntry(item.id);
                        onRefresh();
                      }}
                      className="rounded-lg border border-rose-500/30 p-2 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: DATA RUMAH WARGA */}
      {subTab === 'houses' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleAddHouse}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <UserPlus className="h-5 w-5 text-amber-400" />
              Tambah Akun Rumah Warga
            </h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Kode Blok / No. Rumah
              </label>
              <input
                type="text"
                value={newHouseCode}
                onChange={(e) => setNewHouseCode(e.target.value.toUpperCase())}
                placeholder="Contoh: B1-09"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm uppercase text-white"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Nama Kepala Keluarga / Penghuni
              </label>
              <input
                type="text"
                value={newResidentName}
                onChange={(e) => setNewResidentName(e.target.value)}
                placeholder="Contoh: Bpk. Agus Setiawan"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">PIN Awal</label>
              <input
                type="text"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              Tambah Rumah
            </button>
          </form>

          <div className="space-y-2 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg">
            <h3 className="mb-3 text-base font-bold text-white">Daftar Rumah Terdaftar</h3>
            <div className="max-h-96 space-y-2 overflow-y-auto">
              {houses.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">
                      {h.house_code} — {h.resident_name}
                    </p>
                    <p className="text-slate-400">
                      Role: {h.role} | RT: {h.has_voted_rt ? '✅' : '⏳'} | RW:{' '}
                      {h.has_voted_rw ? '✅' : '⏳'}
                    </p>
                  </div>
                  {h.role !== 'admin' && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await resetHousePin(h.id, '123456');
                          setAdminMsg(`PIN ${h.house_code} direset ke 123456`);
                        }}
                        className="rounded-lg border border-slate-700 px-2 py-1 font-semibold text-slate-300 hover:bg-slate-800"
                      >
                        Reset PIN
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteHouse(h.id);
                          onRefresh();
                        }}
                        className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PENGATURAN & PENGUMUMAN WEB */}
      {subTab === 'settings' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg">
            <h3 className="text-base font-bold text-white">Kontrol Pemilihan RT/RW</h3>
            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <span className="text-sm font-semibold text-slate-200">Buka Pemilihan Ketua RT</span>
              <input
                type="checkbox"
                checked={settings.is_rt_open}
                onChange={async (e) => {
                  await updateSettings({ is_rt_open: e.target.checked });
                  onRefresh();
                }}
                className="h-5 w-5 accent-amber-400"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <span className="text-sm font-semibold text-slate-200">Buka Pemilihan Ketua RW</span>
              <input
                type="checkbox"
                checked={settings.is_rw_open}
                onChange={async (e) => {
                  await updateSettings({ is_rw_open: e.target.checked });
                  onRefresh();
                }}
                className="h-5 w-5 accent-amber-400"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div>
                <p className="text-sm font-semibold text-slate-200">Tampilkan Grafik Suara Live</p>
                <p className="text-xs text-slate-400">
                  Jika dimatikan, warga hanya melihat jumlah rumah yang sudah memilih sampai hasil
                  dibuka.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.show_live_results}
                onChange={async (e) => {
                  await updateSettings({ show_live_results: e.target.checked });
                  onRefresh();
                }}
                className="h-5 w-5 accent-amber-400"
              />
            </label>
          </div>

          <form
            onSubmit={handleSendAnnouncement}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Megaphone className="h-5 w-5 text-amber-400" />
              Kirim Notifikasi Pengumuman ke Web Warga
            </h3>
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Judul Pengumuman"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              required
            />
            <textarea
              rows={3}
              value={annMsg}
              onChange={(e) => setAnnMsg(e.target.value)}
              placeholder="Isi pengumuman untuk semua warga..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              required
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              Kirim ke Lonceng Notifikasi Semua Warga
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
