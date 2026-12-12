import { handle } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { listPeople } from "@/lib/db/account";
import { birthdaysIcs } from "@/lib/birthdays";

/** Alle verjaardagen als agenda-bestand (elk jaar terug, herinnering een week vooraf). */
export const GET = handle(async () => {
  const id = await requireAccountId();
  const ics = birthdaysIcs(await listPeople(id));
  return new Response(ics, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'attachment; filename="verjaardagen.ics"',
      "cache-control": "no-store",
    },
  });
});
