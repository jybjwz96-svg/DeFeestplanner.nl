import type {
  Article,
  PartyItem,
  PartyType,
  PlanInput,
  PlanLine,
  Priority,
  Proposal,
  Suggestion,
} from "@/lib/types";
import { analyzeText } from "./analyze";
import { chooseAcquisition, computeQty, euro, isWinter, matchesCondition, round2 } from "./quantity";
import { generateTasks } from "./tasks";

const PRIORITY_ORDER: Record<Priority, number> = { essentieel: 0, aanbevolen: 1, optioneel: 2 };

export function lineTotal(l: Pick<PlanLine, "qty" | "unitPrice">): number {
  return round2(l.qty * l.unitPrice);
}

export function sumLines(lines: Pick<PlanLine, "qty" | "unitPrice">[]): number {
  return round2(lines.reduce((s, l) => s + lineTotal(l), 0));
}

export function totalsByCategory(lines: Pick<PlanLine, "qty" | "unitPrice" | "category">[]) {
  const map = new Map<string, number>();
  for (const l of lines) map.set(l.category, round2((map.get(l.category) ?? 0) + lineTotal(l)));
  return [...map.entries()].map(([category, total]) => ({ category, total })).sort((a, b) => b.total - a.total);
}

/** Maak een planregel voor een catalogusartikel. */
export function lineFromArticle(
  article: Article,
  input: Pick<PlanInput, "guests" | "sourcing">,
  priority: Priority,
  opts: { qtyOverride?: PartyItem["qty"]; note?: string; source?: PlanLine["source"]; guestsOverride?: number } = {},
): PlanLine {
  const { acquisition, unitPrice } = chooseAcquisition(article, input.sourcing);
  return {
    articleSlug: article.slug,
    name: article.name,
    category: article.category,
    qty: computeQty(opts.qtyOverride ?? article.qty, opts.guestsOverride ?? input.guests),
    unit: article.unit,
    acquisition,
    unitPrice,
    priority,
    note: opts.note ?? "",
    source: opts.source ?? "voorstel",
  };
}

interface Candidate {
  article: Article;
  priority: Priority;
  qty?: PartyItem["qty"];
  note?: string;
  source: PlanLine["source"];
  /** Aantal personen waarvoor dit artikel geldt (bv. alleen de kinderen). */
  guestsOverride?: number;
}

/** Bij een feest dat geen kinderfeest is schatten we het aandeel kinderen op een kwart. */
const KIDS_SHARE = 0.25;

/**
 * Stelt automatisch een feestvoorstel samen.
 *
 * - Neemt de artikelen van het feesttype (gefilterd op locatie, aantal gasten en seizoen).
 * - Voegt artikelen toe die passen bij de opgegeven sfeer en wensen.
 * - Berekent aantallen per gast en kiest kopen of huren.
 * - Bewaakt het budget: optionele artikelen vallen af als het budget op is,
 *   en bij overschrijding worden goedkopere alternatieven voorgesteld.
 */
