-- De Feestplanners – pakket 12: status "Besteld" en budget bij de planning.
-- Veilig om meerdere keren uit te voeren. Er gaan geen gegevens verloren.

-- 1. Artikelstatus "besteld" toestaan
alter table plan_items drop constraint if exists plan_items_status_check;
alter table plan_items add constraint plan_items_status_check
  check (status in ('regelen', 'in_bezit', 'kopen', 'besteld', 'huren', 'niet_nodig'));

-- 2. Budget per planning (budget + uitgaven), zodat het op elk apparaat en voor helpers zichtbaar is
create table if not exists plan_budgets (
  plan_id uuid primary key references plans(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table plan_budgets enable row level security;
