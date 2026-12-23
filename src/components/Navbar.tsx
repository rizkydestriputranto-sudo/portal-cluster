'use client';

import { useState } from 'react';
import {
  Bell,
  Building2,
  KeyRound,
  LogIn,
  LogOut,
  MessageSquareWarning,
  ShieldCheck,
  Vote,
  Wallet,
} from 'lucide-react';
import { House, WebNotification } from '@/types/portal';

export type ActiveTab = 'voting' | 'complaints' | 'cash' | 'admin';

interface NavbarProps {
  clusterName: string;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentHouse: House | null;
  notifications: WebNotification[];
  pendingComplaintsCount: number;
  onOpenLogin: () => void;
  onOpenChangePin: () => void;
  onLogout: () => void;
  onMarkRead: (id: string) => void;
}

export default function Navbar({
  clusterName,
  activeTab,
  onTabChange,
  currentHouse,
  notifications,
  pendingComplaintsCount,
  onOpenLogin,
  onOpenChangePin,
  onLogout,
  onMarkRead,
}: NavbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);

  const myNotifs = notifications.filter((n) => {
    if (n.target_house_code === 'ALL') return true;
    if (!currentHouse) return false;
    if (currentHouse.role === 'admin' && n.target_house_code === 'ADMIN') return true;
    return n.target_house_code.toUpperCase() === currentHouse.house_code.toUpperCase();
  });

  const unreadCount = myNotifs.filter((n) => !n.is_read).length;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0d121c]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30">
            <Building2 className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
              {clusterName}
            </h1>
            <p className="text-[11px] text-slate-400">Satu Pintu Layanan & Aspirasi Warga Cluster</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 rounded-xl border border-slate-800 bg-[#131a27] p-1 md:flex">
          <button
            type="button"
            onClick={() => onTabChange('voting')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'voting'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Vote className="h-3.5 w-3.5" />
            Pemilihan RT/RW
          </button>

          <button
            type="button"
            onClick={() => onTabChange('complaints')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'complaints'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquareWarning className="h-3.5 w-3.5" />
            Keluhan Warga
          </button>

          <button
            type="button"
            onClick={() => onTabChange('cash')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'cash'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wallet className="h-3.5 w-3.5" />
            Kas Warga
          </button>

          {currentHouse?.role === 'admin' && (
            <button
              type="button"
              onClick={() => onTabChange('admin')}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === 'admin'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
              {pendingComplaintsCount > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {pendingComplaintsCount}
                </span>
              )}
            </button>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#131a27] text-slate-300 transition hover:bg-slate-800 hover:text-white"
              aria-label="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-[#0d121c]">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-800 bg-[#131a27] p-3 shadow-2xl">
                <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-white">Notifikasi</span>
                  <span className="text-[11px] text-slate-400">{unreadCount} belum dibaca</span>
                </div>
                <div className="max-h-72 space-y-1.5 overflow-y-auto">
                  {myNotifs.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-500">Belum ada notifikasi.</p>
                  ) : (
                    myNotifs.slice(0, 15).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onMarkRead(n.id);
                          if (n.link === 'voting' || n.link === 'complaints' || n.link === 'admin') {
                            if (n.link !== 'admin' || currentHouse?.role === 'admin') {
                              onTabChange(n.link);
                            }
                          }
                          setNotifOpen(false);
                        }}
                        className={`w-full rounded-lg p-2.5 text-left transition ${
                          n.is_read
                            ? 'bg-slate-900/60 text-slate-400 hover:bg-slate-800'
                            : 'border border-amber-400/20 bg-amber-400/10 text-slate-100 hover:bg-amber-400/15'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{n.title}</span>
                          {!n.is_read && <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {currentHouse ? (
            <div className="flex items-center gap-1.5">
              <div className="hidden rounded-lg border border-slate-800 bg-[#131a27] px-2.5 py-1 text-right sm:block">
                <p className="text-xs font-bold text-amber-400">{currentHouse.house_code}</p>
                <p className="text-[11px] text-slate-400">{currentHouse.resident_name}</p>
              </div>
              <button
                type="button"
                onClick={onOpenChangePin}
                title="Ganti PIN"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#131a27] text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <KeyRound className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Keluar"
                className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-800 bg-[#131a27] px-3 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk Rumah</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="mx-auto flex max-w-6xl gap-1 border-t border-slate-800/80 px-4 py-2 md:hidden">
        <button
          type="button"
          onClick={() => onTabChange('voting')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
            activeTab === 'voting'
              ? 'bg-slate-800 text-white'
              : 'bg-[#131a27] text-slate-400'
          }`}
        >
          <Vote className="h-3.5 w-3.5" />
          Pemilihan
        </button>

        <button
          type="button"
          onClick={() => onTabChange('complaints')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
            activeTab === 'complaints'
              ? 'bg-slate-800 text-white'
              : 'bg-[#131a27] text-slate-400'
          }`}
        >
          <MessageSquareWarning className="h-3.5 w-3.5" />
          Keluhan
        </button>

        <button
          type="button"
          onClick={() => onTabChange('cash')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
            activeTab === 'cash'
              ? 'bg-slate-800 text-white'
              : 'bg-[#131a27] text-slate-400'
          }`}
        >
          <Wallet className="h-3.5 w-3.5" />
          Kas
        </button>

        {currentHouse?.role === 'admin' && (
          <button
            type="button"
            onClick={() => onTabChange('admin')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              activeTab === 'admin'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-[#131a27] text-slate-400'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
            {pendingComplaintsCount > 0 && (
              <span className="rounded-full bg-rose-600 px-1.5 text-[10px] text-white">
                {pendingComplaintsCount}
              </span>
            )}
          </button>
        )}
      </nav>
    </header>
  );
}
