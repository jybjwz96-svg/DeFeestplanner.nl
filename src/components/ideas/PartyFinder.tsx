"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { findParties, PARTY_IDEAS, QUESTIONS, type FinderAnswers, type FinderResult } from "@/lib/partyFinder";

export interface FinderParty {
  slug: string;
  name: string;
  tagline: string;
  imageUrl: string | null;
  styles: string[];
}

interface Shown {
  title: string;
  tagline: string;
  href: string;
  imageUrl: string | null;
  emoji?: string;
  style: string;
  cta: string;
}

export function PartyFinder({ parties, styleNames, styleImages }: { parties: FinderParty[]; styleNames: Record<string, string>; styleImages: Record<string, string> }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<FinderAnswers>>({});
  const [results, setResults] = useState<FinderResult[] | null>(null);

  const done = step >= QUESTIONS.length;
  useEffect(() => {
    if (done && answers.who && answers.size && answers.vibe) {
      const partyStyles = Object.fromEntries(parties.map((p) => [p.slug, p.styles]));
      setResults(findParties(answers as FinderAnswers, partyStyles, new Date().getMonth()));
    }
  }, [done, answers, parties]);

  const restart = () => {
    setStep(0);
    setAnswers({});
    setResults(null);
  };

  const show = (r: FinderResult): Shown => {
    if (r.kind === "idee") {
      const i = PARTY_IDEAS.find((x) => x.id === r.id)!;
      return { title: i.name, tagline: i.tagline, href: r.href!, imageUrl: styleImages[r.style] ?? null, emoji: i.emoji, style: r.style, cta: "Maak hier een lijst voor" };
    }
    const p = parties.find((x) => x.slug === r.id)!;
    return { title: p.name, tagline: p.tagline, href: `/feesten/${p.slug}?stijl=${r.style}`, imageUrl: p.imageUrl ? p.imageUrl.replace("w=1600", "w=1000") : (styleImages[r.style] ?? null), style: r.style, cta: "Plan dit feest" };
  };

  if (done && results && results.length) {
    const [best, ...rest] = results.map(show);
    return (
      <div className="animate-fade-up space-y-6">
        <div className="card overflow-hidden">
          {best.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={best.imageUrl} alt="" className="h-56 w-full object-cover sm:h-72" />
          )}
          <div className="p-6 sm:p-8">
            <p className="eyebrow">Dit past het best bij jou</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">
              {best.emoji && <span aria-hidden>{best.emoji} </span>}
              {best.title}
            </h2>
            <p className="mt-2 text-lg text-ink-soft">{best.tagline}</p>
            <p className="mt-3 text-sm text-ink-soft">
              Stijltip:{" "}
              <Link href={`/inspiratie#${best.style}`} className="font-semibold text-accent underline">
                {styleNames[best.style] ?? best.style}
              </Link>
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href={best.href} className="btn btn-primary px-6 py-3 text-base">
                {best.cta} <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" className="btn btn-ghost" onClick={restart}>
                <RotateCcw className="h-4 w-4" /> Opnieuw
              </button>
            </div>
          </div>
        </div>
        {rest.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-ink-muted">Ook leuk voor jou</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {rest.map((r) => (
                <Link key={r.href} href={r.href} className="card group overflow-hidden transition hover:-translate-y-0.5">
                  {r.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.imageUrl} alt="" className="h-28 w-full object-cover" loading="lazy" />
                  )}
                  <div className="p-4">
                    <p className="font-display text-lg font-semibold leading-snug">
                      {r.emoji && <span aria-hidden>{r.emoji} </span>}
                      {r.title}
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">{r.tagline}</p>
                    <p className="mt-2 text-xs text-ink-muted">Stijltip: {styleNames[r.style] ?? r.style}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
        <p className="text-sm text-ink-soft">
          Staat jouw feest er niet tussen?{" "}
          <Link href="/eigen-feest" className="text-accent underline">
            Omschrijf je eigen feest
          </Link>{" "}
          en wij maken een lijst op maat.
        </p>
      </div>
    );
  }

  const q = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];
  return (
    <div className="card p-6 sm:p-8">
      <div className="flex items-center justify-between text-sm text-ink-muted">
        <span>
          Vraag {Math.min(step, QUESTIONS.length - 1) + 1} van {QUESTIONS.length}
        </span>
        {step > 0 && (
          <button type="button" className="inline-flex items-center gap-1 hover:text-ink" onClick={() => setStep((s) => s - 1)}>
            <ArrowLeft className="h-4 w-4" /> Terug
          </button>
        )}
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand-100">
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} />
      </div>
      <h2 className="mt-6 text-2xl font-semibold sm:text-3xl">{q.question}</h2>
      <div key={q.key} className="animate-fade-up mt-5 grid gap-3 sm:grid-cols-2">
        {q.options.map((o) => {
          const on = answers[q.key] === o.id;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setAnswers((a) => ({ ...a, [q.key]: o.id }));
                setStep((s) => s + 1);
              }}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left text-base font-medium transition ${on ? "border-accent bg-accent-soft/50" : "border-sand-200 bg-white hover:border-accent"}`}
            >
              <span className="text-2xl" aria-hidden>
                {o.emoji}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="party-rainbow mt-6 font-display text-lg font-black italic"
        onClick={() => {
          const pick = (list: readonly { id: string }[]) => list[Math.floor(Math.random() * list.length)].id;
          setAnswers(Object.fromEntries(QUESTIONS.map((x) => [x.key, pick(x.options)])) as unknown as FinderAnswers);
          setStep(QUESTIONS.length);
        }}
      >
        🎲 Verras me met een random feest!
      </button>
    </div>
  );
}
