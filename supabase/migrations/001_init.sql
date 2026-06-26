create extension if not exists "pgcrypto";

create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'SMART_FACTORY',
  title text not null,
  organization text,
  raw_status text not null,
  normalized_status text not null check (normalized_status in ('OPEN', 'UPCOMING', 'CLOSED')),
  application_start_date date,
  application_end_date date,
  detail_url text not null unique,
  support_amount_text text,
  first_seen_at timestamptz not null,
  last_seen_at timestamptz not null,
  status_changed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists collection_runs (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'SMART_FACTORY',
  started_at timestamptz not null,
  finished_at timestamptz,
  status text not null check (status in ('SUCCESS', 'FAILED')),
  found_count integer not null default 0,
  new_count integer not null default 0,
  status_changed_count integer not null default 0,
  error_message text
);

create index if not exists announcements_source_status_idx
  on announcements (source, normalized_status);

create index if not exists announcements_last_seen_idx
  on announcements (last_seen_at desc);

create index if not exists collection_runs_source_started_idx
  on collection_runs (source, started_at desc);
