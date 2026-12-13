"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Building2, CalendarDays, Check, ChevronDown, Home, Loader2, Mail, RotateCcw, Ruler, Save, Trees, Users } from "lucide-react";
import { Countdown } from "@/components/Countdown";
import { ACQUIRE_PREFS, type Article, type Category, type PartyType, type PlanInput, type ProductLink } from "@/lib/types";
import { generateProposal } from "@/lib/planner/generate";
import { isSummer, isWinter } from "@/lib/planner/quantity";
import { missingSuggestions, planStats } from "@/lib/planner/insights";
import { AcquireChoice, ChoiceGroup, NumberStepper } from "@/components/configurator/fields";
import { StyleInspiration, StylePicker } from "@/components/StylePicker";
import { AffiliateNotice } from "@/components/ProductLinks";
import { ChecklistBoard, ProgressSummary } from "./ChecklistBoard";
import { ShareShopping } from "./ShareShopping";
import { SavePlanPanel, useSavePlan } from "./SavePlanPanel";
import { STYLES, styleById } from "@/data/styles";
import { VenueQuick } from "@/components/ideas/VenueFinder";
import { holidayDate, longDate } from "@/lib/holidayDate";
import { type LocalPlanState, useLocalPlan, withKeys } from "./useLocalPlan";
import type { ThemePack } from "@/lib/themePacks";

/**
 * Interactieve checklist op een standaardfeestpagina. Alles wat je aanpast
 * (gasten, stijl, statussen, aantallen, eigen artikelen) wordt automatisch in
 * je browser bewaard; met één klik maak je er een gedeelde planning van.
 */
