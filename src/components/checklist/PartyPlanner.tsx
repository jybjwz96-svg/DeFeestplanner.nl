"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { Building2, CalendarDays, Home, RotateCcw, Ruler, Save, Trees, Users } from "lucide-react";
import { Countdown } from "@/components/Countdown";
import type { Article, Category, PartyType, PlanInput, ProductLink } from "@/lib/types";
import { generateProposal } from "@/lib/planner/generate";
import { missingSuggestions } from "@/lib/planner/insights";
import { AcquireChoice, ChoiceGroup, NumberStepper } from "@/components/configurator/fields";
import { StyleInspiration, StylePicker } from "@/components/StylePicker";
import { AffiliateNotice } from "@/components/ProductLinks";
import { ChecklistBoard, ProgressSummary } from "./ChecklistBoard";
import { SavePlanPanel } from "./SavePlanPanel";
import { VenueQuick } from "@/components/ideas/VenueFinder";
import { type LocalPlanState, useLocalPlan, withKeys } from "./useLocalPlan";

/**
 * Interactieve checklist op een standaardfeestpagina. Alles wat je aanpast
 * (gasten, stijl, statussen, aantallen, eigen artikelen) wordt automatisch in
 * je browser bewaard; met één klik maak je er een gedeelde planning van.
 */
export function PartyPlanner({ party, articles, categories, links }: { party: PartyType; articles: Article[]; categories: Category[]; links: Record<string, ProductLink[]> }) {
  const initial = useCallback((): LocalPlanState => {
    const input: PlanInput = {
      partyType: party.slug,
      name: party.name,
      description: "",
      date: null,
      guests: party.defaultGuests,
      location: party.defaultLocation,
      areaM2: null,
      style: "",
      wishes: "",
    };
    return { v: 2, input, lines: withKeys(generateProposal(input, party, articles).lines), customCategories: [], updatedAt: new Date().toISOString() };
  }, [party, articles]);

  const plan = useLocalPlan(`fp:feest:${party.slug}`, initial, { partyType: party, articles });
  const { input, lines, customCategories } = plan.state;

  // Snelstart: ?gasten=40&datum=2027-06-12 vult aantal gasten en datum in (na het terugzetten van bewaarde keuzes).
  const quickApplied = useRef(false);
  const { setInput } = plan;
  useEffect(() => {
    if (quickApplied.current) return;
    quickApplied.current = true;
    const q = new URLSearchParams(window.location.search);
    const patch: Partial<PlanInput> = {};
    const g = Number(q.get("gasten"));
    if (Number.isInteger(g) && g >= 1 && g <= 2000) patch.guests = g;
    const d = q.get("datum");
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) patch.date = d;
    if (Object.keys(patch).length) setInput(patch);
  }, [setInput]);

  const suggestions = useMemo(() => {
    const generated = generateProposal(input, party, articles).suggestions.filter((s) => s.kind === "weer" || s.kind === "ruimte");
    return [...generated, ...missingSuggestions(input, lines, party, articles).slice(0, 3)];
  }, [input, lines, party, articles]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-6">
        {/* Instellingen */}
        <section className="card space-y-6 p-5 sm:p-6" aria-labelledby="instellingen">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="instellingen" className="text-2xl font-semibold">
              Stem af op jouw feest
            </h2>
            {plan.restored && (
              <span className="chip border-sage/30 bg-sage-soft text-sage">
                <Save className="h-3 w-3" /> Je eerdere keuzes zijn teruggezet
              </span>
            )}
          </div>
          <div className="grid gap-6 md:grid-cols-[auto_1fr]">
            <div>
              <p className="label flex items-center gap-1.5">
                <Users className="h-4 w-4 text-ink-muted" /> Aantal gasten
              </p>
              <NumberStepper id="pp-gasten" label="Aantal gasten" value={input.guests} min={1} max={2000} onChange={(n) => plan.setInput({ guests: n })} />
            </div>
            <div>
              <p className="label">Waar vindt het plaats?</p>
              <ChoiceGroup
                compact
                name="Locatie"
                value={input.location}
                onChange={(v) => plan.setInput({ location: v })}
                options={[
                  { value: "binnen", label: "Binnen", icon: <Home className="h-4 w-4" /> },
                  { value: "buiten", label: "Buiten", icon: <Trees className="h-4 w-4" /> },
                  { value: "beide", label: "Allebei", icon: <Building2 className="h-4 w-4" /> },
                ]}
              />
              <VenueQuick party={party.slug} guests={input.guests} />
            </div>
          </div>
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
            <p className="label">Kies een feeststijl</p>
            <StylePicker value={input.style} onChange={(id) => plan.setInput({ style: id })} suggested={party.styles} />
          </div>
          {input.style && <StyleInspiration styleId={input.style} onClear={() => plan.setInput({ style: "" })} />}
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
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card p-5">
          <label htmlFor="pp-datum" className="label flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-ink-muted" /> Wanneer is het feest?
          </label>
          <input id="pp-datum" type="date" className="input" value={input.date ?? ""} onChange={(e) => plan.setInput({ date: e.target.value || null })} />
          {input.date ? <Countdown date={input.date} className="mt-3" /> : <p className="mt-2 text-xs text-ink-muted">Vul de datum in en zie hoeveel dagen je nog hebt.</p>}
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Jouw voortgang</p>
          <div className="mt-3">
            <ProgressSummary items={lines} />
          </div>
          <p className="mt-4 text-xs text-ink-muted">Wordt automatisch bewaard in deze browser.</p>
        </div>
        <div className="card p-5">
          <SavePlanPanel input={input} lines={lines} customCategories={customCategories} />
        </div>
      </aside>
    </div>
  );
}
