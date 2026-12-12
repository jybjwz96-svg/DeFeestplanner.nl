-- De Feestplanners – link "Ook op je laptop of andere telefoon" intrekbaar maken.
--
-- Uitvoeren: Supabase-dashboard > SQL Editor > New query > dit hele bestand plakken > Run.
-- Veilig om meerdere keren uit te voeren. Alleen een nieuwe tabel; er gaat niets verloren.
-- Zonder dit script werken de links gewoon (30 dagen geldig); alleen "Nieuwe link maken" werkt dan nog niet.

create table if not exists device_links (
  owner_id text primary key,
  version integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table device_links enable row level security;
