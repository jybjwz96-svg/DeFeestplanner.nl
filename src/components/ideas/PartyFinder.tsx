"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { findParties, QUESTIONS, type FinderAnswers, type FinderResult } from "@/lib/partyFinder";

export interface FinderParty {
  slug: string;
  name: string;
  tagline: string;
  imageUrl: string | null;
  styles: string[];
}

export function PartyFinder({ parties, styleNames }: { parties: FinderParty[]; styleNames: Record<string, string> }) {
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

  if (done && results) {
    const [best, ...rest] = results;
    const bestParty = parties.find((p) => p.slug === best.party)!;
    return (
      <div className="animate-fade-up space-y-6">
        <div className="card overflow-hidden">
          {bestParty.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bestParty.imageUrl.replace("w=1600", "w=1000")} alt="" className="h-56 w-full object-cover sm:h-72" />
          )}
          <div className="p-6 sm:p-8">
            <p className="eyebrow">Dit past het best bij jou</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{bestParty.name}</h2>
            <p className="mt-2 text-lg text-ink-soft">{bestParty.tagline}</p>
            <p className="mt-3 text-sm text-ink-soft">
              Stijltip:{" "}
              <Link href={`/inspiratie#${best.style}`} className="font-semibold text-accent underline">
                {styleNames[best.style] ?? best.style}
              </Link>
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href={`/feesten/${bestParty.slug}`} className="btn btn-primary px-6 py-3 text-base">
                Plan dit feest <ArrowRight className="h-4 w-4" />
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
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {rest.map((r) => {
                const p = parties.find((x) => x.slug === r.party)!;
                return (
                  <Link key={r.party} href={`/feesten/${p.slug}`} className="card group p-5 transition hover:-translate-y-0.5">
                    <p className="font-display text-xl font-semibold">{p.name}</p>
                    <p className="mt-1 text-sm text-ink-soft">{p.tagline}</p>
                    <p className="mt-2 text-xs text-ink-muted">Stijltip: {styleNames[r.style] ?? r.style}</p>
                  </Link>
                );
              })}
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
    </div>
  );
}
