import { BASE_ARTICLES, ITEM_KEYWORDS, THEME_RULES } from "@/data/themes";
import { styleFromText } from "@/data/styles";
import type { LocationKind, Priority } from "@/lib/types";

export interface TextAnalysis {
  guests: number | null;
  location: LocationKind | null;
  themes: { id: string; label: string }[];
  articles: { slug: string; priority: Priority; reason: string }[];
  activities: string[];
  baseParty: string | null;
  style: string | null;
  suggestedName: string | null;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, "");

function hasKeyword(text: string, kw: string): boolean {
  const k = norm(kw);
  // korte of numerieke trefwoorden als los woord, langere ook als deel van een samenstelling
  if (k.length <= 3 || /^\d/.test(k)) return new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(text);
  return text.includes(k);
}

/**
 * Begrijpt een vrije omschrijving zoals
 * "Ik wil een gezellige Hollandse avond organiseren voor 35 personen in een partytent"
 * en zet die om in gasten, locatie, thema's en passende artikelen.
 */
export function analyzeText(input: string): TextAnalysis {
  const text = norm(input);

  const guestMatch = text.match(
    /(\d{1,4})\s*(?:(?:kleine|jonge|goede|lieve|oude|volwassen|extra)\s+)?(personen|persoon|gasten|mensen|man|kinderen|kindjes|kinders|kids|volwassenen|vrienden|vriendinnen|collegas|familieleden|genodigden|deelnemers|vrouwen|mannen|meiden|jongens|buren|bezoekers|pers\.?)/,
  );
  const guests = guestMatch ? Math.min(2000, parseInt(guestMatch[1], 10)) : null;


  let location: LocationKind | null = null;
  const outside = /(tuin|buiten|partytent|tent|strand|park|straat|veld|terras|camping)/.test(text);
  const inside = /(binnen|huiskamer|woonkamer|zaal|kantine|restaurant|cafe|thuis|keuken|loods|schuur|kantoor|sporthal|clubhuis|kelder|zolder)/.test(text);
  if (outside && inside) location = "beide";
  else if (outside) location = "buiten";
  else if (inside) location = "binnen";

  const themes: TextAnalysis["themes"] = [];
  const articleMap = new Map<string, { slug: string; priority: Priority; reason: string }>();
  const activities: string[] = [];
  let baseParty: string | null = null;
  let style: string | null = null;
  const rank: Record<Priority, number> = { essentieel: 3, aanbevolen: 2, optioneel: 1 };

  for (const rule of THEME_RULES) {
    if (!rule.keywords.some((k) => hasKeyword(text, k))) continue;
    themes.push({ id: rule.id, label: rule.label });
    for (const art of rule.articles) {
      const prev = articleMap.get(art.slug);
      if (!prev || rank[art.priority] > rank[prev.priority]) {
        articleMap.set(art.slug, { ...art, reason: `Past bij: ${rule.label.toLowerCase()}` });
      }
    }
    activities.push(...rule.activities);
    if (!baseParty && rule.baseParty) baseParty = rule.baseParty;
    if (!style && rule.styleHint) style = rule.styleHint;
  }

  // Letterlijk genoemde spullen ("met een springkussen") direct op de lijst
  for (const item of ITEM_KEYWORDS) {
    const hit = item.keywords.find((k) => hasKeyword(text, k));
    if (!hit || (item.unless && articleMap.has(item.unless))) continue;
    const priority = item.priority ?? "aanbevolen";
    const prev = articleMap.get(item.slug);
    if (!prev || rank[priority] > rank[prev.priority]) articleMap.set(item.slug, { slug: item.slug, priority, reason: `Je noemde: ${hit}` });
  }

  // Alleen binnen? Dan geen spullen die alleen buiten nut hebben
  if (location === "binnen") {
    for (const slug of ["terrasverwarmer", "vuurkorf", "partytent-3x6", "partytent-6x12", "tentzijwanden", "regencapes", "schaduwdoek"]) {
      if (articleMap.get(slug)?.reason.startsWith("Je noemde")) continue;
      articleMap.delete(slug);
    }
  }

  for (const art of BASE_ARTICLES) {
    if (!articleMap.has(art.slug)) articleMap.set(art.slug, { ...art, reason: "Basis voor elk feest" });
  }

  if (location === "buiten" || location === "beide") {
    for (const slug of ["lichtsnoer", "verlengsnoer"]) {
      if (!articleMap.has(slug)) articleMap.set(slug, { slug, priority: "aanbevolen", reason: "Feest (deels) buiten" });
    }
  }

  let suggestedName: string | null = null;
  const nameMatch = input.match(/\b(?:een|ons|mijn)\s+((?:[A-Za-zÀ-ÿ'-]+\s+){0,3}(?:avond|feest|party|borrel|middag|dag|diner|bbq|barbecue))\b/i);
  if (nameMatch) {
    const words = nameMatch[1].split(/\s+/).filter((w) => !/^(gezellige?|leuke?|mooie?|groot|grote|klein|kleine)$/i.test(w));
    suggestedName = words.join(" ").replace(/^\w/, (c) => c.toUpperCase());
  }

  return {
    guests,
    location,
    themes,
    articles: [...articleMap.values()],
    activities: [...new Set(activities)],
    baseParty,
    style: styleFromText(input)?.id ?? style,
    suggestedName,
  };
}
