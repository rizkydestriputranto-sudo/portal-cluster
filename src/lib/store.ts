import {
  Candidate,
  CashEntry,
  Complaint,
  ComplaintStatus,
  ElectionSettings,
  ElectionType,
  House,
  Role,
  VoteRecord,
  WebNotification,
} from '@/types/portal';
import { isSupabaseConfigured, supabase } from './supabase';

export interface PortalState {
  houses: House[];
  settings: ElectionSettings;
  candidates: Candidate[];
  votes: VoteRecord[];
  complaints: Complaint[];
  notifications: WebNotification[];
  cashLedger: CashEntry[];
}

const DEMO_STORAGE_KEY = 'portal_cluster_demo_v1';
const DEMO_CHANNEL_NAME = 'portal_cluster_sync';

function nowIso() {
  return new Date().toISOString();
}

function uid() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createInitialDemoState(): PortalState {
  const now = nowIso();
  const c1Id = uid();
  const c2Id = uid();
  const c3Id = uid();

  return {
    houses: [
      {
        id: uid(),
        house_code: 'ADMIN',
        resident_name: 'Pengurus & Panitia Cluster',
        pin: '123456',
        role: 'admin',
        has_voted_rt: false,
        has_voted_rw: false,
        voted_rt_at: null,
        voted_rw_at: null,
        created_at: now,
      },
      {
        id: uid(),
        house_code: 'A1-01',
        resident_name: 'Bpk. Andi Wijaya',
        pin: '123456',
        role: 'warga',
        has_voted_rt: true,
        has_voted_rw: false,
        voted_rt_at: now,
        voted_rw_at: null,
        created_at: now,
      },
      {
        id: uid(),
        house_code: 'A1-02',
        resident_name: 'Ibu Sari Lestari',
        pin: '123456',
        role: 'warga',
        has_voted_rt: false,
        has_voted_rw: false,
        voted_rt_at: null,
        voted_rw_at: null,
        created_at: now,
      },
      {
        id: uid(),
        house_code: 'A1-03',
        resident_name: 'Bpk. Hendra Kusuma',
        pin: '123456',
        role: 'warga',
        has_voted_rt: true,
        has_voted_rw: false,
        voted_rt_at: now,
        voted_rw_at: null,
        created_at: now,
      },
      {
        id: uid(),
        house_code: 'A2-01',
        resident_name: 'Bpk. Rudi Hartono',
        pin: '123456',
        role: 'warga',
        has_voted_rt: false,
        has_voted_rw: false,
        voted_rt_at: null,
        voted_rw_at: null,
        created_at: now,
      },
    ],
    settings: {
      id: 1,
      cluster_name: 'Cluster Harmoni Residence',
      is_rt_open: true,
      is_rw_open: true,
      show_live_results: true,
      updated_at: now,
    },
    candidates: [
      {
        id: c1Id,
        election_type: 'RT',
        candidate_number: 1,
        name: 'Bpk. Budi Santoso',
        house_code: 'A1-05',
        photo_url: null,
        vision: 'Mewujudkan lingkungan RT yang aman, bersih, transparan, dan guyub antar warga.',
        mission:
          'Optimalisasi CCTV & patroli satpam 24 jam\nJadwal angkut sampah & kerja bakti rutin\nLaporan kas RT transparan setiap bulan via web',
        created_at: now,
      },
      {
        id: c2Id,
        election_type: 'RT',
        candidate_number: 2,
        name: 'Bpk. Rahmat Hidayat',
        house_code: 'B2-08',
        photo_url: null,
        vision: 'Cluster modern, nyaman untuk keluarga, dan tanggap terhadap keluhan warga.',
        mission:
          'Perbaikan lampu jalan & fasilitas taman bermain\nSistem satu pintu tamu berbasis digital\nProgram bank sampah & penghijauan blok',
        created_at: now,
      },
      {
        id: c3Id,
        election_type: 'RW',
        candidate_number: 1,
        name: 'Bpk. H. Darmawan',
        house_code: 'C1-01',
        photo_url: null,
        vision: 'Sinergi antar RT untuk kenyamanan dan keamanan seluruh kawasan cluster.',
        mission:
          'Koordinasi keamanan gerbang utama cluster\nPemeliharaan jalan utama & saluran drainase\nDana sosial & tanggap darurat warga',
        created_at: now,
      },
    ],
    votes: [
      {
        id: uid(),
        election_type: 'RT',
        candidate_id: c1Id,
        receipt_code: '#V-9A21BC',
        created_at: now,
      },
      {
        id: uid(),
        election_type: 'RT',
        candidate_id: c2Id,
        receipt_code: '#V-4F77DE',
        created_at: now,
      },
    ],
    complaints: [
      {
        id: uid(),
        house_code: 'A1-02',
        reporter_name: 'Ibu Sari Lestari',
        category: 'Fasum & Jalan',
        title: 'Lampu PJU dekat taman Blok A1 mati',
        description: 'Sudah 2 malam lampu jalan di tikungan taman Blok A1 padam, area jadi agak gelap saat malam.',
        location: 'Tikungan Taman Blok A1',
        is_public: true,
        status: 'Diproses',
        photo_urls: [],
        resolution_note: 'Teknisi cluster sudah menjadwalkan penggantian bohlam sore ini.',
        resolution_photo_url: null,
        created_at: now,
        updated_at: now,
      },
    ],
    notifications: [
      {
        id: uid(),
        target_house_code: 'ALL',
        title: 'Pemilihan RT & RW Dibuka',
        message: 'Silakan gunakan hak pilih Anda melalui menu Pemilihan RT/RW. Live count berjalan real-time!',
        link: 'voting',
        is_read: false,
        created_at: now,
      },
    ],
    cashLedger: [
      {
        id: uid(),
        type: 'Masuk',
        title: 'Iuran Kas Bulanan Warga (Desember)',
        category: 'Iuran Warga',
        amount: 2400000,
        transaction_date: now.slice(0, 10),
        note: 'Setoran 24 rumah @ Rp 100.000',
        receipt_url: null,
        created_at: now,
      },
      {
        id: uid(),
        type: 'Keluar',
        title: 'Perbaikan Lampu PJU & Taman Blok A1',
        category: 'Fasum & Listrik',
        amount: 450000,
        transaction_date: now.slice(0, 10),
        note: 'Penggantian 3 unit bohlam LED + jasa teknisi',
        receipt_url: null,
        created_at: now,
      },
    ],
  };
}

