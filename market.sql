create table if not exists area_market (
  area text primary key,
  rent_per_m2 numeric not null check (rent_per_m2 > 0),   -- ETB per month
  sale_per_m2 numeric not null check (sale_per_m2 > 0),   -- ETB
  source text not null,
  checked_on date not null
);
alter table area_market enable row level security;
create policy "public reads market" on area_market for select using (true);
