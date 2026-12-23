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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              {mode === 'login' ? <Lock className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {mode === 'login' ? 'Masuk Akun Rumah' : 'Ganti PIN Rumah'}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === 'login'
                  ? 'Gunakan Blok/No. Rumah & PIN dari pengurus'
                  : `Rumah: ${currentHouse?.house_code}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kode Blok / No. Rumah
              </label>
              <input
                type="text"
                value={houseCode}
                onChange={(e) => setHouseCode(e.target.value.toUpperCase())}
                placeholder="Contoh: A1-01 atau ADMIN"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase text-slate-900 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN (default: 123456)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            {error && <p className="rounded-xl bg-rose-50 p-2.5 text-xs font-medium text-rose-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? 'Memeriksa...' : 'Masuk'}
            </button>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-[11px] font-semibold text-slate-600">
                Akun Contoh Cepat (PIN: 123456):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHouseCode('A1-02');
                    setPin('123456');
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Warga (A1-02)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHouseCode('ADMIN');
                    setPin('123456');
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Admin / Panitia
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleChangePin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">PIN Baru</label>
              <input
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Minimal 4 digit"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            {error && <p className="rounded-xl bg-rose-50 p-2.5 text-xs font-medium text-rose-700">{error}</p>}
            {successMsg && (
              <p className="rounded-xl bg-emerald-50 p-2.5 text-xs font-medium text-emerald-700">
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? 'Menyimpan...' : 'Simpan PIN Baru'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
