-- De Feestplanners – profiel, vrienden, samen plannen en chat per feest (alleen met account, niet verplicht).
--
-- Uitvoeren: Supabase-dashboard > SQL Editor > New query > dit hele bestand plakken > Run.
-- Veilig om meerdere keren uit te voeren. Alleen nieuwe tabellen; er gaat niets verloren.
-- Zonder dit script werkt de site gewoon; alleen profiel, vrienden en chat doen het dan nog niet.

-- Mijn profiel: alles vrijwillig. Vrienden zien alleen wat je zelf deelt.
create table if not exists account_profiles (
  account_id uuid primary key references accounts(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 40),
  avatar text not null default '' check (char_length(avatar) <= 16),
  city text not null default '' check (char_length(city) <= 60),
  birth_day smallint check (birth_day is null or birth_day between 1 and 31),
  birth_month smallint check (birth_month is null or birth_month between 1 and 12),
  birth_year smallint check (birth_year is null or birth_year between 1900 and 2100),
  about text not null default '' check (char_length(about) <= 300),
  favorite_party text not null default '' check (char_length(favorite_party) <= 60),
  share_city boolean not null default false,
  share_birthday boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Vrienden: via een persoonlijke uitnodigingslink. Altijd twee rijen (A->B en B->A).
create table if not exists friend_invites (
  account_id uuid primary key references accounts(id) on delete cascade,
  token text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists account_friends (
  account_id uuid not null references accounts(id) on delete cascade,
  friend_id uuid not null references accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (account_id, friend_id),
  check (account_id <> friend_id)
);

-- Samen plannen: vrienden die de organisator aan een feest heeft toegevoegd.
create table if not exists plan_members (
  plan_id uuid not null references plans(id) on delete cascade,
  account_id uuid not null references accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (plan_id, account_id)
);
create index if not exists plan_members_account on plan_members(account_id);

-- Chat per feest: alleen organisator en mede-planners.
create table if not exists plan_messages (
  id uuid primary key,
  plan_id uuid not null references plans(id) on delete cascade,
  account_id uuid not null references accounts(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists plan_messages_plan on plan_messages(plan_id, created_at);

-- Beveiliging: alleen de server mag erbij
alter table account_profiles enable row level security;
alter table friend_invites enable row level security;
alter table account_friends enable row level security;
alter table plan_members enable row level security;
alter table plan_messages enable row level security;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant all privileges on table account_profiles, friend_invites, account_friends, plan_members, plan_messages to service_role';
  end if;
end $$;
