-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Brand settings (one per user)
create table brand_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  logo_main text default 'Chef Vibe',
  logo_accent text default '$',
  logo_sub text default 'The Cook Up',
  accent_color text default '#ff4d00'
);

-- Wheels
create table wheels (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  title text default 'NEW WHEEL',
  slices jsonb default '[]',
  palette_idx int default 0,
  sort_order int default 0
);

-- Wheel folders (sets)
create table wheel_folders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text default 'New Set',
  wheel_ids jsonb default '[]',
  sort_order int default 0
);

-- Formula folders
create table formula_folders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text default 'New Folder',
  active boolean default true
);

-- Formulas
create table formulas (
  id uuid primary key default uuid_generate_v4(),
  folder_id uuid references formula_folders(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  dish text default 'NEW DISH',
  description text default '',
  conditions jsonb default '[]',
  active boolean default true
);

-- Spin history
create table spin_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  results jsonb,
  matched_formula_id uuid,
  created_at timestamptz default now()
);

-- Row Level Security
alter table brand_settings enable row level security;
alter table wheels enable row level security;
alter table wheel_folders enable row level security;
alter table formula_folders enable row level security;
alter table formulas enable row level security;
alter table spin_history enable row level security;

-- RLS Policies
create policy "Users manage own brand" on brand_settings for all using (auth.uid() = user_id);
create policy "Users manage own wheels" on wheels for all using (auth.uid() = user_id);
create policy "Users manage own wheel folders" on wheel_folders for all using (auth.uid() = user_id);
create policy "Users manage own formula folders" on formula_folders for all using (auth.uid() = user_id);
create policy "Users manage own formulas" on formulas for all using (auth.uid() = user_id);
create policy "Users manage own history" on spin_history for all using (auth.uid() = user_id);
