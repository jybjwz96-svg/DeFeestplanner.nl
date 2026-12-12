import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { BarChart3, CalendarDays, EyeOff, Eye, LogOut, Lock, ShoppingBag, Users } from "lucide-react";
import { adminEnabled, isAdmin, MIN_PASSWORD_LENGTH } from "@/lib/admin";
import { listAllPlans } from "@/lib/db/plans";
import { listArticles, listPartyTypes, listProductLinks } from "@/lib/db/catalog";
import { AWIN_ADVERTISERS, providerName } from "@/lib/affiliate";
import { aiProvider } from "@/lib/assistant";
import { formatDate } from "@/lib/planner/tasks";
import { DeleteButton } from "./DeleteButton";
import { visitorStats } from "@/lib/goatcounter";
import { accountStats, countPhotos } from "@/lib/db/account";
import { googleEnabled } from "@/lib/auth";
import { SITE_PHOTO_CAP } from "@/lib/photoRules";
import { listErrors } from "@/lib/db/errors";

export const metadata: Metadata = { title: "Beheer", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const madeAt = (iso: string) =>
  new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }).format(new Date(iso));

export default async function BeheerPage({ searchParams }: { searchParams: Promise<{ fout?: string; verwijderd?: string; product?: string }> }) {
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
        <p className="mt-2 text-ink-soft">Alleen voor de beheerder van De Feestplanners.</p>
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

  const [plans, parties, visitors, articles, productLinks] = await Promise.all([listAllPlans(500), listPartyTypes(), visitorStats(), listArticles(), listProductLinks()]);
  // Accounts (niet verplicht) en nieuwsbrief. null = tabellen nog niet aangemaakt (SQL-script nog niet gedaan).
  const accounts = await accountStats().catch(() => null);
  const photoTotal = await countPhotos().catch(() => null);
  const errors = await listErrors(30);
  const articleName = new Map(articles.map((a) => [a.slug, a.name]));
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

      <section className="card mt-8 p-6" aria-labelledby="bezoekers">
        <h2 id="bezoekers" className="flex items-center gap-2 text-2xl font-semibold">
          <BarChart3 className="h-5 w-5 text-accent" /> Bezoekers
        </h2>
        {visitors.ok ? (
          <>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                ["Vandaag", visitors.stats.today],
                ["Laatste 7 dagen", visitors.stats.week],
                ["Laatste 30 dagen", visitors.stats.month],
              ].map(([label, n]) => (
                <div key={label} className="rounded-2xl bg-sand-50 p-4 text-center">
                  <p className="font-display text-3xl font-semibold tabular-nums">{Number(n).toLocaleString("nl-NL")}</p>
                  <p className="mt-1 text-xs text-ink-muted">{label}</p>
                </div>
              ))}
            </div>
            {visitors.stats.topPages.length > 0 && (
              <>
                <h3 className="mt-6 text-sm font-semibold">Populairste pagina&apos;s (30 dagen)</h3>
                <ol className="mt-2 divide-y divide-sand-100 text-sm">
                  {visitors.stats.topPages.map((p) => (
                    <li key={p.path} className="flex justify-between gap-3 py-1.5">
                      <span className="min-w-0 truncate">{p.title || p.path}</span>
                      <span className="shrink-0 tabular-nums text-ink-muted">{p.count.toLocaleString("nl-NL")}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <h3 className="mt-6 text-sm font-semibold">Wat bezoekers maakten (30 dagen)</h3>
            {visitors.stats.made.length > 0 ? (
              <ul className="mt-2 divide-y divide-sand-100 text-sm">
                {visitors.stats.made.map((m) => (
                  <li key={m.kind} className="flex justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate">{m.title}</span>
                    <span className="shrink-0 tabular-nums text-ink-muted">{m.count.toLocaleString("nl-NL")}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-ink-muted">Nog niets geteld. Hier zie je straks hoeveel planningen, uitnodigingen en lijsten er gemaakt zijn.</p>
            )}
            <h3 className="mt-6 text-sm font-semibold">Klikken per winkel</h3>
            {visitors.stats.shopClicks === null ? (
              <p className="mt-1 text-sm text-ink-muted">De klikken per winkel konden nu niet worden opgehaald. Probeer het later nog eens.</p>
            ) : visitors.stats.shopClicks.length > 0 ? (
              <>
                <table className="mt-2 w-full text-sm">
                  <thead>
                    <tr className="text-xs text-ink-muted">
                      <th className="py-1 text-left font-normal">Winkel</th>
                      <th className="py-1 text-right font-normal">Vandaag</th>
                      <th className="py-1 text-right font-normal">7 dagen</th>
                      <th className="py-1 text-right font-normal">30 dagen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-100">
                    {visitors.stats.shopClicks.map((c) => (
                      <tr key={c.id}>
                        <td className="max-w-0 truncate py-1.5 pr-2">{c.name}</td>
                        <td className="py-1.5 pl-2 text-right tabular-nums">{c.today.toLocaleString("nl-NL")}</td>
                        <td className="py-1.5 pl-2 text-right tabular-nums">{c.week.toLocaleString("nl-NL")}</td>
                        <td className="py-1.5 pl-2 text-right font-semibold tabular-nums">{c.month.toLocaleString("nl-NL")}</td>
                      </tr>
                    ))}
                  </tbody>
                  {visitors.stats.shopClicks.length > 1 && (
                    <tfoot>
                      <tr className="border-t border-sand-200 font-semibold">
                        <td className="py-1.5 pr-2">Totaal</td>
                        {(["today", "week", "month"] as const).map((k) => (
                          <td key={k} className="py-1.5 pl-2 text-right tabular-nums">
                            {visitors.stats.shopClicks!.reduce((n, c) => n + c[k], 0).toLocaleString("nl-NL")}
                          </td>
                        ))}
                      </tr>
                    </tfoot>
                  )}
                </table>
                <p className="mt-1 text-xs text-ink-muted">
                  Aantal keer dat bezoekers op een winkelknop tikten. Bestellingen zie je in je overzicht bij bol, Amazon en Awin.
                  {visitors.stats.shopClicksPartial && " Heel veel verschillende klikken: de cijfers zijn minimaal deze aantallen."}
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-muted">Nog geen klikken. Ze verschijnen hier zodra iemand op een winkelknop tikt.</p>
            )}
            <h3 className="mt-6 text-sm font-semibold">Meest aangeklikte artikelen (30 dagen)</h3>
            {visitors.stats.topClicks.length > 0 ? (
              <ol className="mt-2 divide-y divide-sand-100 text-sm">
                {visitors.stats.topClicks.map((p) => (
                  <li key={p.path} className="flex justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate">{p.title || p.path}</span>
                    <span className="shrink-0 tabular-nums text-ink-muted">{p.count.toLocaleString("nl-NL")}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-1 text-sm text-ink-muted">Nog geen klikken. Ze verschijnen hier zodra iemand op een bol- of Amazon-knop tikt.</p>
            )}
            <a href="https://defeestplanner.goatcounter.com" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm mt-4">
              Alle cijfers bij GoatCounter
            </a>
          </>
        ) : visitors.reason === "geen_token" ? (
          <p className="mt-2 text-sm text-ink-soft">
            Nog niet gekoppeld. Maak bij GoatCounter een API-sleutel aan en zet die in Netlify als <code>GOATCOUNTER_API_TOKEN</code>. Daarna zie je hier de bezoekers.
          </p>
        ) : (
          <p className="mt-2 text-sm text-danger">De cijfers konden niet worden opgehaald. {visitors.message}</p>
        )}
      </section>

      {/* FOUTMELDER: fouten die bezoekers tegenkwamen (zonder persoonsgegevens) */}
      <section id="fouten" className="card mt-6 scroll-mt-24 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">Foutmelder</h2>
          {errors && errors.length > 0 && (
            <form action="/api/beheer/fouten" method="post">
              <button className="btn btn-secondary btn-sm">Alles gezien, wissen</button>
            </form>
          )}
        </div>
        {errors === null ? (
          <p className="mt-2 text-sm text-accent-dark">Nog niet aan: voer het SQL-script voor de foutmelder uit in Supabase.</p>
        ) : errors.length === 0 ? (
          <p className="mt-2 text-sm text-sage">Geen fouten in de afgelopen 30 dagen. 🎉</p>
        ) : (
          <>
            <p className="mt-1 text-sm text-ink-soft">
              {errors.length} {errors.length === 1 ? "soort fout" : "soorten fouten"}, nieuwste bovenaan. Stuur een schermafbeelding naar Claude, dan lossen we het op.
            </p>
            <ul className="mt-3 divide-y divide-sand-100 text-sm">
              {errors.map((e) => (
                <li key={e.key} className="py-3">
                  <details>
                    <summary className="cursor-pointer list-none">
                      <span className="font-semibold">{e.message}</span>
                      <span className="mt-0.5 block text-xs text-ink-muted">
                        {e.count}× · {e.page} · {e.source === "server" ? "server" : e.browser} · laatst {madeAt(e.lastSeen)}
                      </span>
                    </summary>
                    {e.stack && <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-sand-100 p-3 text-[11px] leading-snug">{e.stack}</pre>}
                    <form action="/api/beheer/fouten" method="post" className="mt-2">
                      <input type="hidden" name="key" value={e.key} />
                      <button className="text-xs font-semibold text-accent hover:underline">Deze wissen</button>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* KOPPELINGEN: wat staat aan en wat nog niet (pakket 12) */}
      <section className="card mt-6 p-6">
        <h2 className="text-2xl font-semibold">Koppelingen</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <strong>AI-feestontwerper:</strong>{" "}
            {aiProvider() ? <span className="text-sage">aan ({aiProvider() === "gemini" ? "Gemini" : "Claude"})</span> : <span className="text-ink-muted">uit. Aanzetten: zet in Netlify een betaalde GEMINI_API_KEY en doe een nieuwe deploy. Tot die tijd werkt de gratis ingebouwde assistent.</span>}
          </li>
          <li>
            <strong>Inloggen met Google:</strong>{" "}
            {googleEnabled() ? <span className="text-sage">aan</span> : <span className="text-ink-muted">uit. Zet GOOGLE_CLIENT_ID en GOOGLE_CLIENT_SECRET in Netlify en doe een nieuwe deploy.</span>}
            {accounts === null && <span className="text-accent-dark"> Let op: voer het SQL-script voor accounts en fotomuur uit in Supabase.</span>}
          </li>
          <li>
            <strong>Awin:</strong>{" "}
            {Object.entries(AWIN_ADVERTISERS).map(([id, a], i) => (
              <span key={id}>
                {i > 0 && ", "}
                {a.name} {a.mid ? <span className="text-sage">actief</span> : <span className="text-ink-muted">nog niet goedgekeurd</span>}
              </span>
            ))}
            . Goedgekeurd? Laat Claude het advertiser-ID invullen.
          </li>
        </ul>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="text-2xl font-semibold">Accounts en nieuwsbrief</h2>
        {accounts ? (
          <>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              <li className="rounded-2xl bg-sand-100 p-4">
                <span className="block text-3xl font-semibold tabular-nums">{accounts.accounts}</span>
                <span className="text-sm text-ink-soft">accounts</span>
              </li>
              <li className="rounded-2xl bg-sand-100 p-4">
                <span className="block text-3xl font-semibold tabular-nums">{accounts.newsletter.length}</span>
                <span className="text-sm text-ink-soft">willen de nieuwsbrief</span>
              </li>
              <li className="rounded-2xl bg-sand-100 p-4">
                <span className="block text-3xl font-semibold tabular-nums">{photoTotal ?? 0}</span>
                <span className="text-sm text-ink-soft">foto&apos;s op fotomuren (max. {SITE_PHOTO_CAP})</span>
              </li>
            </ul>
            <p className="mt-3 text-sm text-ink-soft">
              De nieuwsbrief wordt nog niet verstuurd: er is nog geen e-maildienst. Alleen wie zelf het vinkje aanzette, staat in de lijst. Gebruik deze adressen alleen voor de nieuwsbrief.
            </p>
            {accounts.newsletter.length > 0 && (
              <a href="/api/beheer/nieuwsbrief" className="btn btn-secondary btn-sm mt-3">
                Download lijst (CSV)
              </a>
            )}
          </>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">Nog niet actief. Voer eerst het SQL-script voor accounts en fotomuur uit in Supabase.</p>
        )}
      </section>

      {/* PRODUCTLINKS: eigen productpagina's bij een artikel, zonder SQL */}
      <details id="productlinks" className="card group mt-6 scroll-mt-24 p-6" open={!!sp.product}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2 text-2xl font-semibold">
            <ShoppingBag className="h-5 w-5 text-accent" /> Productlinks
          </span>
          <span className="text-sm text-ink-muted">{productLinks.length} actief</span>
        </summary>
        <p className="mt-3 text-sm text-ink-soft">
          Plak hier een link naar een product dat je zelf goed vindt (bijvoorbeeld een productpagina bij bol of Amazon). Het verschijnt bij dat artikel in elke checklist, met foto en knop. Je partnercode wordt er automatisch aan toegevoegd. Prijzen tonen we nooit.
        </p>
        {sp.product && (
          <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-sm ${["toegevoegd", "verborgen"].includes(sp.product) ? "bg-sage-soft text-sage" : "bg-danger-soft text-danger"}`}>
            {{ toegevoegd: "Productlink toegevoegd.", dubbel: "Die link staat al bij dit artikel.", verborgen: "Productlink verborgen.", artikel: "Kies een artikel uit de lijst.", url: "Die link klopt niet. Plak een volledige link die begint met https://", afbeelding: "De fotolink klopt niet. Laat hem leeg of plak een link die begint met https://" }[sp.product] ?? "Er ging iets mis. Probeer het nog eens."}
          </p>
        )}
        <form action="/api/beheer/productlinks" method="post" className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="actie" value="toevoegen" />
          <div>
            <label htmlFor="pl-artikel" className="label">Artikel</label>
            <select id="pl-artikel" name="artikel" className="input" required defaultValue="">
              <option value="" disabled>Kies een artikel…</option>
              {[...articles].sort((a, b) => a.name.localeCompare(b.name, "nl")).map((a) => (
                <option key={a.slug} value={a.slug}>{a.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pl-url" className="label">Link naar het product</label>
            <input id="pl-url" name="url" type="url" inputMode="url" className="input" placeholder="https://www.bol.com/nl/nl/p/…" required />
          </div>
          <div>
            <label htmlFor="pl-label" className="label">Korte omschrijving (optioneel)</label>
            <input id="pl-label" name="label" className="input" maxLength={120} placeholder="Bijv. Set van 50 ballonnen in goud" />
          </div>
          <div>
            <label htmlFor="pl-img" className="label">Link naar een foto (optioneel)</label>
            <input id="pl-img" name="afbeelding" type="url" inputMode="url" className="input" placeholder="https://…jpg" />
          </div>
          <button className="btn btn-primary sm:col-span-2 sm:justify-self-start">Productlink toevoegen</button>
        </form>
        {productLinks.length > 0 && (
          <ul className="mt-6 divide-y divide-sand-100 text-sm">
            {productLinks.map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-2.5">
                {l.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.imageUrl} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" loading="lazy" />
                ) : (
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sand-100 text-ink-muted"><ShoppingBag className="h-4 w-4" /></span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{l.label || providerName(l.provider)}</span>
                  <span className="block truncate text-xs text-ink-muted">{articleName.get(l.articleSlug) ?? l.articleSlug} · {providerName(l.provider)}</span>
                </span>
                <form action="/api/beheer/productlinks" method="post">
                  <input type="hidden" name="actie" value="verbergen" />
                  <input type="hidden" name="id" value={l.id} />
                  <button className="btn btn-ghost btn-sm" aria-label={`Verberg ${l.label || "productlink"}`}>
                    <EyeOff className="h-3.5 w-3.5" /> Verbergen
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </details>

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
