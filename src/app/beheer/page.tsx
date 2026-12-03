import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Eye, LogOut, Lock, Users } from "lucide-react";
import { adminEnabled, isAdmin, MIN_PASSWORD_LENGTH } from "@/lib/admin";
import { listAllPlans } from "@/lib/db/plans";
import { listPartyTypes } from "@/lib/db/catalog";
import { formatDate } from "@/lib/planner/tasks";
import { DeleteButton } from "./DeleteButton";

export const metadata: Metadata = { title: "Beheer", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const madeAt = (iso: string) =>
  new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }).format(new Date(iso));

export default async function BeheerPage({ searchParams }: { searchParams: Promise<{ fout?: string; verwijderd?: string }> }) {
  const sp = await searchParams;

  if (!adminEnabled()) {
    return (
      <div className="container-page max-w-xl py-14">
        <p className="eyebrow">Beheer</p>
        <h1 className="mt-2 text-3xl font-semibold">Beheer is nog niet ingesteld</h1>
        <p className="mt-3 text-ink-soft">
          Stel in Netlify een geheime variabele <code>ADMIN_PASSWORD</code> in met een wachtwoord van minimaal {MIN_PASSWORD_LENGTH} tekens. Daarna kun je hier inloggen.
        </p>
      </div>
    );
  }

  if (!(await isAdmin())) {
    return (
      <div className="container-page max-w-md py-14">
        <p className="eyebrow">Beheer</p>
        <h1 className="mt-2 text-3xl font-semibold">Inloggen</h1>
        <p className="mt-2 text-ink-soft">Alleen voor de beheerder van DeFeestplanner.</p>
        <form action="/api/beheer/inloggen" method="post" className="card mt-6 space-y-3 p-6">
          <label htmlFor="b-ww" className="label">
            Wachtwoord
          </label>
          <input id="b-ww" name="wachtwoord" type="password" className="input" autoComplete="current-password" required autoFocus />
          {sp.fout && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
              Dat wachtwoord klopt niet.
            </p>
          )}
          <button className="btn btn-primary w-full">
            <Lock className="h-4 w-4" /> Inloggen
          </button>
        </form>
      </div>
    );
  }

  const [plans, parties] = await Promise.all([listAllPlans(500), listPartyTypes()]);
  const partyName = new Map(parties.map((p) => [p.slug, p.name]));
  const named = plans.filter((p) => p.organizer).length;

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Beheer</p>
          <h1 className="mt-2 text-4xl font-semibold">Aanvragen</h1>
          <p className="mt-2 text-ink-soft">
            {plans.length} {plans.length === 1 ? "planning" : "planningen"}
            {plans.length > 0 && `, waarvan ${named} met een naam`}. Nieuwste bovenaan.
          </p>
        </div>
        <form action="/api/beheer/uitloggen" method="post">
          <button className="btn btn-secondary">
            <LogOut className="h-4 w-4" /> Uitloggen
          </button>
        </form>
      </div>

      {sp.verwijderd && <p className="mt-6 rounded-xl bg-white/70 px-4 py-2 text-sm">De planning is verwijderd.</p>}

      {plans.length === 0 ? (
        <div className="card mt-8 p-8 text-center text-ink-soft">Er zijn nog geen planningen gemaakt.</div>
      ) : (
        <ul className="mt-8 grid gap-3">
          {plans.map((p) => (
            <li key={p.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs text-ink-muted">Aangemaakt op {madeAt(p.createdAt)}</p>
                <p className="mt-0.5 truncate font-semibold">{p.name}</p>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                  <span>
                    Naam: <strong className="font-medium text-ink">{p.organizer || "niet ingevuld"}</strong>
                  </span>
                  <span>{p.partyType ? (partyName.get(p.partyType) ?? p.partyType) : "Eigen feest"}</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" /> {p.date ? formatDate(p.date, { day: "numeric", month: "long", year: "numeric" }) : "nog geen datum"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {p.guests} gasten
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link href={`/gedeeld/${p.shareToken}`} className="btn btn-secondary btn-sm" target="_blank">
                  <Eye className="h-3.5 w-3.5" /> Bekijk
                </Link>
                <DeleteButton id={p.id} name={p.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {plans.length >= 500 && <p className="mt-4 text-xs text-ink-muted">Alleen de 500 nieuwste planningen worden getoond.</p>}
    </div>
  );
}
