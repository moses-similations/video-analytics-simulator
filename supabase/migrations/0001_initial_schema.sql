-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Libraries table
create table libraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  url text not null,
  name text not null,
  content_count integer default 0,
  added_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Simulations table (updated schema)
create table simulations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  target_url text not null,
  views_target integer,
  subs_target integer,
  likes_target integer,
  duration_hours integer,
  completion_rate integer,
  status text not null default 'pending',
  next_scheduled_action timestamptz,
  created_at timestamptz default now()
);

-- Content items table
create table content_items (
  id uuid primary key default gen_random_uuid(),
  library_id uuid references libraries(id) on delete cascade,
  simulation_id uuid references simulations(id) on delete set null,
  title text not null,
  duration integer not null default 60,
  thumbnail text,
  views integer default 0,
  metadata jsonb default '{}',
  added_at timestamptz default now()
);

-- Progress table (simulation_id as PK)
create table progress (
  simulation_id uuid primary key references simulations(id) on delete cascade,
  current_views integer default 0,
  current_subs integer default 0,
  current_likes integer default 0,
  updated_at timestamptz default now()
);

-- Event logs table
create table event_logs (
  id uuid primary key default gen_random_uuid(),
  simulation_id uuid references simulations(id) on delete cascade,
  event_type text not null,
  timestamp timestamptz default now(),
  details jsonb default '{}'
);

-- RLS policies
alter table libraries enable row level security;
alter table simulations enable row level security;
alter table content_items enable row level security;
alter table progress enable row level security;
alter table event_logs enable row level security;

create policy "Allow all on libraries" on libraries for all using (true);
create policy "Allow all on simulations" on simulations for all using (true);
create policy "Allow all on content_items" on content_items for all using (true);
create policy "Allow all on progress" on progress for all using (true);
create policy "Allow all on event_logs" on event_logs for all using (true);

-- Indexes
create index idx_simulations_status on simulations(status);
create index idx_simulations_next_scheduled_action on simulations(next_scheduled_action);
create index idx_content_items_library_id on content_items(library_id);
create index idx_event_logs_simulation_id on event_logs(simulation_id);
create index idx_progress_simulation_id on progress(simulation_id);
