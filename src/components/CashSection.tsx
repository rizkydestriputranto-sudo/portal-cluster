'use client';

import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Receipt, Wallet } from 'lucide-react';
import { CashEntry } from '@/types/portal';

interface CashSectionProps {
  entries: CashEntry[];
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CashSection({ entries }: CashSectionProps) {
  const [filterType, setFilterType] = useState<'ALL' | 'Masuk' | 'Keluar'>('ALL');

  const totalMasuk = entries
    .filter((e) => e.type === 'Masuk')
    .reduce((acc, e) => acc + Number(e.amount), 0);
  const totalKeluar = entries
    .filter((e) => e.type === 'Keluar')
    .reduce((acc, e) => acc + Number(e.amount), 0);
  const saldoAkhir = totalMasuk - totalKeluar;

  const visible = entries.filter((e) => (filterType === 'ALL' ? true : e.type === filterType));

  return (
    <div className="space-y-6">
      {/* Header & Ringkasan Saldo */}
      <section className="rounded-2xl border border-slate-800 bg-[#131a27] p-5 shadow-lg sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Transparansi Kas Warga
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Catatan pemasukan iuran dan pengeluaran operasional cluster secara terbuka.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-300">
            <Wallet className="h-4 w-4" />
            Laporan Real-Time
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-slate-800 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs font-medium text-slate-400">Saldo Kas Saat Ini</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-amber-400">
              {formatRupiah(saldoAkhir)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs font-medium text-slate-400">Total Pemasukan</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-400">
              {formatRupiah(totalMasuk)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs font-medium text-slate-400">Total Pengeluaran</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-rose-400">
              {formatRupiah(totalKeluar)}
            </p>
          </div>
        </div>
      </section>

      {/* Filter */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex rounded-xl border border-slate-800 bg-[#131a27] p-1">
          {(['ALL', 'Masuk', 'Keluar'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                filterType === t ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t === 'ALL' ? 'Semua Transaksi' : t}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400">{visible.length} catatan</span>
      </div>

      {/* Daftar Mutasi Kas */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#131a27] p-10 text-center text-sm text-slate-400">
          Belum ada catatan transaksi kas warga.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-[#131a27] p-4 shadow-md sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    item.type === 'Masuk'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {item.type === 'Masuk' ? (
                    <ArrowDownLeft className="h-5 w-5" />
                  ) : (
                    <ArrowUpRight className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-500">{item.transaction_date}</span>
                  </div>
                  <h4 className="mt-1 text-sm font-bold text-white sm:text-base">{item.title}</h4>
                  {item.note && <p className="mt-0.5 text-xs text-slate-400">{item.note}</p>}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <span
                  className={`text-base font-bold tabular-nums ${
                    item.type === 'Masuk' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {item.type === 'Masuk' ? '+' : '-'} {formatRupiah(Number(item.amount))}
                </span>
                {item.receipt_url && (
                  <a
                    href={item.receipt_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-amber-300 hover:bg-slate-800"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    Lihat Nota
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
