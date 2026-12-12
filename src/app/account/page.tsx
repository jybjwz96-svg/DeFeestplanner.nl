import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, CalendarDays, Camera, Globe, ListChecks } from "lucide-react";
import { currentAccount, googleEnabled, safeBack } from "@/lib/auth";
import { listFavorites, listPeople, listWallsFor, photoCounts } from "@/lib/db/account";
import { listReminders, listWishes } from "@/lib/db/accountExtra";
import { EMPTY_PROFILE, getProfile } from "@/lib/db/social";
import { getPlan } from "@/lib/db/plans";
import { loadAccountPlans } from "@/lib/accountData";
import { daysLabel, planPartyHref, upcomingBirthdays } from "@/lib/birthdays";
import { dueLabel, formatDate, todayIso } from "@/lib/planner/tasks";
import { todayInNL } from "@/lib/today";
import { progress, splitPlans } from "@/lib/accountOverview";
import { shiftDate } from "@/lib/accountAgenda";
import { AccountPerks, NotRequiredNote } from "@/components/account/AccountPerks";
import { LoginBox } from "@/components/account/LoginBox";
import { AccountSettings } from "@/components/account/AccountSettings";
import { AccountNav } from "@/components/account/AccountNav";
import { ReminderCheck } from "@/components/account/ReminderCheck";

