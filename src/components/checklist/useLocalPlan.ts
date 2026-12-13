"use client";

import { useCallback, useEffect, useState } from "react";
import type { Article, PartyType, PlanInput, PlanLine } from "@/lib/types";
import { applyAcquirePref, generateProposal, lineFromArticle, recalcLines } from "@/lib/planner/generate";
import { isSame } from "@/lib/planner/insights";
import { styleById } from "@/data/styles";
import type { BoardItem } from "./ChecklistBoard";

/**
 * Persoonlijke planning zonder account: alles wordt automatisch in de browser
 * (localStorage) bewaard. Met "Bewaar als planning" gaat hij naar de database.
 */
export interface LocalPlanState {
  v: 2;
  input: PlanInput;
  lines: BoardItem[];
  customCategories: string[];
  updatedAt: string;
}

export const keyFor = (l: PlanLine, i: number) => (l.articleSlug ? `a:${l.articleSlug}` : `c:${i}:${l.name}`);
export const withKeys = (lines: PlanLine[]): BoardItem[] => lines.map((l, i) => ({ ...l, key: keyFor(l, i) }));

function read(storageKey: string): LocalPlanState | null {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const s = JSON.parse(raw) as LocalPlanState;
    return s && s.v === 2 && Array.isArray(s.lines) ? s : null;
  } catch {
    return null;
  }
}

export function useLocalPlan(storageKey: string, initial: () => LocalPlanState, ctx: { partyType: PartyType | null; articles: Article[] }) {
  const [state, setState] = useState<LocalPlanState>(initial);
  const [restored, setRestored] = useState(false);
  // Pas opslaan nadat de bewaarde stand is teruggezet; anders overschrijft de beginstand je voortgang
  const [ready, setReady] = useState(false);

  // Na het laden: eerder bewaarde voortgang terugzetten (na hydratatie, om verschillen met de server te voorkomen)
  useEffect(() => {
    const saved = read(storageKey);
    if (saved) {
      setState(saved);
      setRestored(true);
    }
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // opslag vol of geblokkeerd: de pagina werkt gewoon door
    }
  }, [state, storageKey, ready]);

  const update = useCallback((fn: (s: LocalPlanState) => LocalPlanState) => setState((s) => ({ ...fn(s), updatedAt: new Date().toISOString() })), []);

  const setInput = useCallback(
    (patch: Partial<PlanInput>) =>
      update((s) => {
        const input = { ...s.input, ...patch };
        let lines = s.lines;
        if ("guests" in patch || "areaM2" in patch) lines = recalcLines(lines, input, ctx.partyType, ctx.articles);
        // Stijl wisselen past een bestaande lijst aan; nog geen lijst? Dan neemt het samenstellen de stijl mee.
        if ("style" in patch && patch.style !== s.input.style && lines.length) lines = applyStyle(lines, s.input.style, input.style, ctx.articles, input);
        // Huren/kopen/mix gewijzigd: artikelen die je nog niet hebt aangeraakt volgen de nieuwe keuze
        // Binnen/buiten of datum gewijzigd: buitenspullen (tent, verlichting, heaters...) erbij of eraf
        if ((("location" in patch && patch.location !== s.input.location) || ("date" in patch && patch.date !== s.input.date)) && lines.length) {
          lines = applyLocation(lines, s.input, input, ctx.partyType, ctx.articles);
        }
        if ("acquire" in patch && patch.acquire && patch.acquire !== s.input.acquire) lines = applyAcquirePref(lines, s.input.acquire, patch.acquire, ctx.articles);
        return { ...s, input, lines };
      }),
    [update, ctx.partyType, ctx.articles],
  );

  const patchLine = useCallback(
    (key: string, patch: Partial<PlanLine>) =>
      update((s) => {
        const lines = s.lines.map((l) => (l.key === key ? { ...l, ...patch } : l));
        // Vega aan/uit of aantal gewijzigd: vleespakketten opnieuw afstemmen
        return { ...s, lines: "status" in patch || "qty" in patch ? recalcLines(lines, s.input, ctx.partyType, ctx.articles) : lines };
      }),
    [update, ctx.partyType, ctx.articles],
  );

  const removeLine = useCallback((key: string) => update((s) => ({ ...s, lines: s.lines.filter((l) => l.key !== key) })), [update]);

  const addArticle = useCallback(
    (slug: string) =>
      update((s) => {
        const existing = s.lines.find((l) => l.articleSlug === slug);
        if (existing) return { ...s, lines: s.lines.map((l) => (l === existing ? { ...l, status: l.status === "niet_nodig" ? "regelen" : l.status } : l)) };
        const a = ctx.articles.find((x) => x.slug === slug);
        if (!a) return s;
        const line = lineFromArticle(a, s.input, "aanbevolen", { source: "handmatig" });
        return { ...s, lines: [...s.lines, { ...line, key: keyFor(line, s.lines.length) }] };
      }),
    [update, ctx.articles],
  );

  const addCustom = useCallback(
    (line: PlanLine): string | void => {
      const dup = state.lines.find((l) => isSame({ articleSlug: null, name: l.name }, { articleSlug: null, name: line.name }));
      if (dup) return `"${dup.name}" staat al op je lijst. Pas daar het aantal aan.`;
      update((s) => ({ ...s, lines: [...s.lines, { ...line, key: `c:${Date.now()}:${line.name}` }] }));
    },
    [state.lines, update],
  );

  /** Meerdere eigen regels tegelijk toevoegen (bijv. de spullen van een kinderfeest-thema); bestaande namen worden overgeslagen. */
  const addLines = useCallback(
    (add: PlanLine[]) =>
      update((s) => {
        const have = new Set(s.lines.map((l) => l.name.trim().toLowerCase()));
        const fresh = add.filter((l) => !have.has(l.name.trim().toLowerCase()));
        if (!fresh.length) return s;
        return { ...s, lines: [...s.lines, ...fresh.map((l, n) => ({ ...l, key: `c:${Date.now()}:${n}:${l.name}` }))] };
      }),
    [update],
  );

  const addCategory = useCallback((name: string) => update((s) => ({ ...s, customCategories: [...new Set([...s.customCategories, name])] })), [update]);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* negeren */
    }
    setState(initial());
    setRestored(false);
  }, [initial, storageKey]);

  const replace = useCallback((next: LocalPlanState) => setState(next), []);

  return { state, restored, setInput, patchLine, removeLine, addArticle, addCustom, addLines, addCategory, reset, replace };
}

