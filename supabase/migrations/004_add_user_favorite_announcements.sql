create table if not exists user_favorite_announcements (
  user_id uuid not null references auth.users (id) on delete cascade,
  announcement_id uuid not null references announcements (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, announcement_id)
);

create index if not exists user_favorite_announcements_user_created_idx
  on user_favorite_announcements (user_id, created_at desc);
