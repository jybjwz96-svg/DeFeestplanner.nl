import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import { getAccountId } from "@/lib/auth";
import { listFavorites, listPeople } from "@/lib/db/account";
import { getPlan } from "@/lib/db/plans";
import { getPartyType, listArticles } from "@/lib/db/catalog";
import { loadAccountPlans } from "@/lib/accountData";
import { splitPlans } from "@/lib/accountOverview";
import { assistantIdeas, type Idea } from "@/lib/partyAssistant";
import { daysLabel, planPartyHref, upcomingBirthdays } from "@/lib/birthdays";
import { daysAwayLabel, upcomingOccasions } from "@/data/seasons";
import { todayInNL } from "@/lib/today";
import { AccountHeader } from "@/components/account/AccountNav";
import { AddToPlanButton } from "@/components/account/AddToPlanButton";

export const metadata: Metadata = { title: "Persoonlijke feestassistent", robots: { index: false } };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function IdeaList({ title, intro, ideas, planId }: { title: string; intro?: string; ideas: Idea[]; planId: string }) {
  if (!ideas.length) return null;
  return (
    <section className="card p-5">
      <h2 className="font-sans text-lg font-semibold tracking-normal">{title}</h2>
      {intro && <p className="mt-0.5 text-sm text-ink-soft">{intro}</p>}
      <ul className="mt-3 divide-y divide-sand-100">
        {ideas.map((i) => (
          <li key={`${i.title}-${i.href ?? i.addArticle}`} className="flex items-center gap-3 py-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sand-100 text-lg" aria-hidden>
              {i.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-snug">{i.title}</span>
              <span className="block text-xs text-ink-soft">{i.text}</span>
            </span>
            {i.addArticle ? (
              <AddToPlanButton planId={planId} articleSlug={i.addArticle} name={i.title} />
            ) : i.href ? (
              <Link href={i.href} className="btn btn-ghost btn-sm shrink-0 px-2.5" aria-label={`Bekijk ${i.title}`}>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function AssistentPage({ searchParams }: { searchParams: Promise<{ feest?: string }> }) {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/assistent");
  const { feest } = await searchParams;
  const today = todayInNL();
  const [{ plans, reviews, parties }, favorites, people, articles] = await Promise.all([loadAccountPlans(id), listFavorites(id).catch(() => []), listPeople(id).catch(() => []), listArticles()]);
  const { upcoming, finished } = splitPlans(plans, reviews, iso(today));
  const chosen = plans.find((p) => p.plan.id === feest) ?? upcoming[0] ?? finished[0];
  const detail = chosen ? await getPlan(chosen.plan.id).catch(() => null) : null;
  // Met spullenlijst van het feest (voor "Niet vergeten?")
  const partyDetail = detail?.plan.partyType ? await getPartyType(detail.plan.partyType).catch(() => null) : null;

  const birthdays = upcomingBirthdays(people, today).filter((b) => b.daysAway <= 90).slice(0, 3);
  const occasions = upcomingOccasions(today, 3);
  const slugs = new Set(parties.keys());

  const ideas = detail
    ? assistantIdeas({
        plan: { id: detail.plan.id, name: detail.plan.name, partyType: detail.plan.partyType, style: detail.plan.style, guests: detail.plan.guests, articleSlugs: detail.items.map((i) => i.articleSlug).filter((x): x is string => !!x) },
        party: partyDetail,
        articles: new Map(articles.map((a) => [a.slug, a])),
        past: finished.map((p) => ({ id: p.plan.id, name: p.plan.name, partyType: p.plan.partyType, style: p.plan.style, rating: reviews[p.plan.id]?.rating ?? null, better: reviews[p.plan.id]?.better ?? "" })),
        favoritePaths: favorites.map((f) => f.path),
      })
    : null;

  return (
    <div className="container-page max-w-4xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Je feestassistent" intro="Ideeën die passen bij jouw feest, je eerdere feesten en je favorieten. Tik op 'Op mijn lijst' en het staat meteen op je checklist." />

      {plans.length > 1 && (
        <div className="mt-5">
          <p className="label">Ideeën voor</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {[...upcoming, ...finished].slice(0, 8).map((p) => (
              <Link key={p.plan.id} href={`/account/assistent?feest=${p.plan.id}`} className={`chip ${p.plan.id === chosen?.plan.id ? "border-ink bg-ink text-white" : "border-sand-200 bg-white"}`}>
                {p.plan.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-5">
        {ideas && detail ? (
          <>
            <IdeaList title="💡 Uit je eerdere feesten" ideas={ideas.fromPast} planId={detail.plan.id} />
            <IdeaList title="📌 Niet vergeten?" intro="Belangrijke spullen voor dit soort feest die nog niet op je lijst staan." ideas={ideas.forgotten} planId={detail.plan.id} />
            <IdeaList title={detail.plan.partyType === "kinderfeest" || detail.plan.partyType === "tienerfeest" ? "🎈 Thema's die passen" : "🎨 Stijlen die passen"} ideas={ideas.themes} planId={detail.plan.id} />
            <IdeaList title="✨ Decoratie" ideas={ideas.decoration} planId={detail.plan.id} />
            <IdeaList title="🎯 Activiteiten" ideas={ideas.activities} planId={detail.plan.id} />
            <IdeaList title="🍢 Eten en drinken" ideas={ideas.food} planId={detail.plan.id} />
          </>
        ) : (
          <p className="rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-soft">
            Plan eerst een feest, dan krijg je hier ideeën op maat.{" "}
            <Link href="/welk-feest" className="font-semibold text-accent underline">
              Weet je nog niet welk feest? Doe de keuzehulp.
            </Link>
          </p>
        )}

        <section className="card p-5">
          <h2 className="font-sans text-lg font-semibold tracking-normal">🗓️ Komt eraan</h2>
          <ul className="mt-2 divide-y divide-sand-100 text-sm">
            {birthdays.map((b) => (
              <li key={b.person.id} className="flex items-center gap-3 py-2.5">
                <span className="flex-1">
                  🎂 <strong>{b.person.name}</strong> {b.turns !== null ? `wordt ${b.turns}` : "is jarig"} · {daysLabel(b.daysAway).toLowerCase()}
                </span>
                <Link href={planPartyHref(b, slugs)} className="btn btn-secondary btn-sm shrink-0">
                  Plan feest
                </Link>
              </li>
            ))}
            {occasions.map(({ occasion: o, daysAway }) => (
              <li key={o.id} className="flex items-center gap-3 py-2.5">
                <span className="flex-1">
                  {o.emoji} <strong>{o.name}</strong> · {daysAwayLabel(daysAway).toLowerCase()}
                </span>
                <Link href={o.href} className="btn btn-ghost btn-sm shrink-0">
                  Ideeën
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
