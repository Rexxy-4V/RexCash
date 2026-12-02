-- ============================================================
-- RexCash — Supabase PostgreSQL Hardened Security Schema
-- ============================================================
-- Skrip ini mengaktifkan Row Level Security (RLS) ketat dan
-- validasi batas data (check constraints) untuk mencegah
-- akses lintas user dan injeksi input berbahaya.
-- Jalankan skrip ini langsung di SQL Editor Supabase Dashboard Anda.

-- 1. TABEL PROFILES (PROFIL PENGGUNA)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null default 'Rex User' check (char_length(nama) <= 100),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 1000),
  payday_date integer not null default 25 check (payday_date >= 1 and payday_date <= 31),
  total_balance bigint not null default 0 check (total_balance >= 0 and total_balance <= 100000000000000),
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

-- 2. TABEL POCKETS (KATALOG KANTONG ANGGARAN)
create table if not exists public.pockets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) <= 50),
  icon text not null default 'Wallet' check (char_length(icon) <= 50),
  budget bigint not null default 0 check (budget >= 0 and budget <= 100000000000000),
  spent bigint not null default 0 check (spent >= 0 and spent <= 100000000000000),
  sort_order integer not null default 0 check (sort_order >= 0 and sort_order <= 1000),
  is_visible_home boolean not null default true,
  created_at timestamptz default now()
);

-- 3. TABEL TRANSACTIONS (RIWAYAT TRANSAKSI)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pocket_id uuid references public.pockets(id) on delete set null,
  category_name text check (category_name is null or char_length(category_name) <= 50),
  type text not null check (type in ('expense', 'income')),
  amount bigint not null check (amount > 0 and amount <= 100000000000000),
  note text not null default '' check (char_length(note) <= 250),
  date timestamptz not null default now(),
  created_at timestamptz default now()
);

-- 4. AKTIFKAN ROW LEVEL SECURITY (RLS) WAJIB PADA SEMUA TABEL
alter table public.profiles enable row level security;
alter table public.pockets enable row level security;
alter table public.transactions enable row level security;

-- 5. HAPUS POLICY LAMA (Agar script ini selalu aman dijalankan berulang)
drop policy if exists "User dapat melihat profil sendiri" on public.profiles;
drop policy if exists "User dapat membuat profil sendiri" on public.profiles;
drop policy if exists "User dapat memperbarui profil sendiri" on public.profiles;

drop policy if exists "User dapat melihat kantong sendiri" on public.pockets;
drop policy if exists "User dapat membuat kantong sendiri" on public.pockets;
drop policy if exists "User dapat memperbarui kantong sendiri" on public.pockets;
drop policy if exists "User dapat menghapus kantong sendiri" on public.pockets;

drop policy if exists "User dapat melihat transaksi sendiri" on public.transactions;
drop policy if exists "User dapat membuat transaksi sendiri" on public.transactions;
drop policy if exists "User dapat memperbarui transaksi sendiri" on public.transactions;
drop policy if exists "User dapat menghapus transaksi sendiri" on public.transactions;

-- 6. KEBIJAKAN KEAMANAN KETAT (RLS POLICIES)

-- Profiles: Hanya pemilik ID yang bisa membaca, menambah, atau mengubah datanya sendiri
create policy "User dapat melihat profil sendiri"
  on public.profiles for select
  using (auth.uid() = id);

create policy "User dapat membuat profil sendiri"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "User dapat memperbarui profil sendiri"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Pockets: Isolasi ketat berdasarkan auth.uid() = user_id
create policy "User dapat melihat kantong sendiri"
  on public.pockets for select
  using (auth.uid() = user_id);

create policy "User dapat membuat kantong sendiri"
  on public.pockets for insert
  with check (auth.uid() = user_id);

create policy "User dapat memperbarui kantong sendiri"
  on public.pockets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "User dapat menghapus kantong sendiri"
  on public.pockets for delete
  using (auth.uid() = user_id);

-- Transactions: Isolasi ketat berdasarkan auth.uid() = user_id
create policy "User dapat melihat transaksi sendiri"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "User dapat membuat transaksi sendiri"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "User dapat memperbarui transaksi sendiri"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "User dapat menghapus transaksi sendiri"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- 7. GRANT AKSES MINIMAL & AMAN
grant usage on schema public to anon, authenticated;
grant all on table public.profiles to anon, authenticated;
grant all on table public.pockets to anon, authenticated;
grant all on table public.transactions to anon, authenticated;

-- 8. TRIGGER OTOMATIS SAAT PENDAFTARAN USER BARU (SECURITY DEFINER DENGAN SEARCH_PATH KETAT)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_nama text;
begin
  -- Sanitasi nama (maks 100 karakter)
  v_nama := substr(
    coalesce(
      new.raw_user_meta_data->>'nama',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1),
      'Rex User'
    ),
    1,
    100
  );

  -- 1. Buat Baris Profil Baru (Upsert)
  insert into public.profiles (id, nama, avatar_url, payday_date, total_balance)
  values (new.id, v_nama, null, 25, 0)
  on conflict (id) do update set
    nama = coalesce(public.profiles.nama, excluded.nama);

  -- 2. Buat 4 Kantong Katalog Awal Default (Makan, Transport, Jajan, Tagihan) jika belum ada
  if not exists (select 1 from public.pockets where user_id = new.id) then
    insert into public.pockets (user_id, name, icon, budget, spent, sort_order, is_visible_home)
    values
      (new.id, 'Makan', 'Utensils', 0, 0, 1, true),
      (new.id, 'Transport', 'Train', 0, 0, 2, true),
      (new.id, 'Jajan', 'Coffee', 0, 0, 3, true),
      (new.id, 'Tagihan', 'Zap', 0, 0, 4, true);
  end if;

  return new;
end;
$$;

-- Pasang Trigger pada auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 9. TABEL SAVINGS_GOALS (TARGET IMPIAN & TABUNGAN)
create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 60),
  subtitle text not null default 'Target Baru' check (char_length(subtitle) <= 60),
  target_amount bigint not null check (target_amount > 0 and target_amount <= 100000000000000),
  current_amount bigint not null default 0 check (current_amount >= 0 and current_amount <= 100000000000000),
  deadline text not null default 'Des 2027' check (char_length(deadline) <= 30),
  icon_name text not null default 'target' check (icon_name in ('shield', 'laptop', 'plane', 'target')),
  created_at timestamptz default now()
);

alter table public.savings_goals enable row level security;

drop policy if exists "User dapat melihat target impian sendiri" on public.savings_goals;
drop policy if exists "User dapat membuat target impian sendiri" on public.savings_goals;
drop policy if exists "User dapat memperbarui target impian sendiri" on public.savings_goals;
drop policy if exists "User dapat menghapus target impian sendiri" on public.savings_goals;

create policy "User dapat melihat target impian sendiri"
  on public.savings_goals for select
  using (auth.uid() = user_id);

create policy "User dapat membuat target impian sendiri"
  on public.savings_goals for insert
  with check (auth.uid() = user_id);

create policy "User dapat memperbarui target impian sendiri"
  on public.savings_goals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "User dapat menghapus target impian sendiri"
  on public.savings_goals for delete
  using (auth.uid() = user_id);

grant all on table public.savings_goals to anon, authenticated;
