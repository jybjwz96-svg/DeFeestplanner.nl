-- DeFeestplanner.nl – naam van de organisator bij een planning (optioneel).
-- Wordt alleen getoond op de beheerpagina (/beheer). Idempotent: veilig om opnieuw uit te voeren.

alter table plans add column if not exists organizer text not null default '';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'plans_organizer_len') then
    alter table plans add constraint plans_organizer_len check (char_length(organizer) <= 60);
  end if;
end $$;
