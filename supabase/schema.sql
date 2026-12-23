-- ============================================================================
-- PORTAL WARGA CLUSTER: E-Voting RT/RW Live + Keluhan Warga + Notifikasi Web
-- Jalankan script ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tabel Rumah / Akun Warga (1 Rumah = 1 Akun)
create table if not exists public.houses (
  id uuid primary key default gen_random_uuid(),
  house_code text unique not null,          -- Contoh: 'A1-01', 'B2-10', 'ADMIN'
  resident_name text not null,              -- Nama kepala keluarga / penghuni
  pin text not null,                        -- PIN 6 digit (default awal misal '123456')
  role text not null default 'warga' check (role in ('warga', 'admin')),
  has_voted_rt boolean not null default false,
  has_voted_rw boolean not null default false,
  voted_rt_at timestamptz,
  voted_rw_at timestamptz,
  created_at timestamptz not null default now()
);

-- 2. Tabel Pengaturan Pemilihan (Buka/Tutup & Mode Live)
create table if not exists public.election_settings (
  id int primary key default 1,
  cluster_name text not null default 'Cluster Harmoni',
  is_rt_open boolean not null default true,
  is_rw_open boolean not null default true,
  show_live_results boolean not null default true, -- true = live grafik suara, false = hanya live partisipasi
  updated_at timestamptz not null default now()
);

insert into public.election_settings (id, cluster_name, is_rt_open, is_rw_open, show_live_results)
values (1, 'Cluster Harmoni', true, true, true)
on conflict (id) do nothing;

-- 3. Tabel Kandidat RT/RW (Upload Foto Manual + Profil + Visi Misi)
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  election_type text not null check (election_type in ('RT', 'RW')),
  candidate_number int not null,
  name text not null,
  house_code text not null,
  photo_url text,
  vision text not null,
  mission text not null,
  created_at timestamptz not null default now()
);

-- 4. Tabel Suara Masuk (Anonim - Tidak menyimpan house_id agar Luber & Jurdil)
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  election_type text not null check (election_type in ('RT', 'RW')),
  candidate_id uuid not null references public.candidates(id) on delete cascade,
  receipt_code text unique not null,
  comment text,
  created_at timestamptz not null default now()
);

-- 5. Tabel Keluhan Warga (Publik / Privat + Foto Before-After)
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  house_code text not null,
  reporter_name text not null,
  category text not null check (category in ('Keamanan', 'Kebersihan', 'Fasum & Jalan', 'Ketertiban', 'Lainnya')),
  title text not null,
  description text not null,
  location text not null,
  is_public boolean not null default true,
  status text not null default 'Menunggu' check (status in ('Menunggu', 'Diproses', 'Selesai')),
  photo_urls text[] not null default '{}',
  resolution_note text,
  resolution_photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Tabel Notifikasi Dalam Web
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  target_house_code text not null, -- 'ALL', 'ADMIN', atau kode rumah spesifik misal 'A1-01'
  title text not null,
  message text not null,
  link text default '/',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Tabel Kas Warga (Pemasukan & Pengeluaran Cluster)
create table if not exists public.cash_ledger (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('Masuk', 'Keluar')),
  title text not null,
  category text not null,
  amount bigint not null check (amount > 0),
  transaction_date date not null default current_date,
  note text,
  receipt_url text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- RPC Function: Atomic Voting (Cek PIN, Anti Double-Vote, Simpan Anonim)
