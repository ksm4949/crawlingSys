alter table user_favorite_announcements
  add column if not exists memo text not null default '';
