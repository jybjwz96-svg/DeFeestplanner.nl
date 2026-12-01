-- DeFeestplanner.nl – upgrade naar versie 2: geen prijzen, artikelstatussen, helpers en productlinks.
--
-- Alleen nodig als je de EERSTE versie van 20261201000001_init.sql al had uitgevoerd.
-- Idempotent: veilig om (opnieuw) uit te voeren, ook op een nieuwe database.

-- Artikelen: prijzen weg, kopen/huren als ja/nee, zoekterm en vloeroppervlak erbij
alter table articles add column if not exists can_buy boolean not null default true;
alter table articles add column if not exists can_rent boolean not null default false;
alter table articles add column if not exists search_query text not null default '';
alter table articles add column if not exists footprint_m2 double precision;
alter table articles drop column if exists buy_price;
alter table articles drop column if exists rent_price;
alter table articles drop column if exists price_status;
alter table articles drop column if exists supplier_name;
alter table articles drop column if exists supplier_url;
alter table articles drop column if exists tier;

alter table party_types drop column if exists budget_per_guest;

-- Planningen: budget en kopen/huren-voorkeur weg; ruimte en helperlink erbij
alter table plans add column if not exists area_m2 double precision;
alter table plans add column if not exists edit_token text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'plans_edit_token_key') then
    alter table plans add constraint plans_edit_token_key unique (edit_token);
  end if;
end $$;
update plans set edit_token = replace(gen_random_uuid()::text, '-', '') where edit_token is null;
alter table plans drop column if exists budget;
alter table plans drop column if exists sourcing;

-- Artikelregels: status in plaats van prijs en kopen/huren
alter table plan_items add column if not exists status text not null default 'regelen';
alter table plan_items add column if not exists qty_manual boolean not null default false;
do $$ begin
  if exists (select 1 from information_schema.columns where table_name = 'plan_items' and column_name = 'checked') then
    alter table plan_items rename column checked to done;
  end if;
  if exists (select 1 from information_schema.columns where table_name = 'plan_items' and column_name = 'acquisition') then
    update plan_items set status = case acquisition when 'huren' then 'huren' when 'kopen' then 'kopen' when 'zelf' then 'in_bezit' else 'regelen' end;
  end if;
end $$;
alter table plan_items add column if not exists done boolean not null default false;
alter table plan_items drop column if exists acquisition;
alter table plan_items drop column if exists unit_price;
alter table plan_items drop column if exists actual_cost;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'plan_items_status_check') then
    alter table plan_items add constraint plan_items_status_check check (status in ('regelen', 'in_bezit', 'kopen', 'huren', 'niet_nodig'));
  end if;
end $$;

-- Taken: toewijzen aan helpers
alter table plan_tasks add column if not exists assignee text not null default '';

-- Productlinks (beheerd in de database)
create table if not exists product_links (
  id bigint generated always as identity primary key,
  article_slug text not null references articles(slug) on delete cascade,
  provider text not null,
  label text not null default '',
  url text not null check (url like 'https://%'),
  image_url text,
  affiliate boolean not null default true,
  active boolean not null default true,
  sort integer not null default 0
);
create index if not exists product_links_article_idx on product_links(article_slug);
alter table product_links enable row level security;

-- Catalogus opnieuw laten synchroniseren bij de volgende aanvraag
delete from catalog_meta where key = 'seed_hash';

-- ---------- Tabelrechten voor de server ----------
-- Nieuwere Supabase-projecten geven tabellen uit de SQL Editor niet automatisch rechten.
-- Alleen de server-rol (service_role) krijgt toegang; anon/authenticated bewust niet.
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant usage on schema public to service_role';
    execute 'grant all privileges on all tables in schema public to service_role';
    execute 'grant all privileges on all sequences in schema public to service_role';
    execute 'alter default privileges in schema public grant all on tables to service_role';
    execute 'alter default privileges in schema public grant all on sequences to service_role';
  end if;
end $$;
