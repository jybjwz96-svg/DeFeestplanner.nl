-- DeFeestplanners.nl – databaseschema voor Supabase (Postgres)
--
-- Uitvoeren: Supabase-dashboard > SQL Editor > New query > dit bestand plakken > Run.
-- Het script is idempotent (kan veilig opnieuw worden uitgevoerd).
--
-- Beveiliging: Row Level Security staat AAN op alle tabellen en er zijn bewust
-- GEEN policies. Daardoor kan de publieke anon-sleutel niets lezen of schrijven;
-- alleen de server (met de service_role-sleutel) heeft toegang. Eigenaarschap van
-- planningen wordt in de API gecontroleerd via de eigenaar-cookie.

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
  buy_price double precision,
  rent_price double precision,
  price_status text not null check (price_status in ('indicatief', 'geverifieerd')),
  supplier_name text,
  supplier_url text,
  image_url text,
  icon text not null,
  qty_rule jsonb not null,
  tags jsonb not null default '[]'::jsonb,
  alt_group text,
  tier text not null
);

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
  budget_per_guest double precision not null,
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
  share_token text not null unique,
  party_slug text,
  name text not null,
  description text not null default '',
  date date,
  guests integer not null check (guests between 1 and 2000),
  location text not null check (location in ('binnen', 'buiten', 'beide')),
  budget double precision not null check (budget >= 0),
  style text not null default '',
  sourcing text not null check (sourcing in ('kopen', 'huren', 'mix')),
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
  unit text not null,
  acquisition text not null,
  unit_price double precision not null check (unit_price >= 0),
  actual_cost double precision,
  priority text not null,
  note text not null default '',
  source text not null,
  checked boolean not null default false,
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
alter table party_types enable row level security;
alter table party_type_items enable row level security;
alter table task_templates enable row level security;
alter table plans enable row level security;
alter table plan_items enable row level security;
alter table plan_tasks enable row level security;
alter table plan_categories enable row level security;