export const metadata: Metadata = { title: "Mijn account", robots: { index: false } };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ welkom?: string; terug?: string }> }) {
  const q = await searchParams;
  const account = await currentAccount();

  if (!account) {
    return (
      <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
        <p className="eyebrow">Mijn account</p>
        <h1 className="mt-2 text-4xl font-semibold">Log in voor de extra&apos;s</h1>
        <NotRequiredNote className="mt-4" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
          <AccountPerks compact />
          <div className="card p-5">
            <LoginBox back="/account" enabled={googleEnabled()} />
          </div>
        </div>
      </div>
    );
  }

  const today = todayInNL();
  const todayStr = iso(today);
  const [{ plans, reviews, parties }, people, favorites, reminders, wishes] = await Promise.all([
    loadAccountPlans(account.id),
    listPeople(account.id).catch(() => []),
    listFavorites(account.id).catch(() => []),
    listReminders(account.id).catch(() => []),
    listWishes(account.id).catch(() => []),
  ]);
  const profile = await getProfile(account.id).catch(() => ({ ...EMPTY_PROFILE }));
  const { upcoming, finished } = splitPlans(plans, reviews, todayStr);
  const planIds = plans.map((p) => p.plan.id);
  const [walls, counts] = await Promise.all([listWallsFor(planIds).catch(() => []), photoCounts(planIds).catch(() => ({}) as Record<string, number>)]);
  const birthdays = upcomingBirthdays(people, today).slice(0, 3);
  const slugs = new Set(parties.keys());
  const back = q.terug ? safeBack(q.terug) : null;

  // Te doen: open taken van de eerstvolgende feesten + eigen herinneringen voor de komende 14 dagen
  const soonPlans = upcoming.slice(0, 3);
  const details = (await Promise.all(soonPlans.map((p) => getPlan(p.plan.id).catch(() => null)))).filter((d) => d !== null);
  const tasks = details
    .flatMap((d) => d.tasks.filter((t) => !t.done).map((t) => ({ t, plan: d.plan, due: dueLabel(d.plan.date, t.offsetDays, todayIso()) })))
    .sort((a, b) => (a.plan.date && b.plan.date ? shiftDate(a.plan.date, a.t.offsetDays).localeCompare(shiftDate(b.plan.date, b.t.offsetDays)) : a.plan.date ? -1 : 1))
    .slice(0, 5);
  const soonReminders = reminders.filter((r) => !r.done && r.date <= shiftDate(todayStr, 14)).slice(0, 5);
  const toBuy = wishes.filter((w) => !w.bought).length;
  const openReminders = reminders.filter((r) => !r.done).length;

  const tiles: [string, string, string, string][] = [
    ["🎉", "/account/feesten", "Mijn feesten", `${upcoming.length} komend · ${finished.length} afgerond`],
    ["📸", "/account/fotomuur", "Fotomuur", walls.length ? `${walls.length} aan · ${Object.values(counts).reduce((a, b) => a + b, 0)} foto's` : "Foto's van je gasten"],
    ["⏰", "/account/herinneringen", "Herinneringen", openReminders ? `${openReminders} open` : "Zelf instellen"],
    ["🛍️", "/account/verlanglijst", "Verlanglijst", toBuy ? `${toBuy} nog te kopen` : "Producten bewaren"],
    ["🎂", "/account/mensen", "Mijn mensen", birthdays[0] ? `${birthdays[0].person.name}: ${daysLabel(birthdays[0].daysAway).toLowerCase()}` : "Verjaardagen en cadeaus"],
    ["📅", "/account/agenda", "Agenda", "Alles op een rij"],
    ["❤️", "/account/favorieten", "Favorieten", `${favorites.length} bewaard`],
    ["💡", "/account/assistent", "Feestassistent", "Ideeën voor jouw feest"],
    ["🙂", "/account/profiel", "Mijn profiel", profile.displayName || profile.city ? "Bekijk en bewerk" : "Vul je profiel in"],
    ["📊", "/account/statistieken", "Statistieken", `${plans.length} ${plans.length === 1 ? "feest" : "feesten"} gepland`],
  ];

  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Mijn account</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Hoi{profile.displayName || account.name ? ` ${profile.displayName || account.name.split(/\s+/)[0]}` : ""} {profile.avatar || "👋"}</h1>
      {q.welkom ? (
        <div className="mt-4 rounded-2xl bg-sage-soft px-4 py-3 text-sm text-sage">
          <p className="font-semibold">Welkom! Je account is klaar.</p>
          <p className="mt-0.5">Alles wat je op dit apparaat al had gemaakt, staat nu ook in je account. Log op een ander apparaat in en het staat daar ook.</p>
          {back && (
            <Link href={back} className="mt-2 inline-flex items-center gap-1 font-semibold underline">
              Verder waar je was <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      ) : (
        <p className="mt-1 text-ink-soft">Je persoonlijke feestdashboard, op elk apparaat waar je inlogt.</p>
      )}
      <AccountNav />

      <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {tiles.map(([emoji, href, title, sub]) => (
          <li key={href}>
            <Link href={href} className="card flex h-full flex-col gap-1 p-3.5 transition hover:-translate-y-0.5 sm:p-4">
              <span className="text-2xl" aria-hidden>
                {emoji}
              </span>
              <span className="font-semibold leading-tight">{title}</span>
              <span className="text-xs text-ink-soft">{sub}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-lg font-semibold tracking-normal">Komende feesten</h2>
            <Link href="/feesten" className="btn btn-ghost btn-sm">
              + Nieuw feest
            </Link>
          </div>
          {upcoming.length ? (
            <ul className="mt-2 divide-y divide-sand-100">
              {upcoming.slice(0, 4).map((p) => {
                const pct = progress(p);
                const open = p.taskCount - p.tasksDone;
                const days = p.plan.date ? Math.round((new Date(`${p.plan.date}T12:00:00`).getTime() - new Date(`${todayStr}T12:00:00`).getTime()) / 86400_000) : null;
                return (
                  <li key={p.plan.id} className="py-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <Link href={`/planning/${p.plan.id}`} className="min-w-0 flex-1 hover:text-accent">
                        <span className="block truncate font-semibold">{p.plan.name}</span>
                        <span className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                          <CalendarDays className="h-3 w-3" />
                          {p.plan.date ? `${formatDate(p.plan.date, { day: "numeric", month: "long" })} · ${days === 0 ? "vandaag!" : `nog ${days} ${days === 1 ? "dag" : "dagen"}`}` : "nog geen datum"}
                          {open > 0 && <span className="font-semibold text-accent-dark">· {open} taken open</span>}
                        </span>
                      </Link>
                      <span className="flex gap-1.5">
                        <Link href={`/planning/${p.plan.id}/fotos`} className="btn btn-ghost btn-sm px-2.5" aria-label={`Fotomuur ${p.plan.name}`} title="Fotomuur">
                          <Camera className="h-4 w-4" />
                          {walls.some((w) => w.planId === p.plan.id) && <span className="text-xs">{counts[p.plan.id] ?? 0}</span>}
                        </Link>
                        <Link href={`/planning/${p.plan.id}/feestpagina`} className="btn btn-ghost btn-sm px-2.5" aria-label={`Feestpagina ${p.plan.name}`} title="Feestpagina">
                          <Globe className="h-4 w-4" />
                        </Link>
                        <Link href={`/planning/${p.plan.id}`} className="btn btn-secondary btn-sm">
                          Open
                        </Link>
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Voortgang ${p.plan.name}`}>
                        <div className="h-full rounded-full bg-gradient-to-r from-sage to-[#93a67f]" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-10 text-right text-xs font-semibold tabular-nums">{pct}%</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">
              Geen feest gepland.{" "}
              <Link href="/feesten" className="font-semibold text-accent underline">
                Begin met plannen
              </Link>{" "}
              of herhaal een feest uit{" "}
              <Link href="/account/feesten" className="font-semibold text-accent underline">
                je archief
              </Link>
              .
            </p>
          )}
        </section>

        <section className="card p-5">
          <h2 className="flex items-center gap-2 font-sans text-lg font-semibold tracking-normal">
            <ListChecks className="h-5 w-5 text-accent" /> Te doen
          </h2>
          {soonReminders.length || tasks.length ? (
            <ul className="mt-2 space-y-2.5 text-sm">
              {soonReminders.map((r) => (
                <li key={r.id} className="flex items-start gap-2.5">
                  <ReminderCheck reminder={r} />
                  <span className="min-w-0 flex-1">
                    ⏰ {r.title}
                    <span className="block text-xs text-ink-muted">{r.date === todayStr ? "vandaag" : formatDate(r.date, { weekday: "short", day: "numeric", month: "short" })}</span>
                  </span>
                </li>
              ))}
              {tasks.map(({ t, plan, due }) => (
                <li key={`${plan.id}-${t.id}`} className="flex items-start gap-2.5">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden />
                  <Link href={`/planning/${plan.id}#taken`} className="min-w-0 flex-1 hover:text-accent">
                    {t.title}
                    <span className="block text-xs text-ink-muted">
                      {plan.name}
                      {due && <span className={due.urgent ? "font-semibold text-accent-dark" : ""}> · {due.text}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">Niets dringends. Lekker bezig!</p>
          )}
          <Link href="/account/herinneringen" className="btn btn-ghost btn-sm mt-3">
            + Herinnering instellen
          </Link>
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-lg font-semibold tracking-normal">🎂 Binnenkort jarig</h2>
            <Link href="/account/mensen" className="btn btn-ghost btn-sm">
              {people.length ? "Alle mensen" : "Toevoegen"}
            </Link>
          </div>
          {birthdays.length ? (
            <ul className="mt-2 divide-y divide-sand-100">
              {birthdays.map((b) => (
                <li key={b.person.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {b.person.name}
                      {b.turns !== null && <span className="font-normal text-ink-soft"> wordt {b.turns}</span>}
                    </span>
                    <span className="text-xs text-ink-muted">
                      {formatDate(b.date, { day: "numeric", month: "long" })} · {daysLabel(b.daysAway)}
                    </span>
                  </span>
                  <Link href={planPartyHref(b, slugs)} className="btn btn-secondary btn-sm shrink-0">
                    Plan feest
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">Zet de verjaardagen van je dierbaren erin. Je ziet wie er binnenkort jarig is en krijgt een herinnering in je agenda.</p>
          )}
        </section>

        {favorites.length > 0 && (
          <section className="card p-5 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-lg font-semibold tracking-normal">❤️ Opgeslagen feestideeën</h2>
              <Link href="/account/favorieten" className="btn btn-ghost btn-sm">
                Alle ({favorites.length})
              </Link>
            </div>
            <ul className="mt-2 flex flex-wrap gap-2">
              {favorites.slice(0, 6).map((f) => (
                <li key={f.path}>
                  <Link href={f.path} className="chip border-sand-200 bg-white font-semibold text-ink hover:border-accent hover:text-accent">
                    {f.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section className="card mt-5 p-5">
        <h2 className="font-sans text-lg font-semibold tracking-normal">Instellingen</h2>
        <p className="mt-1 text-xs text-ink-muted">Ingelogd met Google{account.email ? ` als ${account.email}` : ""}.</p>
        <div className="mt-4">
          <AccountSettings newsletter={account.newsletter} email={account.email} />
        </div>
      </section>
    </div>
  );
}