export function generateProposal(
  input: PlanInput,
  partyType: PartyType | null,
  articles: Article[],
  extra: { slug: string; priority: Priority; reason?: string }[] = [],
): Proposal {
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const ctx = { guests: input.guests, location: input.location, date: input.date };
  const candidates = new Map<string, Candidate>();
  const suggestions: Suggestion[] = [];

  const add = (c: Candidate) => {
    const prev = candidates.get(c.article.slug);
    if (!prev || PRIORITY_ORDER[c.priority] < PRIORITY_ORDER[prev.priority]) {
      candidates.set(c.article.slug, prev ? { ...c, note: prev.note || c.note, source: prev.source } : c);
    }
  };

  for (const item of partyType?.items ?? []) {
    const art = bySlug.get(item.article);
    if (!art || !matchesCondition(item.when, ctx)) continue;
    add({ article: art, priority: item.priority, qty: item.qty, note: item.note, source: "voorstel" });
  }

  for (const e of extra) {
    const art = bySlug.get(e.slug);
    if (art) add({ article: art, priority: e.priority, note: e.reason, source: "assistent" });
  }

  // Sfeer en wensen vertalen naar extra artikelen
  const wishText = `${input.style} ${input.wishes}`.trim();
  const kidsParty = partyType?.slug === "kinderfeest";
  if (wishText) {
    const analysis = analyzeText(wishText);
    for (const art of analysis.articles) {
      if (art.reason === "Basis voor elk feest") continue;
      const a = bySlug.get(art.slug);
      if (!a || candidates.has(a.slug)) continue;
      const forKids = !kidsParty && a.tags.includes("kinderen") && a.qty.perGuest > 0;
      add({
        article: a,
        priority: art.priority === "essentieel" ? "aanbevolen" : art.priority,
        note: `Op basis van je wensen (${art.reason.replace("Past bij: ", "")})${forKids ? ", gerekend voor ca. een kwart van de gasten" : ""}`,
        source: "assistent",
        guestsOverride: forKids ? Math.max(1, Math.round(input.guests * KIDS_SHARE)) : undefined,
      });
    }
  }

  // Seizoen: buiten in de winter → warmte toevoegen
  if (isWinter(input.date) && input.location !== "binnen" && !candidates.has("terrasverwarmer") && bySlug.has("terrasverwarmer")) {
    add({ article: bySlug.get("terrasverwarmer")!, priority: "aanbevolen", note: "Je feest valt in de winter en is (deels) buiten", source: "voorstel" });
    suggestions.push({ kind: "weer", message: "Je feest is in de wintermaanden en (deels) buiten. We hebben terrasverwarmers toegevoegd; overweeg ook dekens en warme dranken." });
  }
  if (input.location !== "binnen" && !hasAny(candidates, ["partytent-3x6", "partytent-6x12", "schaduwdoek"])) {
    suggestions.push({ kind: "weer", message: "Je feest is (deels) buiten maar er staat nog geen partytent of overkapping in je planning. Denk aan een plan B voor regen." });
  }

  // Optionele artikelen die een alternatief zijn voor iets wat al in de lijst staat → als suggestie tonen
  const included = [...candidates.values()];
  const groupsTaken = new Set(included.filter((c) => c.priority !== "optioneel" && c.article.altGroup).map((c) => c.article.altGroup));
  const alternativesOnly = included.filter((c) => c.priority === "optioneel" && c.article.altGroup && groupsTaken.has(c.article.altGroup));
  const upgrades: Suggestion[] = [];
  for (const alt of alternativesOnly) {
    candidates.delete(alt.article.slug);
    const line = lineFromArticle(alt.article, input, "optioneel");
    upgrades.push({ kind: "tip", message: `Upgrade-idee: ${alt.article.name} (${euro(lineTotal(line))}).`, articleSlug: alt.article.slug, saving: -lineTotal(line) });
  }

  let lines = [...candidates.values()]
    .map((c) => lineFromArticle(c.article, input, c.priority, { qtyOverride: c.qty, note: c.note, source: c.source, guestsOverride: c.guestsOverride }))
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.category.localeCompare(b.category));

  // Budgetbewaking: essentiële artikelen blijven altijd staan; daarna vullen we
  // aan met aanbevolen en vervolgens optionele artikelen zolang het budget het toelaat.
  const skipped: PlanLine[] = [];
  if (input.budget > 0) {
    const essential = lines.filter((l) => l.priority === "essentieel");
    let running = sumLines(essential);
    const kept: PlanLine[] = [];
    for (const prio of ["aanbevolen", "optioneel"] as const) {
      for (const l of lines.filter((x) => x.priority === prio).sort((a, b) => lineTotal(a) - lineTotal(b))) {
        if (lineTotal(l) === 0 || running + lineTotal(l) <= input.budget) {
          kept.push(l);
          running += lineTotal(l);
        } else skipped.push(l);
      }
    }
    lines = [...essential, ...kept].sort(
      (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.category.localeCompare(b.category),
    );
    if (skipped.length) {
      const essTotal = sumLines(essential);
      suggestions.unshift({
        kind: "budget",
        message:
          essTotal > input.budget
            ? `Alleen de essentiële basis kost al ca. ${euro(Math.round(essTotal))}, meer dan je budget van ${euro(input.budget)}. ${skipped.length} extra artikelen zijn daarom weggelaten; bekijk de besparingstips hieronder.`
            : `Om binnen je budget te blijven zijn ${skipped.length} aanbevolen of optionele artikelen weggelaten: ${skipped.map((s) => s.name).join(", ")}. Je kunt ze altijd weer toevoegen.`,
      });
    }
  }

  // Na de budgetcheck: vlees en vega vullen elkaar aan (alleen als beide zijn opgenomen)
  lines = applyComplements(lines, input.guests);

  const total = sumLines(lines);
  // Upgrade-ideeën alleen tonen als ze nog binnen het budget passen
  suggestions.push(...upgrades.filter((u) => input.budget <= 0 || total - (u.saving ?? 0) <= input.budget).map((u) => ({ ...u, saving: undefined })));
  suggestions.push(...budgetAdvice(lines, input, articles, total));

  return {
    lines,
    skipped,
    suggestions,
    tasks: generateTasks(input, partyType, lines),
    total,
    byCategory: totalsByCategory(lines),
  };
}

