import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, CalendarDays, Camera, Heart, PartyPopper, Users } from "lucide-react";
import { currentAccount, googleEnabled, safeBack } from "@/lib/auth";
import { listFavorites, listPeople, listWallsFor, photoCounts } from "@/lib/db/account";
import { listPlansForOwner } from "@/lib/db/plans";
import { listPartyTypes } from "@/lib/db/catalog";
import { daysLabel, planPartyHref, upcomingBirthdays } from "@/lib/birthdays";
import { formatDate } from "@/lib/planner/tasks";
import { todayInNL } from "@/lib/today";
import { AccountPerks, NotRequiredNote } from "@/components/account/AccountPerks";
import { LoginBox } from "@/components/account/LoginBox";
import { AccountSettings } from "@/components/account/AccountSettings";

export const metadata: Metadata = { title: "Mijn account", robots: { index: false } };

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

  const [plans, people, favorites, parties] = await Promise.all([
    listPlansForOwner(account.id).catch(() => []),
    listPeople(account.id).catch(() => []),
    listFavorites(account.id).catch(() => []),
    listPartyTypes(),
  ]);
  const planIds = plans.map((p) => p.plan.id);
  const [walls, counts] = await Promise.all([listWallsFor(planIds).catch(() => []), photoCounts(planIds).catch(() => ({}) as Record<string, number>)]);
  const photoTotal = Object.values(counts).reduce((a, b) => a + b, 0);
  const birthdays = upcomingBirthdays(people, todayInNL()).slice(0, 3);
  const slugs = new Set(parties.map((p) => p.slug));
  const wallPlans = plans.filter((p) => walls.some((w) => w.planId === p.plan.id));
  const back = q.terug ? safeBack(q.terug) : null;

  const tiles = [
    { href: "/mijn-planning", icon: PartyPopper, title: "Mijn feesten", sub: `${plans.length} ${plans.length === 1 ? "feest" : "feesten"}` },
    { href: wallPlans[0] ? `/planning/${wallPlans[0].plan.id}/fotos` : "#fotomuur", icon: Camera, title: "Fotomuur", sub: photoTotal ? `${photoTotal} foto's` : "Nog geen foto's" },
    { href: "/account/mensen", icon: Users, title: "Mijn mensen", sub: birthdays[0] ? `${birthdays[0].person.name}: ${daysLabel(birthdays[0].daysAway).toLowerCase()}` : "Verjaardagen en cadeaus" },
    { href: "/account/favorieten", icon: Heart, title: "Favorieten", sub: `${favorites.length} bewaard` },
  ];

  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Mijn account</p>
      <h1 className="mt-2 text-4xl font-semibold">Hoi{account.name ? ` ${account.name}` : ""} 👋</h1>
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
        <p className="mt-2 text-ink-soft">Je feesten, foto&apos;s, verjaardagen en favorieten op één plek, op elk apparaat waar je inlogt.</p>
      )}

      <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.title}>
            <Link href={t.href} className="card flex h-full flex-col gap-2 p-4 transition hover:-translate-y-0.5">
              <t.icon className="h-6 w-6 text-accent" aria-hidden />
              <span className="font-semibold">{t.title}</span>
              <span className="text-xs text-ink-soft">{t.sub}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-lg font-semibold tracking-normal">🎂 Binnenkort jarig</h2>
            <Link href="/account/mensen" className="btn btn-ghost btn-sm">
              {people.length ? "Alle mensen" : "Toevoegen"}
            </Link>
          </div>
          {birthdays.length ? (
            <ul className="mt-3 divide-y divide-sand-100">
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

        <section id="fotomuur" className="card scroll-mt-24 p-5">
          <h2 className="font-sans text-lg font-semibold tracking-normal">📸 Fotomuren</h2>
          {plans.length ? (
            <ul className="mt-3 divide-y divide-sand-100">
              {plans.slice(0, 5).map(({ plan }) => {
                const has = walls.some((w) => w.planId === plan.id);
                return (
                  <li key={plan.id} className="flex items-center gap-3 py-2.5 text-sm">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{plan.name}</span>
                      <span className="flex items-center gap-1 text-xs text-ink-muted">
                        <CalendarDays className="h-3 w-3" /> {plan.date ? formatDate(plan.date, { day: "numeric", month: "short", year: "numeric" }) : "geen datum"}
                        {has && ` · ${counts[plan.id] ?? 0} foto's`}
                      </span>
                    </span>
                    <Link href={`/planning/${plan.id}/fotos`} className={`btn btn-sm shrink-0 ${has ? "btn-secondary" : "btn-primary"}`}>
                      {has ? "Album" : "Maak QR-code"}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">
              Plan eerst een feest. Daarna maak je met één tik een QR-code waarmee gasten hun foto&apos;s sturen.{" "}
              <Link href="/feesten" className="font-semibold text-accent underline">
                Feest plannen
              </Link>
            </p>
          )}
        </section>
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