function getDemoState(): PortalState {
  if (typeof window === 'undefined') return createInitialDemoState();
  const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
  if (!raw) {
    const initial = createInitialDemoState();
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(raw) as PortalState;
  } catch {
    const initial = createInitialDemoState();
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
}

function saveDemoState(state: PortalState) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(DEMO_CHANNEL_NAME);
    channel.postMessage('updated');
    channel.close();
  }
}

export async function fetchAllData(): Promise<PortalState> {
  if (isSupabaseConfigured && supabase) {
    const [housesRes, settingsRes, candidatesRes, votesRes, complaintsRes, notifRes, cashRes] = await Promise.all([
      supabase.from('houses').select('id,house_code,resident_name,role,has_voted_rt,has_voted_rw,voted_rt_at,voted_rw_at,created_at').order('house_code'),
      supabase.from('election_settings').select('*').eq('id', 1).single(),
      supabase.from('candidates').select('*').order('candidate_number'),
      supabase.from('votes').select('*').order('created_at', { ascending: false }),
      supabase.from('complaints').select('*').order('created_at', { ascending: false }),
      supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('cash_ledger').select('*').order('transaction_date', { ascending: false }),
    ]);

    return {
      houses: (housesRes.data as House[]) || [],
      settings: (settingsRes.data as ElectionSettings) || createInitialDemoState().settings,
      candidates: (candidatesRes.data as Candidate[]) || [],
      votes: (votesRes.data as VoteRecord[]) || [],
      complaints: (complaintsRes.data as Complaint[]) || [],
      notifications: (notifRes.data as WebNotification[]) || [],
      cashLedger: (cashRes.data as CashEntry[]) || [],
    };
  }

  return getDemoState();
}

export function subscribeRealtime(onUpdate: () => void): () => void {
  if (isSupabaseConfigured && supabase) {
    const channel = supabase
      .channel('portal-cluster-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'votes' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'houses' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'candidates' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'election_settings' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'complaints' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, onUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cash_ledger' }, onUpdate)
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }

  if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(DEMO_CHANNEL_NAME);
    channel.onmessage = () => onUpdate();
    return () => channel.close();
  }

  return () => {};
}

