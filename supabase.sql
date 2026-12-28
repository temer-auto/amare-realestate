create table if not exists properties (id bigint generated always as identity primary key);
alter table properties
  add column if not exists project_name text,
  add column if not exists location text,
  add column if not exists category text,
  add column if not exists bedrooms int,
  add column if not exists bathrooms int,
  add column if not exists size_m2 numeric,
  add column if not exists amenities text,
  add column if not exists photos text[] default '{}',
  add column if not exists active boolean default true,
  add column if not exists created_at timestamptz default now();

create table if not exists inquiries (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) <= 80),
  phone text not null check (char_length(phone) <= 30),
  message text check (char_length(message) <= 1000),
  created_at timestamptz default now()
);
create table if not exists admins (user_id uuid primary key references auth.users(id));

alter table properties enable row level security;
alter table inquiries enable row level security;
alter table admins enable row level security;

create policy "see own admin row" on admins for select to authenticated using (user_id = auth.uid());
create policy "public reads active" on properties for select using (active);
create policy "admin manages properties" on properties for all to authenticated
  using (exists (select 1 from admins where user_id = auth.uid()))
  with check (exists (select 1 from admins where user_id = auth.uid()));
create policy "anyone sends inquiry" on inquiries for insert to anon, authenticated with check (true);
create policy "admin reads inquiries" on inquiries for select to authenticated
  using (exists (select 1 from admins where user_id = auth.uid()));

insert into storage.buckets (id, name, public) values ('photos','photos',true) on conflict do nothing;
create policy "admin uploads photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and exists (select 1 from public.admins where user_id = auth.uid()));

-- After creating your user (Authentication > Users), run:
-- insert into admins select id from auth.users where email = 'info@amaregetachew.com';
