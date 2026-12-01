-- DeFeestplanner.nl – databaseschema voor Supabase (Postgres)
--
-- Uitvoeren: Supabase-dashboard > SQL Editor > New query > dit bestand plakken > Run.
-- Het script is idempotent (kan veilig opnieuw worden uitgevoerd).
-- Had je een eerdere versie al uitgevoerd? Voer dan ook 20261202000001_v2.sql uit.
--
-- Beveiliging: Row Level Security staat AAN op alle tabellen en er zijn bewust
-- GEEN policies. De publieke anon-sleutel kan dus niets lezen of schrijven;
-- alleen de server (service_role) heeft toegang. Eigenaarschap en helper-toegang
-- worden in de API gecontroleerd.
--
-- Er worden bewust geen prijzen opgeslagen.

-- ---------- Catalogus (wordt automatisch gevuld vanuit src/data) ----------

create table if not exists catalog_meta (
  key text primary key,
  value text not null
);

create table if not exists categories (
  slug text primary key,
  name text not null,
  icon text not null,
  description text not null,
  sort_order integer not null
);

create table if not exists articles (
  slug text primary key,
  name text not null,
  description text not null,
  category_slug text not null references categories(slug),
  unit text not null,
  can_buy boolean not null default true,
  can_rent boolean not null default false,
  image_url text,
  icon text not null,
  qty_rule jsonb not null,
  tags jsonb not null default '[]'::jsonb,
  search_query text not null default '',
  alt_group text,
  footprint_m2 double precision
);

-- Productlinks (Bol.com, Amazon, …). Beheer deze rijen zelf, bijvoorbeeld in de Table Editor.
-- Ze worden NIET overschreven door de automatische catalogus-synchronisatie.
create table if not exists product_links (
  id bigint generated always as identity primary key,
  article_slug text not null references articles(slug) on delete cascade,
  provider text not null,              -- bijv. 'bol', 'amazon', 'overig'
  label text not null default '',      -- bijv. 'Set van 10 lichtsnoeren'
  url text not null check (url like 'https://%'),
  image_url text,
  affiliate boolean not null default true,
  active boolean not null default true,
  sort integer not null default 0
);
create index if not exists product_links_article_idx on product_links(article_slug);

create table if not exists party_types (
  slug text primary key,
  name text not null,
  tagline text not null,
  description text not null,
  icon text not null,
  image_url text,
  theme jsonb not null,
  default_guests integer not null,
  default_location text not null,
  styles jsonb not null,
  highlights jsonb not null,
  inspiration jsonb not null,
  sort_order integer not null
);

create table if not exists party_type_items (
  party_slug text not null references party_types(slug) on delete cascade,
  article_slug text not null references articles(slug) on delete cascade,
  priority text not null,
  condition jsonb,
  qty_rule jsonb,
  note text,
  sort integer not null,
  primary key (party_slug, article_slug)
);

create table if not exists task_templates (
  party_slug text not null references party_types(slug) on delete cascade,
  title text not null,
  phase text not null,
  offset_days integer not null,
  description text,
  rules jsonb,
  primary key (party_slug, title)
);

-- ---------- Planningen van gebruikers ----------

create table if not exists plans (
  id uuid primary key,
  owner_id uuid not null,
  share_token text not null unique,     -- meekijklink (alleen lezen)
  edit_token text unique,               -- helperlink (afvinken en taken oppakken)
  party_slug text,
  name text not null,
  description text not null default '',
  date date,
  guests integer not null check (guests between 1 and 2000),
  location text not null check (location in ('binnen', 'buiten', 'beide')),
  area_m2 double precision check (area_m2 is null or area_m2 > 0),
  style text not null default '',
  wishes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists plans_owner_idx on plans(owner_id);

create table if not exists plan_items (
  id bigint generated always as identity primary key,
  plan_id uuid not null references plans(id) on delete cascade,
  article_slug text,
  name text not null,
  category text not null,
  qty double precision not null check (qty >= 0),
  qty_manual boolean not null default false,
  unit text not null,
  status text not null default 'regelen' check (status in ('regelen', 'in_bezit', 'kopen', 'huren', 'niet_nodig')),
  done boolean not null default false,
  priority text not null,
  note text not null default '',
  source text not null,
  sort integer not null default 0
);
create index if not exists plan_items_plan_idx on plan_items(plan_id);

create table if not exists plan_tasks (
  id bigint generated always as identity primary key,
  plan_id uuid not null references plans(id) on delete cascade,
  phase text not null,
  title text not null,
  description text not null default '',
  offset_days integer not null,
  done boolean not null default false,
  assignee text not null default '',
  source text not null
);
create index if not exists plan_tasks_plan_idx on plan_tasks(plan_id);

create table if not exists plan_categories (
  plan_id uuid not null references plans(id) on delete cascade,
  name text not null,
  primary key (plan_id, name)
);

-- ---------- Row Level Security: alleen de server mag erbij ----------

alter table catalog_meta enable row level security;
alter table categories enable row level security;
alter table articles enable row level security;
alter table product_links enable row level security;
alter table party_types enable row level security;
alter table party_type_items enable row level security;
alter table task_templates enable row level security;
alter table plans enable row level security;
alter table plan_items enable row level security;
alter table plan_tasks enable row level security;
alter table plan_categories enable row level security;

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
