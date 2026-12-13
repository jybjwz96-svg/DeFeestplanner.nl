import type { AcquirePref, Article, ItemStatus, PartyItem, PartyType, PlanInput, PlanLine, Priority, Proposal, QtyRule, Suggestion } from "@/lib/types";
import { styleById, styleFromText } from "@/data/styles";
import { analyzeText } from "./analyze";
import { computeQty, explainQty, isSummer, isWinter, matchesCondition, maxFitting } from "./quantity";
import { generateTasks } from "./tasks";

const PRIORITY_ORDER: Record<Priority, number> = { essentieel: 0, aanbevolen: 1, optioneel: 2 };

/** Bij een feest dat geen kinderfeest is schatten we het aandeel kinderen op een kwart. */
export const KIDS_SHARE = 0.25;

/** Voor hoeveel personen geldt een artikel? Kinderartikelen buiten een kinderfeest: een kwart van de gasten. */
export function effectiveGuests(article: Pick<Article, "tags" | "qty">, input: Pick<PlanInput, "guests" | "partyType">): { count: number; label: string } {
  const kids = input.partyType !== "kinderfeest" && article.tags.includes("kinderen") && article.qty.perGuest > 0;
  return kids ? { count: Math.max(1, Math.round(input.guests * KIDS_SHARE)), label: "kinderen (ca. ¼ van de gasten)" } : { count: input.guests, label: "gasten" };
}

/** De rekenregel voor een artikel binnen een feesttype (feesttype kan de regel overschrijven). */
export function ruleFor(article: Article, partyType: PartyType | null): QtyRule {
  return partyType?.items.find((i) => i.article === article.slug)?.qty ?? article.qty;
}

/** Uitleg van het berekende aantal voor een artikel in deze planning. */
export function explainFor(article: Article, input: Pick<PlanInput, "guests" | "partyType">, partyType: PartyType | null): string {
  const eg = effectiveGuests(article, input);
  return explainQty(ruleFor(article, partyType), eg.count, eg.label.startsWith("kinderen") ? "kinderen" : "gasten");
}

/**
 * Standaardstatus van een artikel, afhankelijk van de keuze huren/kopen/mix.
 * - mix (standaard): alleen-te-huur op "huren", de rest "nog regelen".
 * - huren: alles wat te huur is op "huren"; wat alleen te koop is op "kopen".
 * - kopen: alles wat te koop is op "kopen"; wat alleen te huur is op "huren".
 */
export function defaultStatus(a: Pick<Article, "canBuy" | "canRent">, pref: AcquirePref = "mix"): ItemStatus {
  if (pref === "huren") return a.canRent ? "huren" : a.canBuy ? "kopen" : "regelen";
  if (pref === "kopen") return a.canBuy ? "kopen" : a.canRent ? "huren" : "regelen";
  return a.canRent && !a.canBuy ? "huren" : "regelen";
}

/**
 * Keuze huren/kopen/mix gewijzigd: artikelen waar de gebruiker nog niets mee heeft
 * gedaan (status is nog de oude standaard en niet afgevinkt) krijgen de nieuwe standaard.
 */
export function applyAcquirePref<T extends PlanLine>(lines: T[], oldPref: AcquirePref | undefined, newPref: AcquirePref, articles: Article[]): T[] {
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  return lines.map((l) => {
    const a = l.articleSlug ? bySlug.get(l.articleSlug) : undefined;
    if (!a || l.done || l.status !== defaultStatus(a, oldPref)) return l;
    return { ...l, status: defaultStatus(a, newPref) };
  });
}

