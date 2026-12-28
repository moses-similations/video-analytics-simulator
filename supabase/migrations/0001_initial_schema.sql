-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Libraries table: user manages multiple content libraries
create table libraries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  url text not null,
  name text not null,
  content_count integer default 0,
  added_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Simulations table: tracks simulation metadata and status
create table simulations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  library_id uuid references libraries(id) on delete cascade,
  name text not null,
  mode text not null,
  parameters jsonb not null,
  status text not null default 'IDLE',
  target_view_count integer default 0,
  target_interaction_count integer default 0,
  target_subscription_count integer default 0,
  time_window_hours integer default 24,
  completion_rate_target integer default 50,
  current_views integer default 0,
  current_interactions integer default 0,
  current_subscriptions integer default 0,
  next_scheduled timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Content items table: scraped/stored content per library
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

-- Progress table: tracks current counts and next scheduled run per simulation
create table progress (
  id uuid primary key default gen_random_uuid(),
  simulation_id uuid references simulations(id) on delete cascade,
  current_views integer default 0,
  current_interactions integer default 0,
  current_subscriptions integer default 0,
  next_scheduled timestamptz,
  updated_at timestamptz default now()
);

-- Event logs table: records all simulation events
create table event_logs (
  id uuid primary key default gen_random_uuid(),
  simulation_id uuid references simulations(id) on delete cascade,
  event_type text not null,
  content_id uuid references content_items(id) on delete set null,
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
create index idx_simulations_user_id on simulations(user_id);
create index idx_simulations_status on simulations(status);
create index idx_content_items_library_id on content_items(library_id);
create index idx_event_logs_simulation_id on event_logs(simulation_id);
create index idx_progress_simulation_id on progress(simulation_id);
