'use client';

import { useState } from 'react';
import { Building2, Lock, ShieldCheck, User } from 'lucide-react';
import { loginHouse } from '@/lib/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { House } from '@/types/portal';

interface LoginScreenProps {
  clusterName: string;
  onSuccessLogin: (house: House, pin: string) => void;
}

export default function LoginScreen({ clusterName, onSuccessLogin }: LoginScreenProps) {
  const [loginMode, setLoginMode] = useState<'warga' | 'admin'>('warga');
  const [houseCode, setHouseCode] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function switchMode(mode: 'warga' | 'admin') {
    setLoginMode(mode);
    setError('');
    setPin('');
    setHouseCode(mode === 'admin' ? 'ADMIN' : '');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginHouse(houseCode, pin);
      if (!res.ok || !res.house) {
        setError(res.error || 'Kode Rumah atau PIN salah.');
        return;
      }
      if (loginMode === 'admin' && res.house.role !== 'admin') {
        setError('Akun ini bukan akun Admin/Pengurus.');
        return;
      }
      if (loginMode === 'warga' && res.house.role === 'admin') {
        setError('Silakan gunakan tab Login Admin untuk masuk sebagai pengurus.');
        return;
      }
      onSuccessLogin(res.house, pin.trim());
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0e1116] p-4">
      {/* Ambient Blurred Gate Background */}
      <img
        src="/images/cluster-gate.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-20 blur-xl"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e1116]/70 via-[#0e1116]/60 to-[#0e1116]/90" />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-800/90 bg-[#131a27]/95 shadow-2xl backdrop-blur-md">
        {/* Foto Gerbang XYZ COVE */}
        <div className="relative h-44 w-full overflow-hidden bg-slate-900">
          <img
            src="/images/cluster-gate.jpg"
            alt={clusterName}
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#131a27] via-[#131a27]/40 to-transparent" />
          <div className="absolute bottom-3 left-5 right-5 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-400 ring-1 ring-amber-400/40 backdrop-blur-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">{clusterName}</h1>
              <p className="text-xs text-slate-300">Satu Pintu Layanan & Aspirasi Warga Cluster</p>
            </div>
          </div>
        </div>

        {/* Pilihan Mode Login Warga / Admin */}
        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => switchMode('warga')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                loginMode === 'warga'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Login Warga
            </button>
            <button
              type="button"
              onClick={() => switchMode('admin')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                loginMode === 'admin'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Login Admin
            </button>
          </div>
        </div>

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6 pt-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Lock className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">
              {loginMode === 'warga' ? 'Masuk Akun Rumah Warga' : 'Masuk Panel Admin / Panitia'}
            </h2>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              {loginMode === 'warga' ? 'Kode Blok / No. Rumah' : 'ID Admin'}
            </label>
            <input
              type="text"
              value={houseCode}
              onChange={(e) => setHouseCode(e.target.value.toUpperCase())}
              placeholder={loginMode === 'warga' ? 'Contoh: A1-01' : 'ADMIN'}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm uppercase text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              {loginMode === 'warga' ? 'PIN Rumah' : 'PIN Admin'}
            </label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Masukkan PIN Anda"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              required
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/15 p-2.5 text-xs font-medium text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-11 w-full rounded-xl bg-amber-400 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50"
          >
            {loading
              ? 'Memeriksa...'
              : loginMode === 'warga'
              ? 'Masuk sebagai Warga'
              : 'Masuk sebagai Admin'}
          </button>

          {!isSupabaseConfigured && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <p className="mb-2 text-[11px] font-semibold text-slate-400">
                Mode Demo Lokal (PIN: 123456):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('warga');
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
                    setLoginMode('admin');
                    setHouseCode('ADMIN');
                    setPin('123456');
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Admin / Panitia
                </button>
              </div>
            </div>
          )}

          <p className="pt-1 text-center text-[11px] text-slate-500">
            {loginMode === 'warga'
              ? 'Gunakan Kode Rumah & PIN yang diberikan oleh pengurus cluster.'
              : 'Khusus pengurus RT/RW dan panitia pemilihan cluster.'}
          </p>
        </form>
      </div>
    </div>
  );
}
