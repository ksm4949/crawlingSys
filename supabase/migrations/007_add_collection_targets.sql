create table if not exists collection_targets (
  source text primary key,
  name text not null,
  list_url text not null,
  max_pages integer not null default 20 check (max_pages > 0),
  enabled boolean not null default true,
  memo text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
