"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Home,
  Lightbulb,
  Loader2,
  PiggyBank,
  Plus,
  RefreshCw,
  ShoppingCart,
  Sun,
  Trees,
  Undo2,
} from "lucide-react";
import type { Article, Category, PartyType, PlanInput, PlanLine, Suggestion } from "@/lib/types";
import { unitLabel } from "@/lib/types";
import { generateProposal, lineFromArticle, lineTotal, sumLines, totalsByCategory } from "@/lib/planner/generate";
import { chooseAcquisition, euro } from "@/lib/planner/quantity";
import { priorityLabel } from "@/data/partyTypes";
import { Icon } from "@/components/Icon";
import { PartyVisual } from "@/components/Visuals";
import { PriceNote } from "@/components/PriceTag";
import { BudgetBar, ChoiceGroup, Field, NumberStepper } from "./fields";

const STEPS = ["Je feest", "Gasten & locatie", "Budget", "Sfeer & wensen", "Jouw voorstel"] as const;

export function Configurator({ party, articles, categories }: { party: PartyType; articles: Article[]; categories: Category[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [input, setInput] = useState<PlanInput>({
    partyType: party.slug,
    name: party.name,
    description: "",
    date: null,
    guests: party.defaultGuests,
    location: party.defaultLocation,
    budget: Math.round(party.budgetPerGuest * party.defaultGuests),
    style: "",
    sourcing: "mix",
    wishes: "",
  });
  const [budgetTouched, setBudgetTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lines, setLines] = useState<(PlanLine & { included: boolean })[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const set = <K extends keyof PlanInput>(k: K, v: PlanInput[K]) => {
    setInput((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "guests" && !budgetTouched) next.budget = Math.round(party.budgetPerGuest * (v as number));
      return next;
    });
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const proposal = useMemo(() => generateProposal(input, party, articles), [input, party, articles]);
  const bySlug = useMemo(() => new Map(articles.map((a) => [a.slug, a])), [articles]);
  const catName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug;

  const validate = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (input.name.trim().length < 2) e.name = "Geef je feest een naam.";
      if (input.date && input.date < new Date().toISOString().slice(0, 10)) e.date = "Deze datum ligt in het verleden.";
    }
    if (s === 1 && (!Number.isInteger(input.guests) || input.guests < 1)) e.guests = "Vul minimaal 1 gast in.";
    if (s === 2 && input.budget < 0) e.budget = "Budget kan niet negatief zijn.";
    setErrors(e);
    return !Object.values(e).some(Boolean);
  };

  const next = () => {
    if (!validate(step)) return;
    if (step === 3) setLines(proposal.lines.map((l) => ({ ...l, included: true })));
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const back = () => setStep((s) => Math.max(0, s - 1));

  const included = (lines ?? []).filter((l) => l.included && l.qty > 0);
  const reviewTotal = sumLines(included);

  const updateLine = (slug: string | null, patch: Partial<PlanLine & { included: boolean }>) =>
    setLines((ls) => ls!.map((l) => (l.articleSlug === slug ? { ...l, ...patch } : l)));

  const addArticle = (slug: string) => {
    const a = bySlug.get(slug);
    if (!a || !lines) return;
    if (lines.some((l) => l.articleSlug === slug)) return updateLine(slug, { included: true });
    setLines([...lines, { ...lineFromArticle(a, input, "optioneel"), included: true }]);
  };

  const applySuggestion = (s: Suggestion) => {
    if (!lines || !s.articleSlug) return;
    if (s.replacementSlug) {
      const alt = bySlug.get(s.replacementSlug);
      const cur = lines.find((l) => l.articleSlug === s.articleSlug);
      if (!alt || !cur) return;
      setLines(lines.map((l) => (l.articleSlug === s.articleSlug ? { ...lineFromArticle(alt, input, cur.priority), note: `Goedkoper alternatief voor ${cur.name}`, included: true } : l)));
    } else if (s.kind === "alternatief") {
      const cur = lines.find((l) => l.articleSlug === s.articleSlug);
      const a = bySlug.get(s.articleSlug);
      if (!cur || !a) return;
      const acq = cur.acquisition === "kopen" ? "huren" : "kopen";
      const price = acq === "kopen" ? a.buyPrice : a.rentPrice;
      if (price !== null) updateLine(cur.articleSlug, { acquisition: acq, unitPrice: price });
    } else if (s.kind === "budget") {
      updateLine(s.articleSlug, { included: false });
    } else {
      addArticle(s.articleSlug);
    }
  };

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input,
          lines: included.map(({ included: _i, ...l }) => l),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Opslaan is niet gelukt.");
      router.push(`/planning/${data.id}?nieuw=1`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Opslaan is niet gelukt.");
      setSaving(false);
    }
  };

  const liveTotal = step < 4 ? proposal.total : reviewTotal;

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <div className="flex items-center gap-4">
            <PartyVisual theme={party.theme} icon={party.icon} imageUrl={party.imageUrl} name={party.name} className="h-14 w-14 shrink-0 rounded-2xl" size="sm" />
            <div>
              <p className="eyebrow">Feest configureren</p>
              <h1 className="text-2xl font-semibold sm:text-3xl">{party.name}</h1>
            </div>
          </div>

          {/* Stappen */}
          <ol className="mt-8 flex gap-1.5" aria-label="Voortgang">
            {STEPS.map((s, i) => (
              <li key={s} className="flex-1">
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => i < step && setStep(i)}
                  className="group w-full text-left disabled:cursor-default"
                  aria-current={i === step ? "step" : undefined}
                >
                  <span className={`block h-1.5 rounded-full transition ${i <= step ? "bg-accent" : "bg-sand-200"}`} />
                  <span className={`mt-2 hidden text-xs font-medium sm:block ${i === step ? "text-ink" : "text-ink-muted"}`}>
                    {i + 1}. {s}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-ink-muted sm:hidden">
            Stap {step + 1} van {STEPS.length}: {STEPS[step]}
          </p>

          <div key={step} className="animate-fade-up mt-8">
            {step === 0 && (
              <section className="card space-y-6 p-6 sm:p-8">
                <h2 className="text-2xl font-semibold">Wat gaan we vieren?</h2>
                <Field label="Wat is de naam van het feest?" htmlFor="naam" error={errors.name} hint="Bijvoorbeeld: 'Zomerfeest bij Sanne' of 'Opa's 80e'">
                  <input id="naam" className="input" value={input.name} maxLength={120} onChange={(e) => set("name", e.target.value)} />
                </Field>
                <Field label="Op welke datum vindt het plaats?" htmlFor="datum" error={errors.date} hint="De checklist en tijdlijn rekenen terug vanaf deze datum. Nog niet bekend? Laat leeg.">
                  <input id="datum" type="date" className="input max-w-xs" value={input.date ?? ""} onChange={(e) => set("date", e.target.value || null)} />
                </Field>
              </section>
            )}

            {step === 1 && (
              <section className="card space-y-7 p-6 sm:p-8">
                <h2 className="text-2xl font-semibold">Wie komen er en waar?</h2>
                <Field label="Hoeveel gasten verwacht je?" htmlFor="gasten" error={errors.guests} hint="Aantallen van alle artikelen worden hierop afgestemd.">
                  <div className="flex flex-wrap items-center gap-4">
                    <NumberStepper id="gasten" label="Aantal gasten" value={input.guests} min={1} max={2000} onChange={(n) => set("guests", n)} />
                    <input type="range" min={1} max={200} value={Math.min(200, input.guests)} onChange={(e) => set("guests", Number(e.target.value))} className="w-full max-w-xs accent-[var(--color-accent)]" aria-label="Aantal gasten schuifregelaar" />
                  </div>
                </Field>
                <div>
                  <p className="label">Waar vindt het feest plaats?</p>
                  <ChoiceGroup
                    name="Locatie"
                    value={input.location}
                    onChange={(v) => set("location", v)}
                    options={[
                      { value: "binnen", label: "Binnen", description: "Thuis, zaal of restaurant", icon: <Home className="h-5 w-5" /> },
                      { value: "buiten", label: "Buiten", description: "Tuin, straat of park", icon: <Trees className="h-5 w-5" /> },
                      { value: "beide", label: "Binnen én buiten", description: "Bijvoorbeeld huis met tuin", icon: <Building2 className="h-5 w-5" /> },
                    ]}
                  />
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="card space-y-7 p-6 sm:p-8">
                <h2 className="text-2xl font-semibold">Budget en aanpak</h2>
                <Field label="Wat is je beschikbare budget?" htmlFor="budget" error={errors.budget} hint={`Gemiddeld ca. ${euro(party.budgetPerGuest)} per gast voor een ${party.name.toLowerCase()}. Vul 0 in voor 'geen limiet'.`}>
                  <div className="relative max-w-xs">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted">€</span>
                    <input
                      id="budget"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step={50}
                      className="input pl-8"
                      value={input.budget}
                      onChange={(e) => {
                        setBudgetTouched(true);
                        set("budget", Math.max(0, Number(e.target.value)));
                      }}
                    />
                  </div>
                </Field>
                <div>
                  <p className="label">Wil je zelf alles regelen of ook artikelen huren?</p>
                  <ChoiceGroup
                    name="Kopen of huren"
                    value={input.sourcing}
                    onChange={(v) => set("sourcing", v)}
                    options={[
                      { value: "mix", label: "Slim combineren", description: "Per artikel de voordeligste keuze", icon: <PiggyBank className="h-5 w-5" /> },
                      { value: "kopen", label: "Zelf kopen", description: "Alles kopen waar dat kan", icon: <ShoppingCart className="h-5 w-5" /> },
                      { value: "huren", label: "Zoveel mogelijk huren", description: "Minder opslag en afwas", icon: <RefreshCw className="h-5 w-5" /> },
                    ]}
                  />
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="card space-y-7 p-6 sm:p-8">
                <h2 className="text-2xl font-semibold">Sfeer en wensen</h2>
                <div>
                  <p className="label">Welke sfeer of stijl wil je?</p>
                  <div className="flex flex-wrap gap-2">
                    {party.styles.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => set("style", input.style === s ? "" : s)}
                        className={`rounded-full border px-4 py-2 text-sm transition ${input.style === s ? "border-accent bg-accent text-white" : "border-sand-300 bg-white hover:border-sand-400"}`}
                        aria-pressed={input.style === s}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <input className="input mt-3" placeholder="Of beschrijf zelf, bijvoorbeeld 'Hawaii' of 'jaren 80'" value={party.styles.includes(input.style) ? "" : input.style} onChange={(e) => set("style", e.target.value)} maxLength={120} />
                </div>
                <Field label="Zijn er specifieke wensen?" htmlFor="wensen" hint="Bijvoorbeeld: 'veel vegetarisch', 'karaoke', 'kinderen aanwezig', 'een fotowand'. We vullen het voorstel daarop aan.">
                  <textarea id="wensen" rows={4} className="input" value={input.wishes} maxLength={2000} onChange={(e) => set("wishes", e.target.value)} />
                </Field>
              </section>
            )}

            {step === 4 && lines && (
              <Review
                input={input}
                lines={lines}
                suggestions={buildReviewSuggestions(proposal.suggestions, lines)}
                skipped={proposal.skipped.filter((s) => !lines.some((l) => l.articleSlug === s.articleSlug))}
                bySlug={bySlug}
                catName={catName}
                categories={categories}
                updateLine={updateLine}
                addArticle={addArticle}
                applySuggestion={applySuggestion}
                reset={() => setLines(proposal.lines.map((l) => ({ ...l, included: true })))}
                taskCount={proposal.tasks.length}
              />
            )}
          </div>

          {saveError && (
            <p role="alert" className="mt-4 flex items-center gap-2 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
              <AlertTriangle className="h-4 w-4" /> {saveError}
            </p>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            <button type="button" onClick={back} className="btn btn-ghost" disabled={step === 0}>
              <ArrowLeft className="h-4 w-4" /> Vorige
            </button>
            {step < 4 ? (
              <button type="button" onClick={next} className="btn btn-primary px-6">
                {step === 3 ? "Toon mijn voorstel" : "Volgende"} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={save} className="btn btn-primary px-6" disabled={saving || included.length === 0}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Bewaar in Mijn planning
              </button>
            )}
          </div>
        </div>

        {/* Live samenvatting */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Live voorstel</p>
            <p className="mt-2 font-display text-4xl font-semibold tabular-nums">{euro(Math.round(liveTotal))}</p>
            <p className="text-sm text-ink-soft">
              geschat · {input.guests} gasten{input.budget > 0 && <> · budget {euro(input.budget)}</>}
            </p>
            <div className="mt-4">
              <BudgetBar total={liveTotal} budget={input.budget} />
              {input.budget > 0 && (
                <p className={`mt-2 text-xs font-medium ${liveTotal > input.budget ? "text-danger" : "text-sage"}`}>
                  {liveTotal > input.budget ? `${euro(Math.round(liveTotal - input.budget))} boven budget` : `${euro(Math.round(input.budget - liveTotal))} over`}
                </p>
              )}
            </div>
            <ul className="mt-5 space-y-2 border-t border-sand-100 pt-4 text-sm">
              {totalsByCategory(step < 4 ? proposal.lines : included)
                .slice(0, 6)
                .map((c) => (
                  <li key={c.category} className="flex justify-between gap-3">
                    <span className="text-ink-soft">{catName(c.category)}</span>
                    <span className="tabular-nums">{euro(Math.round(c.total))}</span>
                  </li>
                ))}
            </ul>
            <p className="mt-4 border-t border-sand-100 pt-4 text-xs text-ink-muted">
              {step < 4 ? proposal.lines.length : included.length} artikelen · {proposal.tasks.length} taken in je checklist
            </p>
          </div>
          {step < 4 && proposal.suggestions[0] && (
            <div className="mt-4 flex gap-3 rounded-2xl bg-accent-soft/60 p-4 text-sm text-ink-soft">
              <Lightbulb className="h-5 w-5 shrink-0 text-accent" />
              <p>{proposal.suggestions[0].message}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/** Suggesties die nog relevant zijn voor de huidige (bewerkte) lijst. */
function buildReviewSuggestions(base: Suggestion[], lines: (PlanLine & { included: boolean })[]): Suggestion[] {
  const present = new Set(lines.filter((l) => l.included).map((l) => l.articleSlug));
  return base.filter((s) => {
    if (s.kind === "alternatief" || (s.kind === "budget" && s.articleSlug)) return !!s.articleSlug && present.has(s.articleSlug) && (!s.replacementSlug || !present.has(s.replacementSlug));
    if (s.kind === "tip" && s.articleSlug) return !present.has(s.articleSlug);
    return true;
  });
}

function Review({
  input,
  lines,
  suggestions,
  skipped,
  bySlug,
  catName,
  categories,
  updateLine,
  addArticle,
  applySuggestion,
  reset,
  taskCount,
}: {
  input: PlanInput;
  lines: (PlanLine & { included: boolean })[];
  suggestions: Suggestion[];
  skipped: PlanLine[];
  bySlug: Map<string, Article>;
  catName: (s: string) => string;
  categories: Category[];
  updateLine: (slug: string | null, patch: Partial<PlanLine & { included: boolean }>) => void;
  addArticle: (slug: string) => void;
  applySuggestion: (s: Suggestion) => void;
  reset: () => void;
  taskCount: number;
}) {
  const groups = categories.map((c) => ({ c, ls: lines.filter((l) => l.category === c.slug) })).filter((g) => g.ls.length);
  return (
    <section className="space-y-6">
      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold">Jouw voorstel voor {input.name}</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Vink uit wat je niet nodig hebt, pas aantallen aan of kies huren/kopen. Na het bewaren krijg je ook een checklist met {taskCount} taken en een tijdlijn.
            </p>
          </div>
          <button type="button" onClick={reset} className="btn btn-ghost btn-sm">
            <Undo2 className="h-3.5 w-3.5" /> Herstel voorstel
          </button>
        </div>
      </div>

      {suggestions.length > 0 && (
        <div className="card p-6">
          <h3 className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
            <Lightbulb className="h-5 w-5 text-accent" /> Slimme suggesties
          </h3>
          <ul className="mt-3 space-y-2">
            {suggestions.slice(0, 8).map((s, i) => (
              <li key={i} className={`flex flex-col gap-2 rounded-xl p-3 text-sm sm:flex-row sm:items-center sm:justify-between ${s.kind === "budget" && !s.articleSlug ? "bg-danger-soft/60" : "bg-sand-100"}`}>
                <span className="flex gap-2">
                  {s.kind === "weer" ? <Sun className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> : s.kind === "budget" ? <PiggyBank className="mt-0.5 h-4 w-4 shrink-0 text-danger" /> : <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />}
                  {s.message}
                </span>
                {s.articleSlug && (
                  <button type="button" onClick={() => applySuggestion(s)} className="btn btn-secondary btn-sm shrink-0">
                    {s.replacementSlug ? "Vervangen" : s.kind === "alternatief" ? "Toepassen" : s.kind === "budget" ? "Weglaten" : "Toevoegen"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {groups.map(({ c, ls }) => (
        <div key={c.slug} className="card overflow-hidden">
          <h3 className="flex items-center justify-between gap-2 border-b border-sand-100 bg-sand-50 px-5 py-3 font-sans text-sm font-semibold tracking-normal">
            <span className="flex items-center gap-2">
              <Icon name={c.icon} className="h-4 w-4 text-accent" /> {c.name}
            </span>
            <span className="tabular-nums text-ink-soft">{euro(Math.round(sumLines(ls.filter((l) => l.included))))}</span>
          </h3>
          <ul className="divide-y divide-sand-100">
            {ls.map((l) => {
              const a = l.articleSlug ? bySlug.get(l.articleSlug) : undefined;
              const canSwitch = a && a.buyPrice !== null && a.rentPrice !== null && a.buyPrice > 0;
              return (
                <li key={l.articleSlug} className={`grid gap-3 px-5 py-3.5 sm:grid-cols-[auto_1fr_auto_auto] sm:items-center ${l.included ? "" : "opacity-45"}`}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[var(--color-accent)]"
                    checked={l.included}
                    onChange={(e) => updateLine(l.articleSlug, { included: e.target.checked })}
                    aria-label={`${l.name} opnemen`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{l.name}</p>
                    <p className="text-xs text-ink-muted">
                      {priorityLabel(l.priority)}
                      {l.note && <> · {l.note}</>}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      className="input w-20 py-1.5 text-center tabular-nums"
                      value={l.qty}
                      aria-label={`Aantal ${l.name}`}
                      onChange={(e) => updateLine(l.articleSlug, { qty: Math.max(0, Number(e.target.value)) })}
                    />
                    <span className="text-xs text-ink-muted">{unitLabel(l.unit, l.qty)}</span>
                    {canSwitch ? (
                      <select
                        className="input w-auto py-1.5 text-xs"
                        value={l.acquisition}
                        aria-label={`Kopen of huren: ${l.name}`}
                        onChange={(e) => {
                          const acq = e.target.value as "kopen" | "huren";
                          updateLine(l.articleSlug, { acquisition: acq, unitPrice: acq === "kopen" ? a!.buyPrice! : a!.rentPrice! });
                        }}
                      >
                        <option value="kopen">kopen à {euro(a!.buyPrice!)}</option>
                        <option value="huren">huren à {euro(a!.rentPrice!)}</option>
                      </select>
                    ) : (
                      <span className="chip">{l.acquisition}</span>
                    )}
                  </div>
                  <span className="text-right text-sm font-semibold tabular-nums">{lineTotal(l) > 0 ? euro(lineTotal(l)) : "—"}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {skipped.length > 0 && (
        <div className="card p-6">
          <h3 className="font-sans text-base font-semibold tracking-normal">Optioneel, buiten je budget</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {skipped.map((s) => (
              <li key={s.articleSlug} className="flex items-center justify-between gap-3 rounded-xl bg-sand-100 p-3 text-sm">
                <span>
                  {s.name}
                  <span className="block text-xs text-ink-muted">
                    {catName(s.category)} · {euro(lineTotal(s))}
                  </span>
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => addArticle(s.articleSlug!)}>
                  <Plus className="h-3.5 w-3.5" /> Toch toevoegen
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ExtraArticlePicker articles={[...bySlug.values()]} present={new Set(lines.map((l) => l.articleSlug!))} onAdd={addArticle} input={input} />
      <PriceNote />
    </section>
  );
}

function ExtraArticlePicker({ articles, present, onAdd, input }: { articles: Article[]; present: Set<string>; onAdd: (slug: string) => void; input: PlanInput }) {
  const [q, setQ] = useState("");
  const results = q.trim().length >= 2
    ? articles.filter((a) => !present.has(a.slug) && (a.name.toLowerCase().includes(q.toLowerCase()) || a.tags.some((t) => t.includes(q.toLowerCase())))).slice(0, 8)
    : [];
  return (
    <div className="card p-6">
      <label htmlFor="zoek-artikel" className="font-sans text-base font-semibold tracking-normal">
        Iets missen? Zoek in de catalogus
      </label>
      <input id="zoek-artikel" className="input mt-3" placeholder="Bijvoorbeeld: springkussen, karaoke, statafel…" value={q} onChange={(e) => setQ(e.target.value)} />
      {results.length > 0 && (
        <ul className="mt-3 divide-y divide-sand-100">
          {results.map((a) => {
            const { unitPrice } = chooseAcquisition(a, input.sourcing);
            return (
              <li key={a.slug} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="flex items-center gap-2">
                  <Icon name={a.icon} className="h-4 w-4 text-ink-muted" /> {a.name}
                  <span className="text-xs text-ink-muted">{euro(unitPrice)}</span>
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => onAdd(a.slug)}>
                  <Plus className="h-3.5 w-3.5" /> Toevoegen
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {q.trim().length >= 2 && results.length === 0 && <p className="mt-3 text-sm text-ink-muted">Niets gevonden. In je dashboard kun je ook een eigen artikel toevoegen.</p>}
    </div>
  );
}
