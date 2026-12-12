"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Bot, Building2, Home, Loader2, Mail, PartyPopper, RotateCcw, Save, Sparkles, Trash2, Trees, Wand2 } from "lucide-react";
import type { Article, Category, LocationKind, PartyType, PlanInput, PlanLine, ProductLink } from "@/lib/types";
import type { AssistantResult } from "@/lib/assistant";
import { generateProposal } from "@/lib/planner/generate";
import { missingSuggestions } from "@/lib/planner/insights";
import { STYLES, styleFromText } from "@/data/styles";
import { partyName } from "@/lib/partyNames";
import { Icon } from "./Icon";
import { AffiliateNotice } from "./ProductLinks";
import { PartyDesignCard } from "./PartyDesignCard";
import { StyleInspiration, StylePicker } from "./StylePicker";
import { AcquireChoice, ChoiceGroup, Field, NumberStepper } from "./configurator/fields";
import { ChecklistBoard, ProgressSummary } from "./checklist/ChecklistBoard";
import { SavePlanPanel } from "./checklist/SavePlanPanel";
import { BudgetCounter } from "./budget/BudgetCounter";
import { type LocalPlanState, useLocalPlan, withKeys } from "./checklist/useLocalPlan";
import { holidayDate } from "@/lib/holidayDate";
import { errorText } from "@/lib/errorText";

/** Voorbeelden: korte knop, met één tik staat de hele omschrijving erin. */
const EXAMPLES = [
  { label: "🍸 Zomerse cocktailavond", text: "Een zomerse cocktailparty in de tuin voor 25 vrienden, met mocktails, lichtsnoeren en loungemuziek." },
  { label: "🕺 Jaren 80 verjaardag", text: "Een jaren 80 feest voor mijn 40e verjaardag met 50 vrienden, met karaoke en een fotowand." },
  { label: "🦖 Dino-kinderfeest", text: "Kinderfeest voor 10 kinderen thuis met een dino-thema, spelletjes en een speurtocht." },
  { label: "🔥 Winterse BBQ", text: "Winterse BBQ in de tuin met vuurkorven en glühwein voor 25 mensen." },
  { label: "🧡 Hollandse avond", text: "Een gezellige Hollandse avond voor 35 personen in een partytent, met bitterballen en meezingers." },
];

const BASE_INPUT: PlanInput = { partyType: null, name: "", description: "", date: null, guests: 25, location: "binnen", areaM2: null, style: "", wishes: "" };

/**
 * Eigen feest samenstellen: omschrijf je idee, kies stijl en categorieën en laat de
 * feestassistent (AI als die is ingesteld, anders ingebouwd) een checklist maken.
 * Alles wordt automatisch in de browser bewaard.
 */