/**
 * Artikelen die elkaar aanvullen in plaats van optellen: als er vegetarische
 * BBQ-pakketten zijn, heb je evenveel minder vleespakketten nodig.
 */
const COMPLEMENTS: [string, string][] = [["bbq-vlees", "bbq-vega"]];

export function applyComplements(lines: PlanLine[], guests: number): PlanLine[] {
  let out = lines;
  for (const [main, alt] of COMPLEMENTS) {
    const a = out.find((l) => l.articleSlug === alt);
    if (!a || !out.some((l) => l.articleSlug === main)) continue;
    out = out.map((l) =>
      l.articleSlug === main ? { ...l, qty: Math.max(1, Math.min(l.qty, guests) - a.qty), note: l.note || `Aangevuld met ${a.qty} vegetarische pakketten` } : l,
    );
  }
  return out;
}

function hasAny(c: Map<string, Candidate>, slugs: string[]) {
  return slugs.some((s) => c.has(s));
}

/** Goedkopere alternatieven en kopen/huren-advies als het budget overschreden wordt. */
export function budgetAdvice(
  lines: PlanLine[],
  input: Pick<PlanInput, "guests" | "sourcing" | "budget">,
  articles: Article[],
  total: number,
): Suggestion[] {
  const out: Suggestion[] = [];
  if (input.budget <= 0) return out;
  const over = round2(total - input.budget);
  if (over <= 0) {
    const left = round2(input.budget - total);
    if (left > input.budget * 0.25) {
      out.push({ kind: "tip", message: `Je houdt naar schatting ${euro(left)} over. Ruimte voor een extraatje, of houd het als buffer voor onvoorziene kosten (reken op 10%).` });
    }
    return out;
  }

  out.push({ kind: "budget", message: `Je voorstel komt ${euro(over)} boven je budget van ${euro(input.budget)}. Hieronder staan besparingen.` });

  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const present = new Set(lines.map((l) => l.articleSlug));
  const options: Suggestion[] = [];

  for (const line of lines) {
    const art = line.articleSlug ? bySlug.get(line.articleSlug) : undefined;
    if (!art) continue;
    const current = lineTotal(line);

    // Goedkoper alternatief in dezelfde groep
    if (art.altGroup) {
      let best: { a: Article; total: number } | null = null;
      for (const alt of articles) {
        if (alt.slug === art.slug || alt.altGroup !== art.altGroup || present.has(alt.slug)) continue;
        const altLine = lineFromArticle(alt, input, line.priority);
        const t = lineTotal(altLine);
        if (t < current && (!best || t < best.total)) best = { a: alt, total: t };
      }
      if (best) {
        options.push({
          kind: "alternatief",
          message: `Vervang ${art.name} door ${best.a.name}: bespaart ca. ${euro(round2(current - best.total))}.`,
          articleSlug: art.slug,
          replacementSlug: best.a.slug,
          saving: round2(current - best.total),
        });
      }
    }

    // Huren in plaats van kopen (of andersom)
    if (art.buyPrice !== null && art.rentPrice !== null && art.buyPrice > 0 && art.rentPrice > 0) {
      const other = line.acquisition === "kopen" ? art.rentPrice : line.acquisition === "huren" ? art.buyPrice : null;
      if (other !== null && other * line.qty < current) {
        options.push({
          kind: "alternatief",
          message: `${line.acquisition === "kopen" ? "Huur" : "Koop"} ${art.name.toLowerCase()} in plaats van ${line.acquisition === "kopen" ? "kopen" : "huren"}: bespaart ca. ${euro(round2(current - other * line.qty))}.`,
          articleSlug: art.slug,
          saving: round2(current - other * line.qty),
        });
      }
    }
  }

  // Duurste aanbevolen posten om te heroverwegen
  const pricey = lines
    .filter((l) => l.priority === "aanbevolen" && lineTotal(l) > 0)
    .sort((a, b) => lineTotal(b) - lineTotal(a))
    .slice(0, 2);
  for (const l of pricey) {
    options.push({ kind: "budget", message: `Heroverweeg ${l.name} (${euro(lineTotal(l))}); dit is aanbevolen maar niet onmisbaar.`, articleSlug: l.articleSlug ?? undefined, saving: lineTotal(l) });
  }

  options.sort((a, b) => (b.saving ?? 0) - (a.saving ?? 0));
  out.push(...options.slice(0, 6));
  return out;
}