export function PartyPlanner({ party, articles, categories, links, themePacks }: { party: PartyType; articles: Article[]; categories: Category[]; links: Record<string, ProductLink[]>; themePacks?: Record<string, ThemePack> }) {
  const initial = useCallback((): LocalPlanState => {
    const input: PlanInput = {
      partyType: party.slug,
      name: party.name,
      description: "",
      // Kerst, Pasen, Oud en Nieuw e.d.: de datum staat alvast klaar.
      date: holidayDate(party.slug)?.date ?? null,
      guests: party.defaultGuests,
      location: party.defaultLocation,
      areaM2: null,
      // Elk feest begint met het thema dat er het best bij past (eerste in de lijst), bv. Winter wonderland bij Kerst.
      style: party.styles[0] ?? "",
      wishes: "",
    };
    return { v: 2, input, lines: withKeys(generateProposal(input, party, articles).lines), customCategories: [], updatedAt: new Date().toISOString() };
  }, [party, articles]);

  const plan = useLocalPlan(`fp:feest:${party.slug}`, initial, { partyType: party, articles });
  const { input, lines, customCategories } = plan.state;

  // Snelstart: ?gasten=40&datum=2027-06-12 vult aantal gasten en datum in (na het terugzetten van bewaarde keuzes).
  const quickApplied = useRef(false);
  const { setInput, addLines } = plan;
  // Vanaf een kinderfeest-thema (?thema=dino-feestje): de themaspullen komen er meteen bij.
  const [themeAdded, setThemeAdded] = useState<string | null>(null);
  // Gasten, datum, binnen/buiten en thema staan altijd in beeld; kopen/huren, ruimte en alle thema's met foto's zitten achter "Meer keuzes".
  const [tuneOpen, setTuneOpen] = useState(false);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  useEffect(() => {
    if (quickApplied.current) return;
    quickApplied.current = true;
    const q = new URLSearchParams(window.location.search);
    const patch: Partial<PlanInput> = {};
    const g = Number(q.get("gasten"));
    if (Number.isInteger(g) && g >= 1 && g <= 2000) patch.guests = g;
    const d = q.get("datum");
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) patch.date = d;
    // Vanuit de verjaardagskalender (account): "Sem wordt 6" als naam van het feest.
    const nm = q.get("naam")?.trim();
    if (nm) patch.name = nm.slice(0, 80);
    // Vanuit de keuzehulp ("Verras me"): de gekozen feeststijl staat al vast.
    const st = q.get("stijl");
    if (st && STYLES.some((x) => x.id === st)) patch.style = st;
    const th = q.get("thema");
    const pack = th ? themePacks?.[th] : undefined;
    if (pack) {
      addLines(
        pack.items.map((it) => ({
          articleSlug: null, name: it.name, category: it.category, qty: 1, qtyManual: true, unit: "set" as const,
          status: "regelen" as const, done: false, priority: "aanbevolen" as const, note: `Thema: ${pack.label}`, source: "stijl" as const,
        })),
      );
      setThemeAdded(pack.label);
    }
    if (Object.keys(patch).length) {
      setInput(patch);
      setTuneOpen(false);
    }
  }, [setInput, addLines, themePacks]);

  const stats = planStats(lines);
  const quickSave = useSavePlan({ input, lines, customCategories });
  // Snelle themaknoppen: eerst wat bij dit feest past (en de gekozen stijl), aangevuld tot 6.
  const quickStyles = useMemo(() => {
    const base = [...new Set([...party.styles, ...STYLES.map((x) => x.id)])].slice(0, 6);
    // Gekozen via "Alle thema's"? Dan staat die vooraan, zodat je ziet wat er gekozen is.
    const ids = input.style && !base.includes(input.style) ? [input.style, ...base.slice(0, 5)] : base;
    return ids.map((id) => styleById(id)).filter((x): x is NonNullable<typeof x> => !!x);
  }, [party.styles, input.style]);
  const acquireLabel = ACQUIRE_PREFS.find((p) => p.id === (input.acquire ?? "mix"))?.label ?? "Een mix";
  const styleName = styleById(input.style)?.name;
  const holiday = holidayDate(party.slug);
  const inviteHref = `/uitnodiging?feest=${party.slug}${input.date ? `&datum=${input.date}` : ""}&terug=${encodeURIComponent(`/feesten/${party.slug}`)}`;

  const suggestions = useMemo(() => {
    const generated = generateProposal(input, party, articles).suggestions.filter((s) => s.kind === "weer" || s.kind === "ruimte");
    return [...generated, ...missingSuggestions(input, lines, party, articles).slice(0, 3)];
  }, [input, lines, party, articles]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-6">
        {themeAdded && (
          <p className="rounded-2xl border border-accent/20 bg-accent-soft/60 px-4 py-3 text-sm font-medium text-ink" role="status">
            🎉 De spullen voor je {themeAdded.toLowerCase()} staan in je checklist, met de opmerking &quot;Thema: {themeAdded}&quot;.
          </p>
        )}
        {/* Instellingen */}
        <section className="card space-y-4 p-4 sm:p-6" aria-labelledby="instellingen">
          <h2 id="instellingen" className="sr-only">
            Stem af op jouw feest
          </h2>
          <div className="grid grid-cols-[auto_1fr] items-end gap-3 sm:gap-6">
            <div>
              <p className="label flex items-center gap-1.5">
                <Users className="h-4 w-4 text-ink-muted" /> Gasten
              </p>
              <NumberStepper id="pp-gasten" label="Aantal gasten" value={input.guests} min={1} max={2000} onChange={(n) => plan.setInput({ guests: n })} />
            </div>
            <div className="min-w-0">
              <label htmlFor="pp-datum" className="label flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-ink-muted" /> Wanneer?
              </label>
              <input id="pp-datum" type="date" className="input" value={input.date ?? ""} onChange={(e) => plan.setInput({ date: e.target.value || null })} />
            </div>
          </div>
          {holiday && !input.date && (
            <button type="button" className="text-sm font-semibold text-accent hover:underline" onClick={() => plan.setInput({ date: holiday.date })}>
              📅 {holiday.label}: {longDate(holiday.date)}
            </button>
          )}
          {input.date && <Countdown date={input.date} compact />}
          {/* Plek en thema staan direct in beeld: één tik, geen openklikken */}
          <div>
            <p className="label">Waar is je feest?</p>
            <ChoiceGroup
              compact
              name="Locatie"
              value={input.location}
              onChange={(v) => {
                plan.setInput({ location: v });
                setLocationNote(
                  v === "binnen"
                    ? "Binnen gekozen: buitenspullen die je nog niet had aangeraakt zijn van je lijst gehaald."
                    : `${v === "buiten" ? "Buiten" : "Binnen én buiten"} gekozen: partytent, buitenverlichting en stroom${isWinter(input.date) ? ", heaters en dekens" : isSummer(input.date) ? " en schaduw" : ""} staan nu op je checklist.`,
                );
              }}
              options={[
                { value: "binnen", label: "Binnen", icon: <Home className="h-4 w-4" /> },
                { value: "buiten", label: "Buiten", icon: <Trees className="h-4 w-4" /> },
                { value: "beide", label: "Allebei", icon: <Building2 className="h-4 w-4" /> },
              ]}
            />
            {locationNote && (
              <p className="mt-2 text-xs text-ink-soft" role="status">
                {locationNote}
              </p>
            )}
          </div>
          <div>
            <p className="label">Kies een thema</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible" role="radiogroup" aria-label="Thema">
              {quickStyles.map((st) => {
                const active = input.style === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => plan.setInput({ style: active ? "" : st.id })}
                    className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                      active ? "border-accent bg-accent-soft/60 text-ink ring-2 ring-accent/15" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"
                    }`}
                  >
                    <span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: st.palette[2] }} aria-hidden />
                    {st.name}
                    {active && <Check className="h-3.5 w-3.5 text-accent" />}
                  </button>
                );
              })}
              <button
                type="button"
                className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-accent hover:underline"
                onClick={() => setTuneOpen(true)}
                aria-controls="afstemmen"
              >
                Alle thema&apos;s <ChevronDown className="h-4 w-4" />
              </button>
            </div>
            {styleName && (
              <p className="mt-1 text-xs text-ink-soft">
                Versiering in de stijl {styleName} staat op je checklist.{" "}
                <a href={`/inspiratie/${input.style}`} className="font-semibold text-accent hover:underline">
                  Bekijk inspiratie
                </a>
              </p>
            )}
          </div>
          <button type="button" className="flex w-full items-center justify-between gap-3 rounded-xl bg-sand-100/70 px-3 py-2 text-left text-sm" aria-expanded={tuneOpen} aria-controls="afstemmen" onClick={() => setTuneOpen((o) => !o)}>
            <span className="min-w-0 truncate text-ink-soft">Kopen of huren: {acquireLabel}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-accent">
              {tuneOpen ? "Sluiten" : "Meer keuzes"} <ChevronDown className={`h-4 w-4 transition ${tuneOpen ? "rotate-180" : ""}`} />
            </span>
          </button>
          {tuneOpen && (
          <div id="afstemmen" className="space-y-6">
          {plan.restored && (
            <span className="chip border-sage/30 bg-sage-soft text-sage">
              <Save className="h-3 w-3" /> Je eerdere keuzes zijn teruggezet
            </span>
          )}
          <VenueQuick party={party.slug} guests={input.guests} />
          <AcquireChoice value={input.acquire} onChange={(v) => plan.setInput({ acquire: v })} />
          {input.location !== "binnen" && (
            <div className="max-w-sm">
              <label htmlFor="pp-ruimte" className="label flex items-center gap-1.5">
                <Ruler className="h-4 w-4 text-ink-muted" /> Beschikbare ruimte voor tenten (m², optioneel)
              </label>
              <input
                id="pp-ruimte"
                type="number"
                min={1}
                inputMode="numeric"
                className="input"
                placeholder="Bijvoorbeeld 60"
                value={input.areaM2 ?? ""}
                onChange={(e) => plan.setInput({ areaM2: e.target.value ? Math.max(1, Number(e.target.value)) : null })}
              />
              <p className="mt-1 text-xs text-ink-muted">We rekenen uit hoeveel en welke tenten passen.</p>
            </div>
          )}
          <div>
            <p className="label">Alle thema&apos;s met foto&apos;s</p>
            <StylePicker value={input.style} onChange={(id) => plan.setInput({ style: id })} suggested={party.styles} />
          </div>
          {input.style && <StyleInspiration styleId={input.style} onClear={() => plan.setInput({ style: "" })} />}
          </div>
          )}
        </section>

        <section aria-labelledby="benodigdheden">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Benodigdheden</p>
              <h2 id="benodigdheden" className="mt-1 text-3xl font-semibold">
                Jouw checklist
              </h2>
              <p className="mt-1 text-sm text-ink-soft">Vink af wat geregeld is, kies per artikel kopen, huren of &lsquo;heb ik al&rsquo;, en zet uit wat je niet nodig hebt.</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                if (window.confirm("Alle aanpassingen op deze lijst wissen en opnieuw beginnen?")) plan.reset();
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Opnieuw beginnen
            </button>
          </div>
          <ChecklistBoard
            items={lines}
            articles={articles}
            categories={categories}
            customCategories={customCategories}
            links={links}
            input={input}
            partyType={party}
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

        {/* Direct na het afvinken: de volgende stap, zodat niemand verder hoeft te zoeken */}
        <section className="no-print card flex flex-col gap-4 bg-accent-soft/40 p-5 sm:p-6">
          <div>
            <p className="eyebrow">Volgende stap</p>
            <h2 className="mt-1 text-2xl font-semibold">Lijst klaar? Nodig je gasten uit</h2>
            <p className="mt-1 text-sm text-ink-soft">
              {stats.settled} van {stats.needed} geregeld. Maak nu je uitnodiging, of tik onderin op "Bewaar mijn feest" om je planning te bewaren en te delen.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={inviteHref} className="btn btn-primary">
              <Mail className="h-4 w-4" /> Maak je uitnodiging
            </a>
          </div>
          <div>
            <p className="text-sm font-semibold">🛒 Boodschappenlijst</p>
            <p className="text-xs text-ink-soft">Alles wat nog gekocht, gehuurd of geregeld moet worden, ingedeeld in supermarkt, winkel en huren.</p>
            <ShareShopping items={lines} title={input.name || party.name} className="mt-2" />
          </div>
        </section>
      </div>

      <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block lg:self-start">
        {/* Op de telefoon staat de voortgang al in de zwevende balk */}
        <div className="card hidden p-5 lg:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Jouw voortgang</p>
          <div className="mt-3">
            <ProgressSummary items={lines} />
          </div>
          <p className="mt-4 text-xs text-ink-muted">Wordt automatisch bewaard in deze browser.</p>
        </div>
        <div id="opslaan" className="card hidden scroll-mt-24 p-5 lg:block">
          <SavePlanPanel input={input} lines={lines} customCategories={customCategories} />
        </div>
      </aside>

      {/* Mobiel: één vaste knop om je feest te bewaren, net boven de menubalk onderin. */}
      <div className="no-print fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 rounded-2xl border border-sand-200 bg-white/95 px-4 py-2.5 shadow-[var(--shadow-lift)] backdrop-blur lg:hidden">
        {quickSave.error && (
          <p role="alert" className="mb-2 text-xs text-danger">
            {quickSave.error}
          </p>
        )}
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <span className="min-w-0 flex-1 text-sm">
            <strong className="tabular-nums">
              {stats.settled}/{stats.needed}
            </strong>{" "}
            geregeld
            <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-sand-100" aria-hidden>
              <span className="block h-full rounded-full bg-gradient-to-r from-sage to-[#93a67f] transition-all duration-500" style={{ width: `${stats.needed ? Math.round((stats.settled / stats.needed) * 100) : 0}%` }} />
            </span>
          </span>
          <button type="button" className="btn btn-primary" disabled={quickSave.saving} onClick={() => quickSave.save()}>
            {quickSave.saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Bewaar mijn feest
          </button>
        </div>
      </div>
      <div className="h-28 lg:hidden" aria-hidden />
    </div>
  );
}