export async function loginHouse(houseCode: string, pin: string): Promise<{ ok: boolean; house?: House; error?: string }> {
  const code = houseCode.trim().toUpperCase();
  const cleanPin = pin.trim();

  if (!code || !cleanPin) {
    return { ok: false, error: 'Masukkan Kode Rumah dan PIN.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('houses')
      .select('id,house_code,resident_name,role,has_voted_rt,has_voted_rw,voted_rt_at,voted_rw_at,created_at')
      .ilike('house_code', code)
      .eq('pin', cleanPin)
      .maybeSingle();

    if (error) return { ok: false, error: error.message };
    if (!data) return { ok: false, error: 'Kode Rumah atau PIN salah.' };
    return { ok: true, house: data as House };
  }

  const state = getDemoState();
  const found = state.houses.find((h) => h.house_code.toUpperCase() === code && h.pin === cleanPin);
  if (!found) return { ok: false, error: 'Kode Rumah atau PIN salah.' };
  const { pin: _pin, ...safeHouse } = found;
  void _pin;
  return { ok: true, house: safeHouse };
}

export async function changeHousePin(houseCode: string, newPin: string): Promise<{ ok: boolean; error?: string }> {
  const cleanPin = newPin.trim();
  if (cleanPin.length < 4) {
    return { ok: false, error: 'PIN minimal 4 digit.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('houses').update({ pin: cleanPin }).ilike('house_code', houseCode);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const state = getDemoState();
  state.houses = state.houses.map((h) =>
    h.house_code.toUpperCase() === houseCode.toUpperCase() ? { ...h, pin: cleanPin } : h
  );
  saveDemoState(state);
  return { ok: true };
}

export async function castVote(
  houseCode: string,
  pin: string,
  electionType: ElectionType,
  candidateId: string,
  comment?: string
): Promise<{ ok: boolean; receipt_code?: string; error?: string }> {
  const cleanComment = comment?.trim() || null;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('cast_vote', {
      p_house_code: houseCode,
      p_pin: pin,
      p_election_type: electionType,
      p_candidate_id: candidateId,
      p_comment: cleanComment,
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: boolean; receipt_code?: string; error?: string };
  }

  const state = getDemoState();
  const idx = state.houses.findIndex((h) => h.house_code.toUpperCase() === houseCode.toUpperCase() && h.pin === pin);
  if (idx === -1) return { ok: false, error: 'Kode rumah atau PIN tidak valid.' };

  if (electionType === 'RT' && !state.settings.is_rt_open) {
    return { ok: false, error: 'Pemilihan Ketua RT sedang ditutup.' };
  }
  if (electionType === 'RW' && !state.settings.is_rw_open) {
    return { ok: false, error: 'Pemilihan Ketua RW sedang ditutup.' };
  }

  const house = state.houses[idx];
  if (electionType === 'RT' && house.has_voted_rt) {
    return { ok: false, error: 'Rumah Anda sudah menggunakan hak pilih RT.' };
  }
  if (electionType === 'RW' && house.has_voted_rw) {
    return { ok: false, error: 'Rumah Anda sudah menggunakan hak pilih RW.' };
  }

  const receipt = `#V-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  state.votes.unshift({
    id: uid(),
    election_type: electionType,
    candidate_id: candidateId,
    receipt_code: receipt,
    comment: cleanComment,
    created_at: nowIso(),
  });

  state.houses[idx] = {
    ...house,
    has_voted_rt: electionType === 'RT' ? true : house.has_voted_rt,
    voted_rt_at: electionType === 'RT' ? nowIso() : house.voted_rt_at,
    has_voted_rw: electionType === 'RW' ? true : house.has_voted_rw,
    voted_rw_at: electionType === 'RW' ? nowIso() : house.voted_rw_at,
  };

  saveDemoState(state);
  return { ok: true, receipt_code: receipt };
}

export async function saveCandidate(
  input: Omit<Candidate, 'id' | 'created_at'> & { id?: string }
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    if (input.id) {
      const { id, ...rest } = input;
      const { error } = await supabase.from('candidates').update(rest).eq('id', id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase.from('candidates').insert(input);
      if (error) throw new Error(error.message);
    }
    return;
  }

  const state = getDemoState();
  if (input.id) {
    state.candidates = state.candidates.map((c) => (c.id === input.id ? { ...c, ...input } : c));
  } else {
    state.candidates.push({
      ...input,
      id: uid(),
      created_at: nowIso(),
    });
  }
  saveDemoState(state);
}

export async function deleteCandidate(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('candidates').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const state = getDemoState();
  state.candidates = state.candidates.filter((c) => c.id !== id);
  state.votes = state.votes.filter((v) => v.candidate_id !== id);
  saveDemoState(state);
}

export async function updateSettings(partial: Partial<ElectionSettings>): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('election_settings')
      .update({ ...partial, updated_at: nowIso() })
      .eq('id', 1);
    if (error) throw new Error(error.message);
    return;
  }

  const state = getDemoState();
  state.settings = { ...state.settings, ...partial, updated_at: nowIso() };
  saveDemoState(state);
}

export async function createComplaint(
  input: Omit<Complaint, 'id' | 'status' | 'resolution_note' | 'resolution_photo_url' | 'created_at' | 'updated_at'>
): Promise<void> {
  const notifPayload = {
    target_house_code: 'ADMIN',
    title: `Keluhan Baru (${input.category})`,
    message: `${input.house_code}: ${input.title}`,
    link: 'admin',
    is_read: false,
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('complaints').insert({
      ...input,
      status: 'Menunggu',
    });
    if (error) throw new Error(error.message);
    await supabase.from('notifications').insert(notifPayload);
    return;
  }

  const state = getDemoState();
  const now = nowIso();
  state.complaints.unshift({
    ...input,
    id: uid(),
    status: 'Menunggu',
    resolution_note: null,
    resolution_photo_url: null,
    created_at: now,
    updated_at: now,
  });
  state.notifications.unshift({
    ...notifPayload,
    id: uid(),
    created_at: now,
  });
  saveDemoState(state);
}

export async function updateComplaintStatus(
  complaint: Complaint,
  status: ComplaintStatus,
  resolutionNote: string,
  resolutionPhotoUrl: string | null
): Promise<void> {
  const notifPayload = {
    target_house_code: complaint.house_code,
    title: `Status Keluhan: ${status}`,
    message: `"${complaint.title}" kini berstatus ${status}.`,
    link: 'complaints',
    is_read: false,
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('complaints')
      .update({
        status,
        resolution_note: resolutionNote || null,
        resolution_photo_url: resolutionPhotoUrl,
        updated_at: nowIso(),
      })
      .eq('id', complaint.id);
    if (error) throw new Error(error.message);
    await supabase.from('notifications').insert(notifPayload);
    return;
  }

  const state = getDemoState();
  const now = nowIso();
  state.complaints = state.complaints.map((c) =>
    c.id === complaint.id
      ? {
          ...c,
          status,
          resolution_note: resolutionNote || null,
          resolution_photo_url: resolutionPhotoUrl,
          updated_at: now,
        }
      : c
  );
  state.notifications.unshift({
    ...notifPayload,
    id: uid(),
    created_at: now,
  });
  saveDemoState(state);
}

export async function createHouse(input: {
  house_code: string;
  resident_name: string;
  pin: string;
  role: Role;
}): Promise<void> {
  const cleanCode = input.house_code.trim().toUpperCase();
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('houses').insert({
      house_code: cleanCode,
      resident_name: input.resident_name.trim(),
      pin: input.pin.trim(),
      role: input.role,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const state = getDemoState();
  if (state.houses.some((h) => h.house_code.toUpperCase() === cleanCode)) {
    throw new Error('Kode rumah sudah terdaftar.');
  }
  state.houses.push({
    id: uid(),
    house_code: cleanCode,
    resident_name: input.resident_name.trim(),
    pin: input.pin.trim(),
    role: input.role,
    has_voted_rt: false,
    has_voted_rw: false,
    voted_rt_at: null,
    voted_rw_at: null,
    created_at: nowIso(),
  });
  saveDemoState(state);
}

export async function resetHousePin(id: string, newPin: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('houses').update({ pin: newPin }).eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const state = getDemoState();
  state.houses = state.houses.map((h) => (h.id === id ? { ...h, pin: newPin } : h));
  saveDemoState(state);
}

export async function deleteHouse(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('houses').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const state = getDemoState();
  state.houses = state.houses.filter((h) => h.id !== id);
  saveDemoState(state);
}

export async function markNotificationRead(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    return;
  }
  const state = getDemoState();
  state.notifications = state.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n));
  saveDemoState(state);
}

export async function pushAnnouncement(title: string, message: string): Promise<void> {
  const payload = {
    target_house_code: 'ALL',
    title,
    message,
    link: 'voting',
    is_read: false,
  };
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('notifications').insert(payload);
    if (error) throw new Error(error.message);
    return;
  }
  const state = getDemoState();
  state.notifications.unshift({
    ...payload,
    id: uid(),
    created_at: nowIso(),
  });
  saveDemoState(state);
}

export async function createCashEntry(
  input: Omit<CashEntry, 'id' | 'created_at'>
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('cash_ledger').insert(input);
    if (error) throw new Error(error.message);
    return;
  }
  const state = getDemoState();
  state.cashLedger = state.cashLedger || [];
  state.cashLedger.unshift({
    ...input,
    id: uid(),
    created_at: nowIso(),
  });
  saveDemoState(state);
}

export async function deleteCashEntry(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('cash_ledger').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const state = getDemoState();
  state.cashLedger = (state.cashLedger || []).filter((c) => c.id !== id);
  saveDemoState(state);
}