-- ============================================================================
create or replace function public.cast_vote(
  p_house_code text,
  p_pin text,
  p_election_type text,
  p_candidate_id uuid,
  p_comment text default null
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_house public.houses%rowtype;
  v_settings public.election_settings%rowtype;
  v_receipt text;
begin
  select * into v_house from public.houses where upper(house_code) = upper(p_house_code) and pin = p_pin;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Kode rumah atau PIN tidak valid.');
  end if;

  select * into v_settings from public.election_settings where id = 1;
  if p_election_type = 'RT' and not v_settings.is_rt_open then
    return jsonb_build_object('ok', false, 'error', 'Pemilihan Ketua RT sedang ditutup.');
  end if;
  if p_election_type = 'RW' and not v_settings.is_rw_open then
    return jsonb_build_object('ok', false, 'error', 'Pemilihan Ketua RW sedang ditutup.');
  end if;

  if p_election_type = 'RT' and v_house.has_voted_rt then
    return jsonb_build_object('ok', false, 'error', 'Rumah Anda sudah menggunakan hak pilih RT.');
  end if;
  if p_election_type = 'RW' and v_house.has_voted_rw then
    return jsonb_build_object('ok', false, 'error', 'Rumah Anda sudah menggunakan hak pilih RW.');
  end if;

  v_receipt := '#V-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  insert into public.votes (election_type, candidate_id, receipt_code, comment)
  values (p_election_type, p_candidate_id, v_receipt, nullif(trim(coalesce(p_comment, '')), ''));

  if p_election_type = 'RT' then
    update public.houses set has_voted_rt = true, voted_rt_at = now() where id = v_house.id;
  else
    update public.houses set has_voted_rw = true, voted_rw_at = now() where id = v_house.id;
  end if;

  return jsonb_build_object('ok', true, 'receipt_code', v_receipt);
end;
$$;

-- ============================================================================
-- Row Level Security (RLS) & Policies
-- ============================================================================
alter table public.houses enable row level security;
alter table public.election_settings enable row level security;
alter table public.candidates enable row level security;
alter table public.votes enable row level security;
alter table public.complaints enable row level security;
alter table public.notifications enable row level security;
alter table public.cash_ledger enable row level security;

-- Policy terbuka untuk MVP Portal Cluster (kontrol akses dilakukan di aplikasi + RPC cast_vote)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant execute on function public.cast_vote(text, text, text, uuid) to anon, authenticated;

drop policy if exists "Allow all houses" on public.houses;
create policy "Allow all houses" on public.houses for all using (true) with check (true);

drop policy if exists "Allow all settings" on public.election_settings;
create policy "Allow all settings" on public.election_settings for all using (true) with check (true);

drop policy if exists "Allow all candidates" on public.candidates;
create policy "Allow all candidates" on public.candidates for all using (true) with check (true);

drop policy if exists "Allow read votes" on public.votes;
create policy "Allow read votes" on public.votes for select using (true);

drop policy if exists "Allow all complaints" on public.complaints;
create policy "Allow all complaints" on public.complaints for all using (true) with check (true);

drop policy if exists "Allow all notifications" on public.notifications;
create policy "Allow all notifications" on public.notifications for all using (true) with check (true);

drop policy if exists "Allow all cash_ledger" on public.cash_ledger;
create policy "Allow all cash_ledger" on public.cash_ledger for all using (true) with check (true);

-- ============================================================================
-- Storage Bucket untuk Upload Foto Kandidat & Foto Keluhan
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('cluster-uploads', 'cluster-uploads', true)
on conflict (id) do nothing;

drop policy if exists "Public Access cluster-uploads" on storage.objects;
create policy "Public Access cluster-uploads" on storage.objects
for all using (bucket_id = 'cluster-uploads') with check (bucket_id = 'cluster-uploads');

-- ============================================================================
-- Aktifkan Supabase Realtime untuk Live Count & Notifikasi Web
-- ============================================================================
alter publication supabase_realtime add table public.votes;
alter publication supabase_realtime add table public.houses;
alter publication supabase_realtime add table public.candidates;
alter publication supabase_realtime add table public.election_settings;
alter publication supabase_realtime add table public.complaints;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.cash_ledger;

-- ============================================================================
-- Data Awal (Contoh Akun Admin & Rumah Warga)
-- ============================================================================
insert into public.houses (house_code, resident_name, pin, role) values
  ('ADMIN', 'Pengurus & Panitia Cluster', '123456', 'admin'),
  ('A1-01', 'Bpk. Andi Wijaya', '123456', 'warga'),
  ('A1-02', 'Ibu Sari Lestari', '123456', 'warga'),
  ('A1-03', 'Bpk. Hendra Kusuma', '123456', 'warga'),
  ('A2-01', 'Bpk. Rudi Hartono', '123456', 'warga')
on conflict (house_code) do nothing;
