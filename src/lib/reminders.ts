import type { Plan, PlanLine } from "@/lib/types";
import { addDays, daysBetween } from "@/lib/planner/tasks";
import { isSupermarket } from "@/lib/planner/insights";

/**
 * Slimme herinneringen zonder e-mail (pakket 12).
 * Uit de planning halen we wat er "nu" moet gebeuren: spullen die op tijd besteld of gereserveerd
 * moeten worden en de uitnodiging. (Taken met datum staan al in "Nu belangrijk".)
 * Dezelfde momenten gaan als meldingen mee in het agendabestand (zie export/ics.ts).
 */
export type ReminderAction = "boodschappen" | "uitnodiging";

export interface Reminder {
  id: string;
  text: string;
  urgent: boolean;
  action: ReminderAction;
}

/** Uiterlijk zoveel dagen voor het feest bestellen of reserveren (ruim, zodat levertijd geen stress geeft). */
export const ORDER_LEAD_DAYS = 10;
export const RENT_LEAD_DAYS = 21;
/** Uitnodiging liefst zoveel dagen vooraf versturen. */
export const INVITE_LEAD_DAYS = 28;

/** "slingers, ballonnen en nog 3" (zonder de uitleg tussen haakjes) */
function names(list: { name: string }[]): string {
  const clean = list.map((i) => i.name.replace(/\s*\(.*?\)/g, "").trim().toLowerCase());
  return clean.length > 2 ? `${clean.slice(0, 2).join(", ")} en nog ${clean.length - 2}` : clean.join(" en ");
}

/** Wanneer moet je uiterlijk bestellen/reserveren/uitnodigen? (ISO-datum, of null zonder feestdatum) */
export function deadlines(partyDate: string | null) {
  if (!partyDate) return null;
  return { order: addDays(partyDate, -ORDER_LEAD_DAYS), rent: addDays(partyDate, -RENT_LEAD_DAYS), invite: addDays(partyDate, -INVITE_LEAD_DAYS) };
}

function whenText(days: number): string {
  if (days < 0) return "liefst zo snel mogelijk";
  if (days === 0) return "uiterlijk vandaag";
  if (days === 1) return "uiterlijk morgen";
  return `uiterlijk over ${days} dagen`;
}

export function smartReminders(
  plan: Pick<Plan, "date">,
  items: Pick<PlanLine, "status" | "done" | "name" | "articleSlug" | "category">[],
  today: string,
  opts: { hasInvite?: boolean } = {},
): Reminder[] {
  const out: Reminder[] = [];
  const d = deadlines(plan.date);
  if (!d || !plan.date || plan.date < today) return out;

  // Eten en drinken haal je in de supermarkt: daarvoor geen bestelherinnering.
  const toOrder = items.filter((i) => i.status === "kopen" && !i.done && !isSupermarket(i));
  const toRent = items.filter((i) => i.status === "huren" && !i.done);

  // Huren eerst: verhuurders zitten in het seizoen snel vol.
  const rentDays = daysBetween(today, d.rent);
  if (toRent.length && rentDays <= 14) {
    out.push({ id: "huren", action: "boodschappen", urgent: rentDays <= 7, text: `Reserveer ${names(toRent)}, ${whenText(rentDays)}.` });
  }
  const orderDays = daysBetween(today, d.order);
  if (toOrder.length && orderDays <= 14) {
    out.push({ id: "bestellen", action: "boodschappen", urgent: orderDays <= 7, text: `Bestel ${names(toOrder)}, ${whenText(orderDays)}.` });
  }
  const inviteDays = daysBetween(today, d.invite);
  if (opts.hasInvite === false && inviteDays <= 14) {
    out.push({ id: "uitnodiging", action: "uitnodiging", urgent: inviteDays <= 7, text: `Verstuur je uitnodiging, ${whenText(inviteDays)}.` });
  }
  return out.sort((a, b) => Number(b.urgent) - Number(a.urgent));
}
