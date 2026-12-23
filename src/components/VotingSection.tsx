'use client';

import { useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  EyeOff,
  Lock,
  Receipt,
  UserCheck,
  Users,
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
      {/* Header Pemilihan + Switch RT / RW */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-600" />
              LIVE TRANSPARAN
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isOpen ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {isOpen ? 'Voting Dibuka' : 'Voting Ditutup'}
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            Pemilihan Ketua {electionType}
          </h2>
          <p className="text-sm text-slate-500">
            1 Rumah = 1 Suara. Pilihan dirahasiakan, hasil & partisipasi dipantau live.
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1">
          {(['RT', 'RW'] as ElectionType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setElectionType(type)}
              className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                electionType === type
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ketua {type}
            </button>
          ))}
        </div>
      </div>

      {/* Bukti Resi Digital jika baru saja memilih */}
      {receiptCode && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold text-emerald-900">
                Suara Anda Berhasil Masuk!
              </h3>
              <p className="text-xs text-emerald-800">
                Simpan Kode Resi Digital Anda: <strong className="font-mono">{receiptCode}</strong>{' '}
                untuk verifikasi di Daftar Audit Resi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReceiptCode(null)}
            className="self-start rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 sm:self-center"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Panel Live Count & Partisipasi */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">
                Perolehan Suara Live ({totalVotes} Suara Masuk)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAuditModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Receipt className="h-3.5 w-3.5" />
              Cek Resi Suara
            </button>
          </div>

          {!settings.show_live_results && currentHouse?.role !== 'admin' ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 py-8 text-center">
              <EyeOff className="mb-2 h-7 w-7 text-slate-400" />
              <p className="text-sm font-semibold text-slate-700">
                Hasil perolehan suara disembunyikan sementara oleh Panitia
              </p>
              <p className="text-xs text-slate-500">
                Akan dibuka serentak setelah jam pemungutan suara selesai.
              </p>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Belum ada kandidat {electionType} yang didaftarkan.
            </p>
          ) : (
            <div className="space-y-4">
              {filteredCandidates.map((c) => {
                const count = filteredVotes.filter((v) => v.candidate_id === c.id).length;
                const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                return (
                  <div key={c.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-800">
                        0{c.candidate_number}. {c.name}
                      </span>
                      <span className="font-bold text-emerald-700">
                        {count} suara ({pct}%)
                      </span>
                    </div>
                    <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-500"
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
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">Partisipasi Rumah</h3>
          </div>
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-slate-900">
              {votedHouses.length} / {wargaHouses.length}
            </span>
            <span className="text-sm font-bold text-blue-600">{participationPct}%</span>
          </div>
          <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{ width: `${participationPct}%` }}
            />
          </div>
          <p className="mb-2 text-xs font-semibold text-slate-500">
            Daftar Rumah Sudah Memilih (Pilihan Tetap Rahasia):
          </p>
          <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
            {votedHouses.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada rumah yang memilih.</p>
            ) : (
              votedHouses.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs"
                >
                  <span className="font-semibold text-slate-700">Blok {h.house_code}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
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
        <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
          <Award className="h-5 w-5 text-emerald-600" />
          Daftar Kandidat Ketua {electionType}
        </h3>
        {filteredCandidates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Admin belum menambahkan kandidat Ketua {electionType}.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredCandidates.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300"
              >
                <div>
                  {/* Profil Kandidat */}
                  <div className="flex items-start gap-4 border-b border-slate-100 pb-4">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                      {c.photo_url ? (
                        <img
                          src={c.photo_url}
                          alt={c.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-slate-400">
                          0{c.candidate_number}
                        </div>
                      )}
                      <span className="absolute left-1.5 top-1.5 rounded-lg bg-slate-900/85 px-2 py-0.5 text-xs font-bold text-white">
                        No. 0{c.candidate_number}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        Calon Ketua {c.election_type}
                      </span>
                      <h4 className="mt-1 text-lg font-bold text-slate-900">{c.name}</h4>
                      <p className="text-xs font-medium text-slate-500">
                        Warga Blok {c.house_code}
                      </p>
                    </div>
                  </div>

                  {/* Visi & Misi tepat di bawah profil */}
                  <div className="mt-4 space-y-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Visi
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">{c.vision}</p>
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Misi
                      </p>
                      <ul className="mt-1 space-y-1 text-sm text-slate-700">
                        {c.mission
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .map((line, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                              <span>{line}</span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Tombol Pilih */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  {!currentHouse ? (
                    <button
                      type="button"
                      onClick={onOpenLogin}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-100"
                    >
                      <Lock className="h-4 w-4" />
                      Masuk Akun Rumah untuk Memilih
                    </button>
                  ) : currentHouse.role === 'admin' ? (
                    <p className="text-center text-xs font-medium text-slate-400">
                      Akun Admin hanya memantau, gunakan akun rumah warga untuk memilih.
                    </p>
                  ) : hasVoted ? (
                    <div className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-sm font-semibold text-slate-500">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Rumah Anda Sudah Memilih {electionType}
                    </div>
                  ) : !isOpen ? (
                    <div className="w-full rounded-xl bg-slate-100 py-2.5 text-center text-sm font-semibold text-slate-500">
                      Pemilihan Sedang Ditutup
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setVoteError('');
                        setConfirmCandidate(c);
                      }}
                      className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700"
                    >
                      Pilih Kandidat 0{c.candidate_number}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Vote */}
      {confirmCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Konfirmasi Pilihan Anda</h3>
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

      {/* Modal Audit Resi Suara (Transparansi) */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Audit Resi Suara Masuk ({electionType})
              </h3>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Tutup
              </button>
            </div>
            <p className="mb-3 text-xs text-slate-500">
              Setiap suara tercatat secara anonim dengan kode resi unik agar warga dapat memverifikasi
              suaranya benar-benar masuk tanpa mengungkap identitas rumah.
            </p>
            <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2">
              {filteredVotes.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">Belum ada suara masuk.</p>
              ) : (
                filteredVotes.map((v) => {
                  const cand = candidates.find((c) => c.id === v.candidate_id);
                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="font-mono font-bold text-slate-800">{v.receipt_code}</span>
                      <span className="text-slate-600">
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
