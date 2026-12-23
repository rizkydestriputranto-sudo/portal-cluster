'use client';

import { useCallback, useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import AdminSection from '@/components/AdminSection';
import CashSection from '@/components/CashSection';
import ComplaintSection from '@/components/ComplaintSection';
import LoginModal from '@/components/LoginModal';
import LoginScreen from '@/components/LoginScreen';
import Navbar, { ActiveTab } from '@/components/Navbar';
import VotingSection from '@/components/VotingSection';
import {
  fetchAllData,
  markNotificationRead,
  PortalState,
  subscribeRealtime,
} from '@/lib/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Candidate, House } from '@/types/portal';

const SESSION_KEY = 'portal_cluster_session_v1';

export default function HomePage() {
  const [data, setData] = useState<PortalState | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('voting');
  const [currentHouseCode, setCurrentHouseCode] = useState<string | null>(null);
  const [currentPin, setCurrentPin] = useState<string>('');
  const [modalMode, setModalMode] = useState<'login' | 'change_pin' | null>(null);
  const [editCandidateTarget, setEditCandidateTarget] = useState<Candidate | null>(null);

  const loadData = useCallback(async () => {
    const res = await fetchAllData();
    setData(res);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = window.sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as { houseCode: string; pin: string };
          setCurrentHouseCode(parsed.houseCode);
          setCurrentPin(parsed.pin);
        } catch {
          window.sessionStorage.removeItem(SESSION_KEY);
        }
      }
    }
    loadData();
    const unsubscribe = subscribeRealtime(() => {
      loadData();
    });
    return () => unsubscribe();
  }, [loadData]);

  const currentHouse: House | null =
    data && currentHouseCode
      ? data.houses.find((h) => h.house_code.toUpperCase() === currentHouseCode.toUpperCase()) ||
        null
      : null;

  function handleSuccessLogin(house: House, pin: string) {
    setCurrentHouseCode(house.house_code);
    setCurrentPin(pin);
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ houseCode: house.house_code, pin })
      );
    }
  }

  function handleLogout() {
    setCurrentHouseCode(null);
    setCurrentPin('');
    if (activeTab === 'admin') setActiveTab('voting');
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0f17]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-amber-400 border-t-transparent" />
          <p className="text-sm font-semibold text-slate-300">Memuat Portal Warga Cluster...</p>
        </div>
      </div>
    );
  }

  const pendingComplaintsCount = data.complaints.filter((c) => c.status === 'Menunggu').length;

  // Wajib login terlebih dahulu sebelum melihat isi portal & menu-menu
  if (!currentHouse) {
    return (
      <LoginScreen
        clusterName={data.settings.cluster_name}
        onSuccessLogin={handleSuccessLogin}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      <Navbar
        clusterName={data.settings.cluster_name}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentHouse={currentHouse}
        notifications={data.notifications}
        pendingComplaintsCount={pendingComplaintsCount}
        onOpenLogin={() => setModalMode('login')}
        onOpenChangePin={() => setModalMode('change_pin')}
        onLogout={handleLogout}
        onMarkRead={async (id) => {
          await markNotificationRead(id);
          loadData();
        }}
      />

      {!isSupabaseConfigured && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2">
          <div className="mx-auto flex max-w-6xl items-center gap-2 text-xs text-amber-900">
            <Info className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong>Mode Demo Lokal:</strong> Semua fitur (upload foto, voting live, keluhan,
              notifikasi web) sudah aktif untuk dicoba. Untuk online ke semua HP/GSM, isi{' '}
              <code className="rounded bg-amber-100 px-1">.env.local</code> dengan Supabase URL &
              Anon Key lalu deploy ke Vercel.
            </span>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {activeTab === 'voting' && (
          <VotingSection
            settings={data.settings}
            candidates={data.candidates}
            votes={data.votes}
            houses={data.houses}
            currentHouse={currentHouse}
            currentPin={currentPin}
            onOpenLogin={() => setModalMode('login')}
            onVoteSuccess={loadData}
            onEditCandidate={(c) => {
              setEditCandidateTarget(c);
              setActiveTab('admin');
            }}
          />
        )}

        {activeTab === 'complaints' && (
          <ComplaintSection
            complaints={data.complaints}
            currentHouse={currentHouse}
            onOpenLogin={() => setModalMode('login')}
            onRefresh={loadData}
          />
        )}

        {activeTab === 'cash' && <CashSection entries={data.cashLedger} />}

        {activeTab === 'admin' && currentHouse?.role === 'admin' && (
          <AdminSection
            settings={data.settings}
            candidates={data.candidates}
            votes={data.votes}
            complaints={data.complaints}
            houses={data.houses}
            cashLedger={data.cashLedger}
            initialEditCandidate={editCandidateTarget}
            onClearInitialEdit={() => setEditCandidateTarget(null)}
            onRefresh={loadData}
          />
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0d121c] py-4 text-center text-xs text-slate-500">
        {data.settings.cluster_name} • Portal E-Voting RT/RW & Keluhan Warga
      </footer>

      {modalMode && (
        <LoginModal
          mode={modalMode}
          currentHouse={currentHouse}
          onClose={() => setModalMode(null)}
          onSuccessLogin={handleSuccessLogin}
        />
      )}
    </div>
  );
}
