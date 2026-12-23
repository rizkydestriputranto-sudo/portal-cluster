'use client';

import { useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  EyeOff,
  Home,
  Lock,
  Receipt,
  Sparkles,
  UserCheck,
  Users,
  Vote,
} from 'lucide-react';
import { castVote } from '@/lib/store';
import {
  Candidate,
  ElectionSettings,
  ElectionType,
  House,
  VoteRecord,
} from '@/types/portal';

interface VotingSectionProps {
  settings: ElectionSettings;
  candidates: Candidate[];
  votes: VoteRecord[];
  houses: House[];
  currentHouse: House | null;
  currentPin: string;
  onOpenLogin: () => void;
  onVoteSuccess: () => void;
}

export default function VotingSection({
  settings,
  candidates,
  votes,
  houses,
  currentHouse,
  currentPin,
  onOpenLogin,
  onVoteSuccess,
}: VotingSectionProps) {
  const [electionType, setElectionType] = useState<ElectionType>('RT');
  const [confirmCandidate, setConfirmCandidate] = useState<Candidate | null>(null);
  const [votingBusy, setVotingBusy] = useState(false);
  const [receiptCode, setReceiptCode] = useState<string | null>(null);
  const [voteError, setVoteError] = useState('');
  const [showAuditModal, setShowAuditModal] = useState(false);

  const wargaHouses = houses.filter((h) => h.role === 'warga');
  const votedHouses = wargaHouses.filter((h) =>
    electionType === 'RT' ? h.has_voted_rt : h.has_voted_rw
  );
  const participationPct =
    wargaHouses.length > 0 ? Math.round((votedHouses.length / wargaHouses.length) * 100) : 0;

  const filteredCandidates = candidates
    .filter((c) => c.election_type === electionType)
    .sort((a, b) => a.candidate_number - b.candidate_number);

  const filteredVotes = votes.filter((v) => v.election_type === electionType);
  const totalVotes = filteredVotes.length;

  const isOpen = electionType === 'RT' ? settings.is_rt_open : settings.is_rw_open;
  const hasVoted = currentHouse
    ? electionType === 'RT'
      ? currentHouse.has_voted_rt
      : currentHouse.has_voted_rw
    : false;

  async function handleConfirmVote() {
    if (!confirmCandidate || !currentHouse) return;
    setVotingBusy(true);
    setVoteError('');
    try {
      const res = await castVote(
        currentHouse.house_code,
        currentPin,
        electionType,
        confirmCandidate.id
      );
      if (!res.ok) {
        setVoteError(res.error || 'Gagal menyimpan suara.');
      } else {
        setReceiptCode(res.receipt_code || null);
        setConfirmCandidate(null);
        onVoteSuccess();
      }
    } finally {
      setVotingBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner Modern */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-900/10 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-teal-300/10 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                LIVE TRANSPARAN
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  isOpen
                    ? 'bg-emerald-950/30 text-emerald-100 ring-1 ring-white/25'
                    : 'bg-rose-500/80 text-white'
                }`}
              >
                {isOpen ? 'Pemungutan Suara Dibuka' : 'Pemungutan Suara Ditutup'}
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Pemilihan Ketua {electionType}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-emerald-50/90">
              Sistem E-Voting 1 Rumah = 1 Suara. Pilihan dirahasiakan, hasil & partisipasi warga
              dapat dipantau langsung secara real-time.
            </p>
          </div>

          <div className="flex self-start rounded-2xl bg-black/20 p-1.5 backdrop-blur-xs sm:self-center">
            {(['RT', 'RW'] as ElectionType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setElectionType(type)}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                  electionType === type
                    ? 'bg-white text-emerald-800 shadow-md'
                    : 'text-emerald-50 hover:bg-white/10'
                }`}
              >
                Ketua {type}
              </button>
            ))}
          </div>
        </div>

        {/* Stat Mini Cards */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur-xs ring-1 ring-white/15">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-100">
              <Home className="h-4 w-4" />
              Total Rumah
            </div>
            <p className="mt-1 text-2xl font-extrabold">{wargaHouses.length}</p>
          </div>
          <div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur-xs ring-1 ring-white/15">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-100">
              <Vote className="h-4 w-4" />
              Suara Masuk
            </div>
            <p className="mt-1 text-2xl font-extrabold">{totalVotes}</p>
          </div>
          <div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur-xs ring-1 ring-white/15">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-100">
              <Users className="h-4 w-4" />
              Partisipasi
            </div>
            <p className="mt-1 text-2xl font-extrabold">{participationPct}%</p>
          </div>
          <div className="rounded-2xl bg-white/12 p-3.5 backdrop-blur-xs ring-1 ring-white/15">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-100">
              <Sparkles className="h-4 w-4" />
              Kandidat {electionType}
            </div>
            <p className="mt-1 text-2xl font-extrabold">{filteredCandidates.length}</p>
          </div>
        </div>
      </div>

      {/* Bukti Resi Digital */}
      {receiptCode && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 shadow-xs sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold text-emerald-900">Suara Anda Berhasil Masuk!</h3>
              <p className="text-xs text-emerald-800">
                Simpan Kode Resi Digital Anda:{' '}
                <strong className="rounded bg-emerald-200/70 px-1.5 py-0.5 font-mono">
                  {receiptCode}
                </strong>{' '}
                untuk verifikasi di Daftar Audit Resi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReceiptCode(null)}
            className="self-start rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 sm:self-center"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Panel Live Count & Partisipasi */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Perolehan Suara Live</h3>
                <p className="text-xs text-slate-500">{totalVotes} suara tercatat</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAuditModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <Receipt className="h-3.5 w-3.5" />
              Cek Resi Suara
            </button>
          </div>

          {!settings.show_live_results && currentHouse?.role !== 'admin' ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-10 text-center">
              <EyeOff className="mb-2 h-8 w-8 text-slate-400" />
              <p className="text-sm font-bold text-slate-700">
                Hasil perolehan suara disembunyikan sementara oleh Panitia
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Akan dibuka serentak setelah jam pemungutan suara selesai.
              </p>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 py-10 text-center">
              <p className="text-sm font-medium text-slate-500">
                Belum ada kandidat Ketua {electionType} yang didaftarkan.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Admin dapat menambahkan kandidat & foto lewat menu Panel Admin.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCandidates.map((c) => {
                const count = filteredVotes.filter((v) => v.candidate_id === c.id).length;
                const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                return (
                  <div key={c.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-bold text-slate-800">
                        <span className="mr-1.5 inline-block rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-extrabold text-emerald-800">
                          0{c.candidate_number}
                        </span>
                        {c.name}
                      </span>
                      <span className="font-extrabold text-emerald-700">
                        {count} suara ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Partisipasi Rumah Live */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Partisipasi Rumah</h3>
              <p className="text-xs text-slate-500">Pemilih terverifikasi</p>
            </div>
          </div>

          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-slate-900">
              {votedHouses.length} <span className="text-sm font-medium text-slate-400">/ {wargaHouses.length}</span>
            </span>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-extrabold text-blue-700">
              {participationPct}%
            </span>
          </div>
          <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
              style={{ width: `${participationPct}%` }}
            />
          </div>

          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Rumah Sudah Memilih
          </p>
          <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
            {votedHouses.length === 0 ? (
              <p className="rounded-xl bg-slate-50 py-4 text-center text-xs text-slate-400">
                Belum ada rumah yang memilih.
              </p>
            ) : (
              votedHouses.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-slate-700">Blok {h.house_code}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <UserCheck className="h-3.5 w-3.5" />
                    Sudah Memilih
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Daftar Kartu Kandidat (Profil di atas, Visi Misi di bawahnya) */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <Award className="h-5 w-5 text-emerald-600" />
          <h3 className="text-lg font-extrabold text-slate-900">
            Daftar Kandidat Ketua {electionType}
          </h3>
        </div>

        {filteredCandidates.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Award className="h-6 w-6" />
            </div>
            <p className="text-sm font-bold text-slate-700">
              Belum ada kandidat Ketua {electionType}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Masuk sebagai Admin (`ADMIN`) untuk menambahkan kandidat beserta foto, visi, dan misi.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCandidates.map((c) => {
              const canClickVote =
                !currentHouse || (currentHouse.role === 'warga' && !hasVoted && isOpen);
              const handleCardAction = () => {
                if (!currentHouse) {
                  onOpenLogin();
                  return;
                }
                if (currentHouse.role === 'warga' && !hasVoted && isOpen) {
                  setVoteError('');
                  setConfirmCandidate(c);
                }
              };

              return (
                <div
                  key={c.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-lg"
                >
                  <div>
                    {/* Foto Besar Kandidat di Atas (Bisa Diklik untuk Memilih) */}
                    <div
                      onClick={canClickVote ? handleCardAction : undefined}
                      role={canClickVote ? 'button' : undefined}
                      tabIndex={canClickVote ? 0 : undefined}
                      onKeyDown={
                        canClickVote
                          ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') handleCardAction();
                            }
                          : undefined
                      }
                      className={`relative h-56 w-full overflow-hidden bg-slate-100 ${
                        canClickVote ? 'cursor-pointer' : ''
                      }`}
                    >
                      {c.photo_url ? (
                        <img
                          src={c.photo_url}
                          alt={c.name}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-100 via-teal-50 to-slate-100 text-emerald-700">
                          <span className="text-5xl font-black opacity-40">
                            0{c.candidate_number}
                          </span>
                          <span className="mt-1 text-xs font-semibold text-emerald-700/70">
                            Foto Belum Diupload
                          </span>
                        </div>
                      )}

                      {/* Nomor Urut Badge */}
                      <span className="absolute left-3 top-3 rounded-xl bg-slate-900/90 px-3 py-1 text-xs font-extrabold text-white shadow-md backdrop-blur-xs">
                        No. Urut 0{c.candidate_number}
                      </span>

                      {/* Posisi Badge */}
                      <span className="absolute right-3 top-3 rounded-full bg-emerald-600/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                        Calon {c.election_type}
                      </span>

                      {/* Overlay Klik Foto */}
                      {canClickVote && (
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-3 pt-8 opacity-90 transition group-hover:opacity-100">
                          <span className="rounded-full bg-emerald-500 px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                            {currentHouse
                              ? `Klik Foto untuk Pilih 0${c.candidate_number}`
                              : 'Klik untuk Masuk & Pilih'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Nama & Blok */}
                    <div className="border-b border-slate-100 px-5 pb-3 pt-4">
                      <h4 className="text-lg font-extrabold text-slate-900">{c.name}</h4>
                      <p className="text-xs font-semibold text-slate-500">
                        Warga Blok {c.house_code}
                      </p>
                    </div>

                    {/* Visi & Misi tepat di bawah profil */}
                    <div className="space-y-3.5 p-5">
                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3.5">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                          Visi
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-800">{c.vision}</p>
                      </div>

                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                          Misi
                        </p>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                          {c.mission
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean)
                            .map((line, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                                <span>{line}</span>
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Tombol Pilih */}
                  <div className="border-t border-slate-100 bg-slate-50/60 p-4">
                    {!currentHouse ? (
                      <button
                        type="button"
                        onClick={onOpenLogin}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
                      >
                        <Lock className="h-4 w-4" />
                        Masuk Akun Rumah untuk Memilih
                      </button>
                    ) : currentHouse.role === 'admin' ? (
                      <p className="text-center text-xs font-medium text-slate-400">
                        Akun Admin hanya memantau, gunakan akun rumah warga untuk memilih.
                      </p>
                    ) : hasVoted ? (
                      <div className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 py-2.5 text-sm font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Rumah Anda Sudah Memilih {electionType}
                      </div>
                    ) : !isOpen ? (
                      <div className="w-full rounded-xl bg-slate-200/70 py-2.5 text-center text-sm font-semibold text-slate-500">
                        Pemilihan Sedang Ditutup
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCardAction}
                        className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700"
                      >
                        Pilih Kandidat 0{c.candidate_number}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Vote */}
      {confirmCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Konfirmasi Pilihan Anda</h3>
            <p className="mt-2 text-sm text-slate-600">
              Anda akan memilih{' '}
              <strong className="text-slate-900">
                No. 0{confirmCandidate.candidate_number} — {confirmCandidate.name}
              </strong>{' '}
              sebagai Ketua {electionType}. Pilihan yang sudah dikirim tidak dapat diubah.
            </p>
            {voteError && (
              <p className="mt-3 rounded-xl bg-rose-50 p-2.5 text-xs font-medium text-rose-700">
                {voteError}
              </p>
            )}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmCandidate(null)}
                className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={votingBusy}
                onClick={handleConfirmVote}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {votingBusy ? 'Mengirim...' : 'Ya, Sah!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Audit Resi Suara */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Audit Resi Suara Masuk ({electionType})
              </h3>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
              >
                Tutup
              </button>
            </div>
            <p className="mb-3 text-xs text-slate-500">
              Setiap suara tercatat secara anonim dengan kode resi unik agar warga dapat
              memverifikasi suaranya benar-benar masuk tanpa mengungkap identitas rumah.
            </p>
            <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-2xl border border-slate-200 p-2.5">
              {filteredVotes.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">Belum ada suara masuk.</p>
              ) : (
                filteredVotes.map((v) => {
                  const cand = candidates.find((c) => c.id === v.candidate_id);
                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="font-mono font-bold text-slate-800">{v.receipt_code}</span>
                      <span className="font-medium text-slate-600">
                        {settings.show_live_results || currentHouse?.role === 'admin'
                          ? `No. 0${cand?.candidate_number ?? '?'} (${cand?.name ?? '-'})`
                          : 'Terkunci (Menunggu Hasil Dibuka)'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
