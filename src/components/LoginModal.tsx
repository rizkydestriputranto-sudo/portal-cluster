'use client';

import { useState } from 'react';
import { KeyRound, Lock, X } from 'lucide-react';
import { changeHousePin, loginHouse } from '@/lib/store';
import { House } from '@/types/portal';

interface LoginModalProps {
  mode: 'login' | 'change_pin';
  currentHouse: House | null;
  onClose: () => void;
  onSuccessLogin: (house: House, pin: string) => void;
}

export default function LoginModal({
  mode,
  currentHouse,
  onClose,
  onSuccessLogin,
}: LoginModalProps) {
  const [houseCode, setHouseCode] = useState('');
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginHouse(houseCode, pin);
      if (!res.ok || !res.house) {
        setError(res.error || 'Gagal login.');
      } else {
        onSuccessLogin(res.house, pin.trim());
        onClose();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleChangePin(e: React.FormEvent) {
    e.preventDefault();
    if (!currentHouse) return;
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await changeHousePin(currentHouse.house_code, newPin);
      if (!res.ok) {
        setError(res.error || 'Gagal mengubah PIN.');
      } else {
        setSuccessMsg('PIN berhasil diperbarui!');
        setNewPin('');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#131a27] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
              {mode === 'login' ? <Lock className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {mode === 'login' ? 'Masuk Akun Rumah' : 'Ganti PIN Rumah'}
              </h2>
              <p className="text-xs text-slate-400">
                {mode === 'login'
                  ? 'Gunakan Blok/No. Rumah & PIN dari pengurus'
                  : `Rumah: ${currentHouse?.house_code}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Kode Blok / No. Rumah
              </label>
              <input
                type="text"
                value={houseCode}
                onChange={(e) => setHouseCode(e.target.value.toUpperCase())}
                placeholder="Contoh: A1-01 atau ADMIN"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm uppercase text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN (default: 123456)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                required
              />
            </div>

            {error && <p className="rounded-xl bg-rose-500/15 p-2.5 text-xs font-medium text-rose-300">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50"
            >
              {loading ? 'Memeriksa...' : 'Masuk'}
            </button>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <p className="mb-2 text-[11px] font-semibold text-slate-400">
                Akun Contoh Cepat (PIN: 123456):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHouseCode('A1-02');
                    setPin('123456');
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Warga (A1-02)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHouseCode('ADMIN');
                    setPin('123456');
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Admin / Panitia
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleChangePin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">PIN Baru</label>
              <input
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Minimal 4 digit"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                required
              />
            </div>

            {error && <p className="rounded-xl bg-rose-500/15 p-2.5 text-xs font-medium text-rose-300">{error}</p>}
            {successMsg && (
              <p className="rounded-xl bg-emerald-500/15 p-2.5 text-xs font-medium text-emerald-300">
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50"
            >
              {loading ? 'Menyimpan...' : 'Simpan PIN Baru'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
