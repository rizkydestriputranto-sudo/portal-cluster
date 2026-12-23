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
} from 'lucide-react';
import { House, WebNotification } from '@/types/portal';

export type ActiveTab = 'voting' | 'complaints' | 'admin';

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
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-slate-900 sm:text-lg">
              {clusterName}
            </h1>
            <p className="text-xs text-slate-500">Portal Pemilihan RT/RW & Keluhan Warga</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Lonceng Notifikasi Dalam Web */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100"
              aria-label="Notifikasi"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-sm font-bold text-slate-900">Notifikasi Web</span>
                  <span className="text-xs text-slate-500">{unreadCount} belum dibaca</span>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto">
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
                        className={`w-full rounded-xl p-2.5 text-left transition ${
                          n.is_read
                            ? 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                            : 'border border-emerald-200 bg-emerald-50/70 text-slate-900 hover:bg-emerald-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{n.title}</span>
                          {!n.is_read && <span className="h-2 w-2 rounded-full bg-emerald-600" />}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {currentHouse ? (
            <div className="flex items-center gap-1.5">
              <div className="hidden rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-right sm:block">
                <p className="text-xs font-bold text-emerald-800">{currentHouse.house_code}</p>
                <p className="text-[11px] text-emerald-700">{currentHouse.resident_name}</p>
              </div>
              <button
                type="button"
                onClick={onOpenChangePin}
                title="Ganti PIN"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <KeyRound className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Keluar"
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <LogIn className="h-4 w-4" />
              <span>Masuk Rumah</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2.5">
        <button
          type="button"
          onClick={() => onTabChange('voting')}
          className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'voting'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Vote className="h-4 w-4" />
          Pemilihan RT/RW (Live)
        </button>

        <button
          type="button"
          onClick={() => onTabChange('complaints')}
          className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'complaints'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <MessageSquareWarning className="h-4 w-4" />
          Keluhan Warga
        </button>

        {currentHouse?.role === 'admin' && (
          <button
            type="button"
            onClick={() => onTabChange('admin')}
            className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'admin'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin & Upload Calon
            {pendingComplaintsCount > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {pendingComplaintsCount}
              </span>
            )}
          </button>
        )}
      </nav>
    </header>
  );
}
