-- Profiles table
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  display_name text,
  start_date date not null default current_date,
  reminder_time integer not null default 20,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- Check-ins table
create table if not exists checkins (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  date date not null,
  no_sugar text not null default 'no' check (no_sugar in ('yes', 'partial', 'no')),
  no_alcohol text not null default 'no' check (no_alcohol in ('yes', 'partial', 'no')),
  moved_body text not null default 'no' check (moved_body in ('yes', 'partial', 'no')),
  slept_well text not null default 'no' check (slept_well in ('yes', 'partial', 'no')),
  journal_entry text,
  created_at timestamptz not null default now(),
  unique(user_id, date)
);

alter table checkins enable row level security;

create policy "Users can view own checkins"
  on checkins for select using (auth.uid() = user_id);

create policy "Users can insert own checkins"
  on checkins for insert with check (auth.uid() = user_id);

create policy "Users can update own checkins"
  on checkins for update using (auth.uid() = user_id);

-- Index for fast lookups
create index if not exists checkins_user_date_idx on checkins(user_id, date);
