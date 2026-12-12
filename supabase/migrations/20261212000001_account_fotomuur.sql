-- De Feestplanners – account (niet verplicht), fotomuur en extra's voor ingelogde gebruikers
-- (dashboard, archief, herinneringen, verlanglijstje, feestpagina, verjaardagen, favorieten).
--
-- Uitvoeren: Supabase-dashboard > SQL Editor > New query > dit hele bestand plakken > Run.
-- Veilig om meerdere keren uit te voeren. Er gaan geen bestaande gegevens verloren:
-- alleen nieuwe tabellen en een nieuwe (privé) opslagmap voor foto's.
--
-- Zonder dit script blijft de hele site gewoon werken; alleen inloggen en de fotomuur doen het dan nog niet.

-- ---------- Accounts (inloggen met Google) ----------
-- id is gelijk aan de bestaande eigenaar-sleutel van planningen en lijsten (plans.owner_id),
-- zodat alles wat iemand al had automatisch bij zijn account hoort.
create table if not exists accounts (
  id uuid primary key,
  google_sub text not null unique,
  email text not null default '',
  name text not null default '',
  newsletter boolean not null default false,
  newsletter_at timestamptz,
  created_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

-- Mijn mensen: verjaardagskalender + cadeau-geheugen
create table if not exists account_people (
  id uuid primary key,
  account_id uuid not null references accounts(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  relation text not null default '' check (char_length(relation) <= 40),
  birth_day smallint check (birth_day is null or birth_day between 1 and 31),
  birth_month smallint check (birth_month is null or birth_month between 1 and 12),
  birth_year smallint check (birth_year is null or birth_year between 1900 and 2100),
  notes text not null default '' check (char_length(notes) <= 500),
  ideas jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists account_people_account on account_people(account_id);

-- Favorieten (hartje bij feesten, thema's, gidsen en ideeën)
create table if not exists account_favorites (
  account_id uuid not null references accounts(id) on delete cascade,
  path text not null check (path like '/%' and char_length(path) <= 200),
  title text not null check (char_length(title) <= 120),
  kind text not null default '' check (char_length(kind) <= 40),
  created_at timestamptz not null default now(),
  primary key (account_id, path)
);

-- Terugblik na het feest (cijfer, wat ging goed, wat volgende keer anders)
create table if not exists plan_reviews (
  plan_id uuid primary key references plans(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Slimme herinneringen (zelf ingesteld, eventueel gekoppeld aan een feest)
create table if not exists account_reminders (
  id uuid primary key,
  account_id uuid not null references accounts(id) on delete cascade,
  plan_id uuid references plans(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  kind text not null default 'overig' check (kind in ('inkopen', 'uitnodigingen', 'reserveren', 'voorbereiden', 'overig')),
  date date not null,
  time text not null default '' check (time = '' or time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  alert_days smallint not null default 1 check (alert_days between 0 and 30),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists account_reminders_account on account_reminders(account_id, date);

-- Mijn verlanglijstje (eigen producten, per feest, gekocht ja/nee)
create table if not exists account_wishes (
  id uuid primary key,
  account_id uuid not null references accounts(id) on delete cascade,
  plan_id uuid references plans(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  url text check (url is null or url like 'https://%'),
  image_url text check (image_url is null or image_url like 'https://%'),
  note text not null default '' check (char_length(note) <= 300),
  bought boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists account_wishes_account on account_wishes(account_id);

-- Persoonlijke feestpagina (deelbaar via geheime link; alleen wat de organisator invult)
create table if not exists party_pages (
  plan_id uuid primary key references plans(id) on delete cascade,
  token text not null unique,
  published boolean not null default true,
  data jsonb not null default '{}'::jsonb,
  cover_path text,
  updated_at timestamptz not null default now()
);

-- ---------- Fotomuur ----------
-- Eén fotomuur per feest. Gasten uploaden via de geheime link/QR-code (token), zonder account.
-- Alleen de ingelogde organisator ziet de foto's. Foto's worden na 30 dagen automatisch verwijderd.
create table if not exists photo_walls (
  plan_id uuid primary key references plans(id) on delete cascade,
  token text not null unique,
  open boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists photos (
  id uuid primary key,
  plan_id uuid not null references photo_walls(plan_id) on delete cascade,
  path text not null,
  guest_name text not null default '' check (char_length(guest_name) <= 40),
  bytes integer not null default 0,
  width integer not null default 0,
  height integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists photos_plan on photos(plan_id, created_at);
create index if not exists photos_created on photos(created_at);

-- ---------- Beveiliging: alleen de server mag erbij ----------
alter table accounts enable row level security;
alter table account_people enable row level security;
alter table account_favorites enable row level security;
alter table plan_reviews enable row level security;
alter table account_reminders enable row level security;
alter table account_wishes enable row level security;
alter table party_pages enable row level security;
alter table photo_walls enable row level security;
alter table photos enable row level security;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant all privileges on table accounts, account_people, account_favorites, plan_reviews, account_reminders, account_wishes, party_pages, photo_walls, photos to service_role';
  end if;
end $$;

-- ---------- Privé opslagmap voor foto's (Supabase Storage) ----------
-- Niet openbaar: foto's zijn alleen te zien via tijdelijke links die de server maakt voor de organisator.
-- Max. 3 MB per foto (de site verkleint foto's vooraf tot ca. 0,3 MB). Ook de omslagfoto's van feestpagina's staan hier (map pagina/).
do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('fotomuur', 'fotomuur', false, 3145728, array['image/jpeg'])
    on conflict (id) do update set public = false, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg'];
  end if;
end $$;