export function CustomParty({ articles, categories, parties, links, idea, ideaStyle }: { articles: Article[]; categories: Category[]; parties: PartyType[]; links: Record<string, ProductLink[]>; idea?: string; ideaStyle?: string }) {
  const initial = useCallback((): LocalPlanState => ({ v: 2, input: BASE_INPUT, lines: [], customCategories: [], updatedAt: new Date().toISOString() }), []);
  const [partyCtx, setPartyCtx] = useState<PartyType | null>(null);
  const plan = useLocalPlan("fp:eigen-feest", initial, { partyType: partyCtx, articles });
  const { input, lines, customCategories } = plan.state;
  const [selectedCats, setSelectedCats] = useState<string[]>(categories.map((c) => c.slug));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AssistantResult | null>(null);
  const [activities, setActivities] = useState<string[]>([]);

  // Na herladen: het feesttype hoort bij de bewaarde invoer
  useEffect(() => setPartyCtx(parties.find((p) => p.slug === input.partyType) ?? null), [input.partyType, parties]);

  const set = (patch: Partial<PlanInput>) => plan.setInput(patch);

  // Vanuit de keuzehulp: het gekozen idee alvast invullen .
  // Loopt na het terugzetten van de bewaarde stand (die zit eerder in dezelfde render), dus het idee wint.
  const ideaApplied = useRef(false);
  const autoName = useRef("");
  const legacyName = useRef(false);
  const [nameIdx, setNameIdx] = useState(1);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("fp:eigen-feest:autonaam");
      // Oudere bezoekers: een bewaarde naam van vóór deze versie was (vrijwel altijd) automatisch bedacht.
      legacyName.current = saved === null;
      autoName.current = saved ?? "";
    } catch {
      // geen opslag
    }
  }, []);
  const { setInput } = plan;
  useEffect(() => {
    if (!idea || ideaApplied.current) return;
    ideaApplied.current = true;
    // Thema en naam horen bij het idee: meteen invullen, zodat je niet opnieuw hoeft te kiezen.
    const style = (ideaStyle && STYLES.some((x) => x.id === ideaStyle) ? ideaStyle : styleFromText(idea)?.id) ?? "";
    const name = partyName(idea);
    autoName.current = name;
    legacyName.current = false;
    try {
      localStorage.setItem("fp:eigen-feest:autonaam", name);
    } catch {
      // geen opslag
    }
    setInput({ description: idea, style, name, partyType: null });
  }, [idea, ideaStyle, setInput]);
  const hasList = lines.length > 0;

  const build = async (useAssistant: boolean) => {
    const description = input.description.trim();
    if (useAssistant && description.length < 10) return setError("Beschrijf je feest in minimaal één zin, dan kan de assistent je helpen.");
    setError(null);
    setLoading(true);
    try {
      let r: AssistantResult | null = null;
      if (useAssistant) {
        const res = await fetch("/api/assistent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ description }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "De assistent kon geen voorstel maken.");
        r = data as AssistantResult;
      }
      const base = r?.baseParty ? (parties.find((p) => p.slug === r!.baseParty) ?? null) : null;
      const style = input.style || (r?.style && styleFromText(r.style)?.id) || r?.style || "";
      const next: PlanInput = {
        ...input,
        partyType: base?.slug ?? null,
        date: input.date ?? holidayDate(base?.slug)?.date ?? null,
        // Een naam die de assistent eerder bedacht, vervangen we bij een nieuwe omschrijving; een zelf getypte naam blijft staan.
        name: (input.name.trim() && input.name.trim() !== autoName.current && !legacyName.current ? input.name.trim() : "") || r?.name || partyName(description),
        guests: r?.guests ?? input.guests,
        location: r?.location ?? input.location,
        style,
      };
      const extra = r?.articles ?? [
        { slug: "frisdrank", priority: "essentieel" as const },
        { slug: "hapjes", priority: "aanbevolen" as const },
        { slug: "servetten", priority: "essentieel" as const },
        { slug: "vuilniszakken", priority: "essentieel" as const },
      ];
      const proposal = generateProposal(next, base, articles, extra);
      // Niet-geselecteerde categorieën staan klaar maar zijn uitgezet
      const generated = proposal.lines.map((l) => (selectedCats.includes(l.category) ? l : { ...l, status: "niet_nodig" as const }));
      const custom: PlanLine[] = (r?.customItems ?? []).map((c) => ({
        articleSlug: null, name: c.name, category: c.category, qty: c.qty, qtyManual: true, unit: c.unit,
        status: "regelen", done: false, priority: "aanbevolen", note: c.reason, source: "assistent",
      }));
      autoName.current = next.name;
      legacyName.current = false;
      try {
        localStorage.setItem("fp:eigen-feest:autonaam", next.name);
      } catch {
        // geen opslag
      }
      setPartyCtx(base);
      setResult(r);
      setActivities(r?.activities ?? []);
      plan.replace({ v: 2, input: next, lines: withKeys([...generated, ...custom]), customCategories, updatedAt: new Date().toISOString() });
    } catch (e) {
      setError(errorText(e, "Er ging iets mis."));
    } finally {
      setLoading(false);
    }
  };

  const suggestions = useMemo(() => (hasList ? missingSuggestions(input, lines, partyCtx, articles).slice(0, 3) : []), [hasList, input, lines, partyCtx, articles]);

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <header className="max-w-2xl">
        <p className="eyebrow">Eigen feest maken</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Stel je eigen feest samen</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">Beschrijf wat je wilt vieren. De feestassistent maakt er een complete checklist en takenlijst bij.</p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <section className="card space-y-6 p-5 sm:p-8">
            <Field label="Beschrijf je feestidee" htmlFor="omschrijving" hint="Noem gerust het aantal gasten, de plek, een thema of bijzondere wensen.">
              <textarea
                id="omschrijving"
                rows={4}
                className="input text-base"
                placeholder="Bijvoorbeeld: een verjaardag voor 30 vrienden in de tuin, met een barbecue en muziek."
                value={input.description}
                onChange={(e) => set({ description: e.target.value })}
                maxLength={2000}
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              <span className="w-full text-xs font-medium text-ink-muted">Of kies een voorbeeld:</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  title={ex.text}
                  onClick={() => {
                    const name = partyName(ex.text);
                    autoName.current = name;
                    legacyName.current = false;
                    set({ description: ex.text, name, style: styleFromText(ex.text)?.id ?? input.style });
                  }}
                  className="rounded-full border border-sand-200 bg-sand-50 px-3 py-1.5 text-sm text-ink-soft transition hover:border-accent hover:text-ink"
                >
                  {ex.label}
                </button>
              ))}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Naam van het feest" htmlFor="eig-naam" hint="Leeg laten? Dan bedenkt de assistent er één.">
                <div className="flex gap-2">
                  <input id="eig-naam" className="input" value={input.name} onChange={(e) => set({ name: e.target.value })} maxLength={120} />
                  <button
                    type="button"
                    className="btn btn-secondary shrink-0 px-3"
                    title="Bedenk een leuke naam"
                    aria-label="Bedenk een leuke naam"
                    onClick={() => {
                      const n = partyName(`${input.description} ${input.style}`, nameIdx);
                      setNameIdx((i) => i + 1);
                      autoName.current = n;
                      set({ name: n });
                    }}
                  >
                    🎲
                  </button>
                </div>
              </Field>
              <Field label="Datum" htmlFor="eig-datum">
                <input id="eig-datum" type="date" className="input" value={input.date ?? ""} onChange={(e) => set({ date: e.target.value || null })} />
              </Field>
              <Field label="Aantal gasten" htmlFor="eig-gasten">
                <NumberStepper id="eig-gasten" label="Aantal gasten" value={input.guests} min={1} max={2000} onChange={(n) => set({ guests: n })} />
              </Field>
              {input.location !== "binnen" && (
                <Field label="Ruimte voor tenten (m², optioneel)" htmlFor="eig-ruimte">
                  <input id="eig-ruimte" type="number" min={1} className="input" value={input.areaM2 ?? ""} onChange={(e) => set({ areaM2: e.target.value ? Math.max(1, Number(e.target.value)) : null })} />
                </Field>
              )}
            </div>
            <div>
              <p className="label">Locatie</p>
              <ChoiceGroup
                compact
                name="Locatie"
                value={input.location}
                onChange={(v: LocationKind) => set({ location: v })}
                options={[
                  { value: "binnen", label: "Binnen", icon: <Home className="h-4 w-4" /> },
                  { value: "buiten", label: "Buiten", icon: <Trees className="h-4 w-4" /> },
                  { value: "beide", label: "Allebei", icon: <Building2 className="h-4 w-4" /> },
                ]}
              />
            </div>
            <AcquireChoice value={input.acquire} onChange={(v) => set({ acquire: v })} />
            <div>
              <p className="label">Feeststijl</p>
              <StylePicker value={input.style} onChange={(id) => set({ style: id })} />
            </div>
            {input.style && <StyleInspiration styleId={input.style} onClear={() => set({ style: "" })} />}
            <fieldset>
              <legend className="label">Welke categorieën wil je meenemen?</legend>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => {
                  const on = selectedCats.includes(c.slug);
                  return (
                    <button
                      key={c.slug}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSelectedCats((s) => (on ? s.filter((x) => x !== c.slug) : [...s, c.slug]))}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${on ? "border-accent bg-accent-soft text-accent-dark" : "border-sand-200 bg-white text-ink-muted line-through"}`}
                    >
                      <Icon name={c.icon} className="h-3.5 w-3.5" /> {c.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            {error && (
              <p role="alert" className="flex items-center gap-2 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
                <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => build(true)} disabled={loading} className="btn btn-primary px-6 py-3">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} {hasList ? "Opnieuw laten samenstellen" : "Maak mijn checklist"}
              </button>
              {!hasList && (
                <button type="button" onClick={() => build(false)} disabled={loading} className="btn btn-secondary px-6 py-3">
                  Zelf samenstellen
                </button>
              )}
              {hasList && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    if (window.confirm("Je lijst wissen en opnieuw beginnen?")) {
                      plan.reset();
                      setResult(null);
                      setActivities([]);
                    }
                  }}
                >
                  <RotateCcw className="h-4 w-4" /> Wissen
                </button>
              )}
            </div>
          </section>

          {result && (
            <section className="card space-y-3 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip border-accent/30 bg-accent-soft text-accent">
                  {result.mode === "ai" ? <Sparkles className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                  {result.mode === "ai" ? "AI-feestassistent" : "Ingebouwde feestassistent"}
                </span>
                {result.themes.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
              {result.notice && <p className="text-sm text-ink-muted">{result.notice}</p>}
              <p className="text-sm text-ink-soft">
                Begrepen: <strong>{input.guests} gasten</strong>, <strong>{{ binnen: "binnen", buiten: "buiten", beide: "binnen en buiten" }[input.location]}</strong>
                {partyCtx && (
                  <>
                    , gebaseerd op het <strong>{partyCtx.name.toLowerCase()}</strong>
                  </>
                )}
                . Klopt iets niet? Pas het hierboven aan en stel opnieuw samen.
              </p>
              {result.design && <PartyDesignCard design={result.design} />}
              {activities.length > 0 && (
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <PartyPopper className="h-4 w-4 text-accent" /> Activiteiten (komen in je takenlijst)
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {activities.map((a) => (
                      <li key={a} className="chip gap-1.5 py-1 text-sm">
                        {a}
                        <button type="button" aria-label={`${a} verwijderen`} onClick={() => setActivities(activities.filter((x) => x !== a))}>
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {hasList && (
            <section>
              <h2 className="mb-4 text-3xl font-semibold">Jouw checklist</h2>
              <ChecklistBoard
                items={lines}
                articles={articles}
                categories={categories}
                customCategories={customCategories}
                links={links}
                input={input}
                partyType={partyCtx}
                perms={{ edit: true, status: true }}
                suggestions={suggestions}
                onPatch={plan.patchLine}
                onRemove={plan.removeLine}
                onAddArticle={plan.addArticle}
                onAddCustom={plan.addCustom}
                onAddCategory={plan.addCategory}
              />
              <AffiliateNotice always className="mt-4" />
            </section>
          )}

          {hasList && (
            <section className="no-print card flex flex-col gap-4 bg-accent-soft/40 p-5 sm:p-6">
              <div>
                <p className="eyebrow">Volgende stap</p>
                <h2 className="mt-1 text-2xl font-semibold">Lijst klaar? Nodig je gasten uit</h2>
                <p className="mt-1 text-sm text-ink-soft">Maak nu je uitnodiging, of bewaar je planning om hem te delen.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`/uitnodiging?terug=%2Feigen-feest${input.date ? `&datum=${input.date}` : ""}`} className="btn btn-primary">
                  <Mail className="h-4 w-4" /> Maak je uitnodiging
                </a>
                <a href="#opslaan" className="btn btn-secondary">
                  <Save className="h-4 w-4" /> Bewaar mijn feest
                </a>
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:self-start">
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Jouw feest</p>
            <p className="mt-1 truncate font-display text-2xl font-semibold">{input.name || "Naamloos feest"}</p>
            {hasList ? (
              <div className="mt-4">
                <ProgressSummary items={lines} compact />
              </div>
            ) : (
              <p className="mt-2 text-sm text-ink-soft">Maak eerst je checklist; daarna kun je afvinken en bewaren.</p>
            )}
          </div>
          {hasList && (
            <div id="opslaan" className="card scroll-mt-24 p-5">
              <SavePlanPanel input={input} lines={lines} customCategories={customCategories} activities={activities} />
            </div>
          )}
          {hasList && <BudgetCounter compact storageKey="eigen-feest" suggestions={lines.map((l) => l.name)} />}
        </aside>
      </div>
    </div>
  );
}