export function lineFromArticle(
  article: Article,
  input: Pick<PlanInput, "guests" | "partyType" | "acquire">,
  priority: Priority,
  opts: { qtyOverride?: PartyItem["qty"]; note?: string; source?: PlanLine["source"]; status?: ItemStatus } = {},
): PlanLine {
  return {
    articleSlug: article.slug,
    name: article.name,
    category: article.category,
    qty: computeQty(opts.qtyOverride ?? article.qty, effectiveGuests(article, input).count),
    qtyManual: false,
    unit: article.unit,
    status: opts.status ?? defaultStatus(article, input.acquire),
    done: false,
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
}

/** Slugs die bij een feest buiten horen (handig om te herkennen wat de buitenkeuze heeft toegevoegd). */
export const OUTDOOR_SLUGS = ["partytent-3x6", "partytent-6x12", "tentzijwanden", "schaduwdoek", "lichtsnoer", "solar-lantaarns", "verlengsnoer", "terrasverwarmer", "dekens", "vuurkorf", "citronella", "regencapes", "biertafelset", "vuilniszakken", "dixi"];

/**
 * Wat heb je extra nodig als het feest (deels) buiten is? Een overkapping tegen regen,
 * buitenverlichting, stroom en, afhankelijk van het seizoen, warmte of schaduw.
 */
export function outdoorPack(input: Pick<PlanInput, "location" | "guests" | "date">): { slug: string; priority: Priority; note: string }[] {
  if (input.location === "binnen") return [];
  const out: { slug: string; priority: Priority; note: string }[] = [];
  const reason = input.location === "buiten" ? "Je feest is buiten" : "Je feest is deels buiten";
  const winter = isWinter(input.date);
  const summer = isSummer(input.date);
  out.push({ slug: input.guests >= 50 ? "partytent-6x12" : "partytent-3x6", priority: "aanbevolen", note: `${reason}: plan B voor regen` });
  if (winter) out.push({ slug: "tentzijwanden", priority: "aanbevolen", note: "Tegen wind en kou" });
  if (summer) out.push({ slug: "schaduwdoek", priority: "aanbevolen", note: "Schaduw op zonnige dagen" });
  out.push({ slug: "lichtsnoer", priority: "aanbevolen", note: `${reason}: sfeer en licht als het donker wordt` });
  out.push({ slug: "verlengsnoer", priority: "aanbevolen", note: "Stroom voor licht en muziek buiten" });
  out.push({ slug: "solar-lantaarns", priority: "optioneel", note: "Paden en trapjes verlicht" });
  if (winter) {
    out.push({ slug: "terrasverwarmer", priority: "aanbevolen", note: "Je feest valt in de winter en is (deels) buiten" });
    out.push({ slug: "dekens", priority: "aanbevolen", note: "Lekker warm op de stoelen" });
    out.push({ slug: "vuurkorf", priority: "optioneel", note: "Gezellig vuur; let op de regels in je gemeente" });
  } else if (!summer) {
    out.push({ slug: "dekens", priority: "optioneel", note: "Voor als het 's avonds afkoelt" });
  }
  if (summer) out.push({ slug: "citronella", priority: "optioneel", note: "Tegen muggen op zomeravonden" });
  out.push({ slug: "regencapes", priority: "optioneel", note: "Voor als het toch gaat regenen" });
  out.push({ slug: "biertafelset", priority: "optioneel", note: "Tafels en banken voor buiten" });
  out.push({ slug: "vuilniszakken", priority: "aanbevolen", note: "Buiten opruimen gaat sneller met genoeg zakken" });
  if (input.location === "buiten" && input.guests >= 50) out.push({ slug: "dixi", priority: "aanbevolen", note: "Vanaf ca. 50 gasten buiten" });
  return out;
}

/**
 * Stelt automatisch een checklist samen voor een feest.
 *
 * - Artikelen van het feesttype (gefilterd op locatie, aantal gasten en seizoen).
 * - Decoratie die bij de gekozen feeststijl hoort.
 * - Extra artikelen op basis van de wensen.
 * - Aantallen per gast of per groep, en tenten passend op de beschikbare ruimte.
 * Optionele artikelen staan klaar maar zijn uitgeschakeld ("niet nodig"): de gebruiker bepaalt.
 */
export function generateProposal(input: PlanInput, partyType: PartyType | null, articles: Article[], extra: { slug: string; priority: Priority; reason?: string }[] = []): Proposal {
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const ctx = { guests: input.guests, location: input.location, date: input.date };
  const candidates = new Map<string, Candidate>();
  const suggestions: Suggestion[] = [];

  const add = (c: Candidate) => {
    const prev = candidates.get(c.article.slug);
    if (!prev || PRIORITY_ORDER[c.priority] < PRIORITY_ORDER[prev.priority]) {
      candidates.set(c.article.slug, prev ? { ...c, note: prev.note || c.note, source: prev.source, qty: prev.qty ?? c.qty } : c);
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

  // Feeststijl: bijpassende decoratie
  const style = styleById(input.style) ?? (input.style ? styleFromText(input.style) : null);
  for (const slug of style?.articles ?? []) {
    const art = bySlug.get(slug);
    if (art && !candidates.has(slug)) add({ article: art, priority: "aanbevolen", note: `Past bij de stijl ${style!.name}`, source: "stijl" });
  }

  // Wensen vertalen naar extra artikelen
  if (input.wishes.trim()) {
    for (const art of analyzeText(input.wishes).articles) {
      if (art.reason === "Basis voor elk feest") continue;
      const a = bySlug.get(art.slug);
      if (!a || candidates.has(a.slug)) continue;
      add({ article: a, priority: art.priority === "essentieel" ? "aanbevolen" : art.priority, note: `Op basis van je wensen (${art.reason.replace("Past bij: ", "")})`, source: "assistent" });
    }
  }

  // Buiten (of binnen én buiten): andere spullen dan binnen. Zie OUTDOOR_PACK.
  if (input.location !== "binnen") {
    for (const o of outdoorPack(input)) {
      const art = bySlug.get(o.slug);
      if (!art || candidates.has(o.slug)) continue;
      if (o.slug.startsWith("partytent") && (candidates.has("partytent-3x6") || candidates.has("partytent-6x12"))) continue;
      add({ article: art, priority: o.priority, note: o.note, source: "voorstel" });
    }
    if (isWinter(input.date)) {
      suggestions.push({ kind: "weer", message: "Je feest is in de wintermaanden en (deels) buiten. We hebben terrasverwarmers en dekens toegevoegd; denk ook aan warme dranken." });
    }
  }
  // Optionele alternatieven voor iets wat al op de lijst staat → als tip tonen in plaats van dubbel
  const included = [...candidates.values()];
  const groupsTaken = new Set(included.filter((c) => c.priority !== "optioneel" && c.article.altGroup).map((c) => c.article.altGroup));
  for (const alt of included.filter((c) => c.priority === "optioneel" && c.article.altGroup && groupsTaken.has(c.article.altGroup))) {
    candidates.delete(alt.article.slug);
    suggestions.push({ kind: "tip", message: `Alternatief: ${alt.article.name}.`, articleSlug: alt.article.slug });
  }

  let lines = [...candidates.values()]
    .map((c) =>
      lineFromArticle(c.article, input, c.priority, {
        qtyOverride: c.qty,
        note: c.note,
        source: c.source,
        status: c.priority === "optioneel" ? "niet_nodig" : undefined,
      }),
    )
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.category.localeCompare(b.category));

  const fitted = fitTentsToArea(lines, input, bySlug);
  lines = applyComplements(fitted.lines, input.guests);
  suggestions.push(...fitted.suggestions);

  return { lines, suggestions, tasks: generateTasks(input, partyType, lines) };
}

/**
 * Tenten afstemmen op de beschikbare ruimte: past de grote tent niet, dan kleinere tenten;
 * passen er minder dan nodig, dan een melding.
 */
export function fitTentsToArea(lines: PlanLine[], input: Pick<PlanInput, "areaM2" | "guests">, bySlug: Map<string, Article>): { lines: PlanLine[]; suggestions: Suggestion[] } {
  const suggestions: Suggestion[] = [];
  if (!input.areaM2) return { lines, suggestions };
  const out = lines.map((l) => {
    const a = l.articleSlug ? bySlug.get(l.articleSlug) : undefined;
    if (!a?.footprintM2 || l.status === "niet_nodig" || l.qtyManual) return l;
    const fit = maxFitting(a, input.areaM2)!;
    if (fit >= l.qty) return l;
    // Grote tent past niet: probeer de kleine variant
    const small = bySlug.get("partytent-3x6");
    if (a.slug === "partytent-6x12" && small && fit === 0) {
      const needSmall = Math.ceil(input.guests * small.qty.perGuest);
      const fitSmall = maxFitting(small, input.areaM2) ?? 0;
      if (fitSmall > 0) {
        suggestions.push({
          kind: "ruimte",
          message: `Een tent van 6 × 12 m past niet op ${input.areaM2} m². We stellen ${Math.min(needSmall, fitSmall)} tent(en) van 3 × 6 m voor${fitSmall < needSmall ? `; voor ${input.guests} gasten zijn er eigenlijk ${needSmall} nodig` : ""}.`,
          articleSlug: small.slug,
        });
        return { ...l, articleSlug: small.slug, name: small.name, qty: Math.min(needSmall, fitSmall), note: `Aangepast aan ${input.areaM2} m² beschikbare ruimte` };
      }
    }
    suggestions.push({
      kind: "ruimte",
      message: `Op ${input.areaM2} m² passen ${fit} × ${a.name.toLowerCase()} (${a.footprintM2} m² per stuk), terwijl er ${l.qty} nodig zijn voor ${input.guests} gasten. Zoek extra ruimte of een overkapping.`,
      articleSlug: a.slug,
    });
    return fit > 0 ? { ...l, qty: fit, note: `Maximaal ${fit} passen op ${input.areaM2} m²` } : l;
  });
  // Dubbele tentregels samenvoegen (als de grote tent is vervangen door de kleine)
  const merged: PlanLine[] = [];
  for (const l of out) {
    const prev = l.articleSlug ? merged.find((m) => m.articleSlug === l.articleSlug) : undefined;
    if (prev) prev.qty = Math.max(prev.qty, l.qty);
    else merged.push(l);
  }
  return { lines: merged, suggestions };
}

/**
 * Artikelen die elkaar aanvullen in plaats van optellen: met vegetarische
 * BBQ-pakketten heb je evenveel minder vleespakketten nodig.
 */
const COMPLEMENTS: [string, string][] = [["bbq-vlees", "bbq-vega"]];

export function applyComplements<T extends PlanLine>(lines: T[], guests: number): T[] {
  let out = lines;
  for (const [main, alt] of COMPLEMENTS) {
    const a = out.find((l) => l.articleSlug === alt && l.status !== "niet_nodig");
    const m = out.find((l) => l.articleSlug === main);
    if (!m || m.qtyManual) continue;
    const target = a ? Math.max(1, guests - a.qty) : guests;
    out = out.map((l) => (l === m ? { ...l, qty: target, note: a ? `Aangevuld met ${a.qty} vegetarische pakketten` : l.note.startsWith("Aangevuld met") ? "" : l.note } : l));
  }
  return out;
}

/**
 * Herbereken aantallen na een wijziging van gasten of ruimte.
 * Zelf aangepaste aantallen en eigen artikelen blijven ongemoeid.
 */
export function recalcLines<T extends PlanLine>(lines: T[], input: Pick<PlanInput, "guests" | "partyType" | "areaM2">, partyType: PartyType | null, articles: Article[]): T[] {
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  let out = lines.map((l) => {
    const a = l.articleSlug ? bySlug.get(l.articleSlug) : undefined;
    if (!a || l.qtyManual) return l;
    return { ...l, qty: computeQty(ruleFor(a, partyType), effectiveGuests(a, input).count) };
  });
  out = applyComplements(out, input.guests);
  if (input.areaM2) {
    out = out.map((l) => {
      const a = l.articleSlug ? bySlug.get(l.articleSlug) : undefined;
      const fit = a ? maxFitting(a, input.areaM2) : null;
      return fit !== null && !l.qtyManual && fit > 0 && l.qty > fit ? { ...l, qty: fit } : l;
    });
  }
  return out;
}