/**
 * Feeststijl wisselen: decoratie van de nieuwe stijl toevoegen; decoratie van de vorige
 * stijl verdwijnt alleen als de gebruiker er nog niets mee heeft gedaan.
 */
export function applyStyle<T extends BoardItem>(lines: T[], oldStyle: string, newStyle: string, articles: Article[], input: Pick<PlanInput, "guests" | "partyType" | "acquire">): T[] {
  const prev = styleById(oldStyle);
  const next = styleById(newStyle);
  let out = lines.filter((l) => !(l.source === "stijl" && prev?.articles.includes(l.articleSlug ?? "") && !next?.articles.includes(l.articleSlug ?? "") && !l.done && !l.qtyManual && l.status === "regelen"));
  for (const slug of next?.articles ?? []) {
    if (out.some((l) => l.articleSlug === slug)) continue;
    const a = articles.find((x) => x.slug === slug);
    if (!a) continue;
    const line = lineFromArticle(a, input, "aanbevolen", { source: "stijl", note: `Past bij de stijl ${next!.name}` });
    out = [...out, { ...line, key: keyFor(line, out.length) } as T];
  }
  return out;
}

/**
 * Binnen/buiten (of de datum) gewijzigd: vergelijk het voorstel van vóór en na de wijziging.
 * Wat er nu bij hoort komt erbij; wat er niet meer bij hoort verdwijnt alleen als de
 * gebruiker er nog niets mee heeft gedaan (niet afgevinkt, aantal niet aangepast).
 */
export function applyLocation<T extends BoardItem>(lines: T[], before: PlanInput, after: PlanInput, partyType: PartyType | null, articles: Article[]): T[] {
  const was = generateProposal(before, partyType, articles).lines;
  const now = generateProposal(after, partyType, articles).lines;
  const wasSlugs = new Set(was.map((l) => l.articleSlug));
  const nowSlugs = new Set(now.map((l) => l.articleSlug));
  let out = lines.filter(
    (l) => !(l.articleSlug && l.source === "voorstel" && wasSlugs.has(l.articleSlug) && !nowSlugs.has(l.articleSlug) && !l.done && !l.qtyManual && (l.status === "regelen" || l.status === "niet_nodig")),
  );
  for (const line of now) {
    if (!line.articleSlug || wasSlugs.has(line.articleSlug) || out.some((l) => l.articleSlug === line.articleSlug)) continue;
    out = [...out, { ...line, key: keyFor(line, out.length) } as T];
  }
  return out;
}
