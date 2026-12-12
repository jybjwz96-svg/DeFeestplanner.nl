import { isAdmin } from "@/lib/admin";
import { accountStats } from "@/lib/db/account";

const csvCell = (v: string) => `"${v.replace(/"/g, '""').replace(/^[=+\-@]/, "'$&")}"`;

/** Lijst van nieuwsbrief-aanmeldingen (alleen beheer). Voor later, als er een e-maildienst is. */
export async function GET() {
  if (!(await isAdmin())) return new Response("Niet toegestaan", { status: 403 });
  const { newsletter } = await accountStats();
  const rows = [["email", "naam", "aangemeld_op"], ...newsletter.map((n) => [n.email, n.name, n.since])];
  const csv = rows.map((r) => r.map(csvCell).join(";")).join("\r\n");
  return new Response(`﻿${csv}\r\n`, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="nieuwsbrief.csv"', "cache-control": "no-store" },
  });
}
