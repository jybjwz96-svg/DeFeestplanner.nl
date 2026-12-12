-- De Feestplanners – foutmelder: fouten op de site bewaren, zichtbaar op /beheer.
--
-- Uitvoeren: Supabase-dashboard > SQL Editor > New query > dit hele bestand plakken > Run.
-- Veilig om meerdere keren uit te voeren. Alleen een nieuwe tabel; er gaat niets verloren.
-- Geen IP-adressen of persoonsgegevens: alleen de foutmelding, de pagina en het soort browser.
-- Meldingen ouder dan 30 dagen worden vanzelf opgeruimd.

create table if not exists error_log (
  key text primary key,
  source text not null,
  message text not null,
  stack text not null default '',
  page text not null,
  browser text not null default '',
  count integer not null default 1,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

create index if not exists error_log_last_seen on error_log (last_seen desc);

alter table error_log enable row level security;
