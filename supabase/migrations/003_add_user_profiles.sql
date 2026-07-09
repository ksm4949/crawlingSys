do $$
begin
  create type app_user_role as enum ('admin', 'user');
exception
  when duplicate_object then null;
end $$;

create table if not exists user_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text,
  role app_user_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_profiles_role_idx
  on user_profiles (role);
