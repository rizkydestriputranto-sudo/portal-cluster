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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-md shadow-emerald-600/20">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
              {clusterName}
            </h1>
            <p className="text-[11px] font-medium text-slate-500">
              Portal Pemilihan RT/RW & Keluhan Warga
            </p>
          </div>
        </div>

        {/* Center Tabs (Desktop) */}
        <nav className="hidden items-center gap-1 rounded-2xl bg-slate-100/90 p-1 md:flex">
          <button
            type="button"
            onClick={() => onTabChange('voting')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'voting'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Vote className="h-4 w-4" />
            Pemilihan RT/RW
          </button>

          <button
            type="button"
            onClick={() => onTabChange('complaints')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'complaints'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquareWarning className="h-4 w-4" />
            Keluhan Warga
          </button>

          {currentHouse?.role === 'admin' && (
            <button
              type="button"
              onClick={() => onTabChange('admin')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === 'admin'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Panel Admin
              {pendingComplaintsCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {pendingComplaintsCount}
                </span>
              )}
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
              aria-label="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-sm font-bold text-slate-900">Notifikasi Web</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {unreadCount} baru
                  </span>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {myNotifs.length === 0 ? (
                    <p className="py-5 text-center text-xs text-slate-400">Belum ada notifikasi.</p>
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
                            : 'border border-emerald-200 bg-emerald-50/80 text-slate-900 hover:bg-emerald-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">{n.title}</span>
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
                <p className="text-xs font-extrabold text-emerald-800">{currentHouse.house_code}</p>
                <p className="text-[11px] font-medium text-emerald-700">
                  {currentHouse.resident_name}
                </p>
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
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700"
            >
              <LogIn className="h-4 w-4" />
              <span>Masuk Rumah</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Tabs */}
      <nav className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden">
        <button
          type="button"
          onClick={() => onTabChange('voting')}
          className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition ${
            activeTab === 'voting'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          <Vote className="h-3.5 w-3.5" />
          Pemilihan
        </button>

        <button
          type="button"
          onClick={() => onTabChange('complaints')}
          className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition ${
            activeTab === 'complaints'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          <MessageSquareWarning className="h-3.5 w-3.5" />
          Keluhan
        </button>

        {currentHouse?.role === 'admin' && (
          <button
            type="button"
            onClick={() => onTabChange('admin')}
            className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition ${
              activeTab === 'admin'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
            {pendingComplaintsCount > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 text-[10px] text-white">
                {pendingComplaintsCount}
              </span>
            )}
          </button>
        )}
      </nav>
    </header>
  );
}
