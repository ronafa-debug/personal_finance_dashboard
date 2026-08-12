-- Personal Finance Dashboard · Supabase PostgreSQL schema
-- Supabase Dashboard > SQL Editor 에서 이 파일 전체를 실행하세요.

-- 1) 거래
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('income', 'expense', 'saving', 'investment')),
  date date not null,
  category text not null,
  description text not null,
  amount numeric(18, 2) not null check (amount >= 0),
  payment_method text,
  current_value numeric(18, 2),
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists transactions_user_id_idx on public.transactions (user_id);
create index if not exists transactions_user_date_idx on public.transactions (user_id, date desc);

-- 2) 자산
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type text not null,
  value numeric(18, 2) not null check (value >= 0),
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists assets_user_id_idx on public.assets (user_id);

-- 3) 부채
create table if not exists public.liabilities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type text not null,
  balance numeric(18, 2) not null check (balance >= 0),
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists liabilities_user_id_idx on public.liabilities (user_id);

-- 4) 순자산 히스토리
create table if not exists public.net_worth_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  year int not null check (year >= 2000),
  month int not null check (month between 1 and 12),
  value numeric(18, 2) not null,
  created_at timestamptz not null default now(),
  unique (user_id, year, month)
);

create index if not exists net_worth_history_user_idx on public.net_worth_history (user_id, year, month);

-- updated_at 자동 갱신
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists transactions_set_updated_at on public.transactions;
create trigger transactions_set_updated_at
before update on public.transactions
for each row execute function public.set_updated_at();

drop trigger if exists assets_set_updated_at on public.assets;
create trigger assets_set_updated_at
before update on public.assets
for each row execute function public.set_updated_at();

drop trigger if exists liabilities_set_updated_at on public.liabilities;
create trigger liabilities_set_updated_at
before update on public.liabilities
for each row execute function public.set_updated_at();

-- RLS
alter table public.transactions enable row level security;
alter table public.assets enable row level security;
alter table public.liabilities enable row level security;
alter table public.net_worth_history enable row level security;

-- transactions policies
drop policy if exists "transactions_select_own" on public.transactions;
create policy "transactions_select_own"
  on public.transactions for select
  using (auth.uid() = user_id);

drop policy if exists "transactions_insert_own" on public.transactions;
create policy "transactions_insert_own"
  on public.transactions for insert
  with check (auth.uid() = user_id);

drop policy if exists "transactions_update_own" on public.transactions;
create policy "transactions_update_own"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "transactions_delete_own" on public.transactions;
create policy "transactions_delete_own"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- assets policies
drop policy if exists "assets_select_own" on public.assets;
create policy "assets_select_own"
  on public.assets for select
  using (auth.uid() = user_id);

drop policy if exists "assets_insert_own" on public.assets;
create policy "assets_insert_own"
  on public.assets for insert
  with check (auth.uid() = user_id);

drop policy if exists "assets_update_own" on public.assets;
create policy "assets_update_own"
  on public.assets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "assets_delete_own" on public.assets;
create policy "assets_delete_own"
  on public.assets for delete
  using (auth.uid() = user_id);

-- liabilities policies
drop policy if exists "liabilities_select_own" on public.liabilities;
create policy "liabilities_select_own"
  on public.liabilities for select
  using (auth.uid() = user_id);

drop policy if exists "liabilities_insert_own" on public.liabilities;
create policy "liabilities_insert_own"
  on public.liabilities for insert
  with check (auth.uid() = user_id);

drop policy if exists "liabilities_update_own" on public.liabilities;
create policy "liabilities_update_own"
  on public.liabilities for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "liabilities_delete_own" on public.liabilities;
create policy "liabilities_delete_own"
  on public.liabilities for delete
  using (auth.uid() = user_id);

-- net_worth_history policies
drop policy if exists "net_worth_select_own" on public.net_worth_history;
create policy "net_worth_select_own"
  on public.net_worth_history for select
  using (auth.uid() = user_id);

drop policy if exists "net_worth_insert_own" on public.net_worth_history;
create policy "net_worth_insert_own"
  on public.net_worth_history for insert
  with check (auth.uid() = user_id);

drop policy if exists "net_worth_update_own" on public.net_worth_history;
create policy "net_worth_update_own"
  on public.net_worth_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "net_worth_delete_own" on public.net_worth_history;
create policy "net_worth_delete_own"
  on public.net_worth_history for delete
  using (auth.uid() = user_id);
