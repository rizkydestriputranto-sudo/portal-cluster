'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  Lock,
  Pencil,
  Receipt,
  UserCheck,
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
  onEditCandidate?: (candidate: Candidate) => void;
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
  onEditCandidate,
}: VotingSectionProps) {
  const [electionType, setElectionType] = useState<ElectionType>('RT');
  const [confirmCandidate, setConfirmCandidate] = useState<Candidate | null>(null);
  const [voteComment, setVoteComment] = useState('');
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
        confirmCandidate.id,
        voteComment
      );
      if (!res.ok) {
        setVoteError(res.error || 'Gagal menyimpan suara.');
      } else {
        setReceiptCode(res.receipt_code || null);
        setConfirmCandidate(null);
        setVoteComment('');
        onVoteSuccess();
      }
    } finally {
      setVotingBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Pemilihan dengan Foto Gerbang XYZ COVE (Tidak Terpotong) */}
      <section>
        <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#131a27] shadow-2xl sm:h-80 lg:h-[360px]">
          <img
            src="/images/cluster-gate.jpg"
            alt={settings.cluster_name}
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-[#0b0f17]/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-8 flex flex-col justify-between gap-3 px-5 sm:flex-row sm:items-end sm:px-7">
            <div>
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                    isOpen
                      ? 'bg-emerald-500/90 text-white'
                      : 'bg-slate-700/90 text-slate-200'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isOpen ? 'bg-white' : 'bg-slate-400'
                    }`}
                  />
                  {isOpen ? 'Voting Dibuka' : 'Voting Ditutup'}
                </span>
                <span className="text-xs font-semibold tracking-wide text-amber-300">
                  1 Rumah = 1 Suara
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Pemilihan Ketua {electionType}
              </h2>
            </div>

            <div className="flex self-start rounded-xl border border-white/15 bg-[#0b0f17]/75 p-1 backdrop-blur-md sm:self-end">
              {(['RT', 'RW'] as ElectionType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setElectionType(type)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition sm:text-sm ${
                    electionType === type
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Ketua {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Floating Dark Stats Card */}
        <div className="relative z-10 mx-3 -mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-slate-800 bg-[#131a27] p-4 shadow-xl sm:mx-6 sm:grid-cols-4 sm:px-6 sm:py-5">
          <div>
            <p className="text-xs font-medium text-slate-400">Total Rumah</p>
            <p className="mt-0.5 text-xl font-bold tabular-nums text-white">
              {wargaHouses.length}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Suara Masuk</p>
            <p className="mt-0.5 text-xl font-bold tabular-nums text-white">{totalVotes}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Partisipasi</p>
            <p className="mt-0.5 text-xl font-bold tabular-nums text-amber-400">
              {participationPct}%
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Kandidat {electionType}</p>
            <p className="mt-0.5 text-xl font-bold tabular-nums text-white">
              {filteredCandidates.length}
            </p>
          </div>
        </div>
      </section>

      {/* Bukti Resi Digital */}
      {receiptCode && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold text-emerald-300">Suara Anda Berhasil Dicatat</h3>
              <p className="text-xs text-emerald-100/80">
                Kode resi digital Anda:{' '}
                <strong className="font-mono font-bold text-white">{receiptCode}</strong> (cek di
                Daftar Resi Suara).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReceiptCode(null)}
            className="self-start rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 sm:self-center"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Daftar Kandidat (3 Deret Sejajar, Night Card) */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Kandidat Ketua {electionType}</h3>
          <span className="text-xs text-slate-400">Klik foto atau tombol untuk memilih</span>
        </div>

        {filteredCandidates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-[#131a27] p-10 text-center">
            <p className="text-sm font-semibold text-slate-200">
              Belum ada kandidat Ketua {electionType}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Admin dapat menambahkan kandidat & foto melalui menu Admin.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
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
                <article
                  key={c.id}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg transition hover:border-amber-400/40"
                >
                  <div>
                    {/* Profil Kandidat */}
                    <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
                      <div
                        onClick={canClickVote ? handleCardAction : undefined}
                        role={canClickVote ? 'button' : undefined}
                        tabIndex={canClickVote ? 0 : undefined}
                        title={canClickVote ? 'Klik foto untuk memilih kandidat' : undefined}
                        onKeyDown={
                          canClickVote
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ') handleCardAction();
                              }
                            : undefined
                        }
                        className={`relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-800 ring-1 ring-slate-700 ${
                          canClickVote
                            ? 'cursor-pointer transition group-hover:ring-2 group-hover:ring-amber-400'
                            : ''
                        }`}
                      >
                        {c.photo_url ? (
                          <img
                            src={c.photo_url}
                            alt={c.name}
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xl font-bold text-slate-500">
                            0{c.candidate_number}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-950">
                            No. 0{c.candidate_number}
                          </span>
                          <span className="text-xs font-medium text-slate-400">
                            Calon {c.election_type}
                          </span>
                        </div>
                        <h4 className="mt-1.5 truncate text-lg font-bold tracking-tight text-white">
                          {c.name}
                        </h4>
                        <p className="text-xs font-medium text-slate-400">Blok {c.house_code}</p>
                      </div>
                    </div>

                    {/* Visi & Misi tepat di bawah profil */}
                    <div className="mt-4 space-y-3">
                      <div className="rounded-r-lg border-l-2 border-amber-400 bg-slate-900/70 px-3 py-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                          Visi
                        </p>
                        <p className="mt-0.5 text-sm leading-relaxed text-slate-200">{c.vision}</p>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Misi
                        </p>
                        <ul className="mt-1.5 space-y-1.5 text-sm text-slate-300">
                          {c.mission
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean)
                            .map((line, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                                <span>{line}</span>
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Tombol Pilih */}
                  <div className="mt-5 border-t border-slate-800 pt-4">
                    {!currentHouse ? (
                      <button
                        type="button"
                        onClick={onOpenLogin}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 text-sm font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-white"
                      >
                        <Lock className="h-4 w-4 text-amber-400" />
                        Masuk untuk Memilih
                      </button>
                    ) : currentHouse.role === 'admin' ? (
                      <button
                        type="button"
                        onClick={() => onEditCandidate?.(c)}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-bold text-amber-300 transition hover:border-amber-400/60 hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Foto, Nama & Visi Misi
                      </button>
                    ) : hasVoted ? (
                      <div className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/15 text-sm font-semibold text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        Sudah Memilih {electionType}
                      </div>
                    ) : !isOpen ? (
                      <div className="flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-800 text-sm font-medium text-slate-400">
                        Voting Ditutup
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCardAction}
                        className="min-h-11 w-full rounded-xl bg-amber-400 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
                      >
                        Pilih Kandidat 0{c.candidate_number}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Live Count & Daftar Rumah */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Perolehan Suara Live</h3>
              <p className="text-xs text-slate-400">{totalVotes} suara masuk</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAuditModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <Receipt className="h-3.5 w-3.5 text-amber-400" />
              Cek Resi
            </button>
          </div>

          {!settings.show_live_results && currentHouse?.role !== 'admin' ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/50 py-8 text-center">
              <EyeOff className="mb-2 h-6 w-6 text-slate-500" />
              <p className="text-sm font-semibold text-slate-300">
                Hasil suara disembunyikan sementara
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Akan dibuka serentak setelah voting ditutup.
              </p>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">Belum ada data suara.</p>
          ) : (
            <div className="space-y-3.5">
              {filteredCandidates.map((c) => {
                const count = filteredVotes.filter((v) => v.candidate_id === c.id).length;
                const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                return (
                  <div key={c.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-200">
                        0{c.candidate_number}. {c.name}
                      </span>
                      <span className="font-bold tabular-nums text-amber-400">
                        {count} suara ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="text-base font-bold text-white">Rumah Sudah Memilih</h3>
            <span className="text-xs font-bold tabular-nums text-amber-400">
              {votedHouses.length}/{wargaHouses.length}
            </span>
          </div>
          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${participationPct}%` }}
            />
          </div>
          <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
            {votedHouses.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">
                Belum ada rumah yang memilih.
              </p>
            ) : (
              votedHouses.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-lg bg-slate-900/80 px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-slate-200">Blok {h.house_code}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                    <UserCheck className="h-3.5 w-3.5" />
                    Sah
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Modal Konfirmasi Vote */}
      {confirmCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#131a27] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Konfirmasi Pilihan</h3>
            <p className="mt-2 text-sm text-slate-300">
              Anda memilih{' '}
              <strong className="text-amber-400">
                No. 0{confirmCandidate.candidate_number} — {confirmCandidate.name}
              </strong>{' '}
              sebagai Ketua {electionType}. Pilihan tidak dapat diubah setelah dikirim.
            </p>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Komentar / Harapan Warga (Opsional)
              </label>
              <textarea
                rows={3}
                value={voteComment}
                onChange={(e) => setVoteComment(e.target.value)}
                placeholder="Tulis pesan atau harapan untuk kandidat terpilih (dibaca oleh Admin)..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
            {voteError && (
              <p className="mt-3 rounded-lg bg-rose-500/15 p-2.5 text-xs font-medium text-rose-300">
                {voteError}
              </p>
            )}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmCandidate(null)}
                className="min-h-11 flex-1 rounded-xl border border-slate-700 text-sm font-semibold text-slate-300 hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={votingBusy}
                onClick={handleConfirmVote}
                className="min-h-11 flex-1 rounded-xl bg-amber-400 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
              >
                {votingBusy ? 'Mengirim...' : 'Konfirmasi Pilih'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Audit Resi Suara */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#131a27] p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Resi Suara Masuk ({electionType})
              </h3>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Tutup
              </button>
            </div>
            <p className="mb-3 text-xs text-slate-400">
              Suara tercatat anonim dengan kode resi agar warga dapat memverifikasi suaranya masuk.
            </p>
            <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-xl border border-slate-800 p-2">
              {filteredVotes.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">Belum ada suara masuk.</p>
              ) : (
                filteredVotes.map((v) => {
                  const cand = candidates.find((c) => c.id === v.candidate_id);
                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-lg bg-slate-900/80 px-3 py-2 text-xs"
                    >
                      <span className="font-mono font-bold text-amber-400">{v.receipt_code}</span>
                      <span className="text-slate-300">
                        {settings.show_live_results || currentHouse?.role === 'admin'
                          ? `No. 0${cand?.candidate_number ?? '?'} (${cand?.name ?? '-'})`
                          : 'Terkunci'}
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
