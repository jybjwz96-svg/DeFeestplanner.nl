import { handle } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { listPeople } from "@/lib/db/account";
import { listReminders } from "@/lib/db/accountExtra";
import { listPlansForOwner } from "@/lib/db/plans";
import { accountIcs } from "@/lib/accountAgenda";
import { SITE_URL } from "@/lib/site";

/** Persoonlijke feestagenda als agenda-bestand: feesten, herinneringen en verjaardagen (elk jaar terug). */
export const GET = handle(async () => {
  const id = await requireAccountId();
  const [people, reminders, plans] = await Promise.all([listPeople(id), listReminders(id).catch(() => []), listPlansForOwner(id).catch(() => [])]);
  const ics = accountIcs(plans.map((p) => ({ id: p.plan.id, name: p.plan.name, date: p.plan.date })), reminders, people, SITE_URL);
  return new Response(ics, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'attachment; filename="feestagenda.ics"',
      "cache-control": "no-store",
    },
  });
});
