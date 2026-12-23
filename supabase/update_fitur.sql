alter table public.votes add column if not exists comment text;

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
alter table public.cash_ledger enable row level security;
drop policy if exists "Allow all cash_ledger" on public.cash_ledger;
create policy "Allow all cash_ledger" on public.cash_ledger for all using (true) with check (true);
grant select, insert, update, delete on public.cash_ledger to anon, authenticated;
alter publication supabase_realtime add table public.cash_ledger;
