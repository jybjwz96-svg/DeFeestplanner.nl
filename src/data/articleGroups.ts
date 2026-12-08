/**
 * Groepen van artikelen die bij elkaar horen. Op de checklist komen ze samen op één regel
 * die je in één keer afvinkt; de losse artikelen staan ingeklapt eronder.
 * Een artikel hoort bij hooguit één groep. De groep staat in de categorie `category`,
 * ook als een van de artikelen eigenlijk in een andere categorie valt.
 */

export interface ArticleGroup {
  id: string;
  name: string;
  icon: string;
  category: string;
  members: string[];
}

export const ARTICLE_GROUPS: ArticleGroup[] = [
  { id: "kerstboom", name: "Kerstboom & versiering", icon: "TreePine", category: "decoratie", members: ["kerstboom", "kerstdecoratie", "kerstverlichting", "winterdecoratie"] },
  { id: "ballonnen", name: "Ballonnen", icon: "Circle", category: "decoratie", members: ["ballonnen-mix", "ballonnenboog", "cijferballon", "heliumtank"] },
  { id: "slingers", name: "Slingers & banners", icon: "Flag", category: "decoratie", members: ["slinger-vlaggetjes", "slinger-letters", "cijferslinger", "persoonlijke-banner", "welkomstbord"] },
  { id: "accessoires", name: "Feestaccessoires", icon: "PartyPopper", category: "decoratie", members: ["feesthoedjes", "taarttopper", "taartkaarsjes", "fotoprops", "sjerp", "pompons", "foliegordijn"] },
  { id: "tafel", name: "Tafel aankleden", icon: "Table", category: "decoratie", members: ["tafelloper", "tafelkleed", "tafeldecoratie-set", "bloemstuk", "droogbloemen", "tafelnaamkaartjes", "confetti"] },
  {
    id: "themadecoratie",
    name: "Feestdecoratie in thema",
    icon: "Sparkles",
    category: "decoratie",
    members: ["themadecoratie", "kinderdecoratie", "zomerdecoratie", "oranje-decoratie", "voetbal-decoratie", "landenvlaggen", "sinterklaas-decoratie", "carnaval-decoratie", "paasdecoratie", "communie-decoratie"],
  },
  { id: "sfeerlicht", name: "Sfeerverlichting", icon: "Lightbulb", category: "verlichting", members: ["lichtsnoer", "lichtgordijn", "lampionnen", "solar-lantaarns", "waxinelichtjes", "led-kaarsen", "discolamp"] },
  { id: "tafels-stoelen", name: "Tafels & stoelen", icon: "Armchair", category: "meubilair", members: ["klaptafel", "klapstoel", "biertafelset", "statafel", "kindertafel", "tuinset"] },
  { id: "bbq", name: "Barbecue", icon: "Flame", category: "catering", members: ["barbecue", "houtskool", "bbq-vlees", "bbq-vega", "bbq-catering", "salades-brood"] },
  { id: "diner", name: "Diner", icon: "ChefHat", category: "catering", members: ["kerstdiner", "gourmetset", "zelf-koken", "buffet", "soep", "paasbrunch"] },
  { id: "hapjes", name: "Hapjes & snoep", icon: "Cookie", category: "catering", members: ["hapjes", "bittergarnituur", "frituurpan", "snoep", "traktaties", "pepernoten", "chocoladeletters", "paaseieren"] },
  { id: "taart", name: "Taart & gebak", icon: "Cake", category: "catering", members: ["taart", "gebak", "bruidstaart"] },
  {
    id: "servies",
    name: "Servies, glazen & servetten",
    icon: "Utensils",
    category: "servies",
    members: ["borden-herbruikbaar", "borden-bio", "bestek-huur", "bestek-bio", "glazen-huur", "bekers-herbruikbaar", "feestservies", "kerstservies", "servetten", "koffieservies", "serveerschalen"],
  },
  { id: "drankjes", name: "Drankjes", icon: "Wine", category: "dranken", members: ["frisdrank", "bier", "biertap", "wijn", "bubbels", "mocktails"] },
  { id: "warme-dranken", name: "Warme dranken", icon: "Coffee", category: "dranken", members: ["warme-dranken", "gluhwein", "koffiezetapparaat"] },
  { id: "koelen", name: "Koelen & ijs", icon: "Refrigerator", category: "dranken", members: ["ijs", "koelkast-huur", "koelbox"] },
  { id: "foto", name: "Foto's & gastenboek", icon: "Camera", category: "entertainment", members: ["fotowand", "photobooth", "polaroid", "gastenboek", "fotocollage"] },
  { id: "verkleden", name: "Verkleden & feestartikelen", icon: "VenetianMask", category: "entertainment", members: ["verkleedkist", "carnavalskostuums", "toeters", "oranje-accessoires", "vrijgezellen-accessoires", "schminken"] },
  { id: "cadeaus", name: "Cadeautjes", icon: "Gift", category: "entertainment", members: ["kerstcadeautjes", "schoencadeautjes", "surprisepakket", "uitdeelcadeautjes", "afscheidscadeau", "cadeautafel"] },
  { id: "muziek", name: "Muziek & geluid", icon: "Music", category: "geluid", members: ["playlist", "bluetooth-speaker", "geluidsset", "microfoon", "dj", "karaoke", "silent-disco"] },
  { id: "tent", name: "Partytent", icon: "Tent", category: "tenten", members: ["partytent-3x6", "partytent-6x12", "tentzijwanden", "schaduwdoek"] },
  { id: "warmte", name: "Warm houden", icon: "Heater", category: "verwarming", members: ["terrasverwarmer", "vuurkorf", "dekens", "elektrische-heater"] },
  { id: "kinderspellen", name: "Spelletjes & knutselen", icon: "Puzzle", category: "spelletjes", members: ["kinderspellen", "knutselmateriaal", "pinata", "speurtocht", "eieren-verven", "oudhollandse-spellen"] },
  { id: "opruimen", name: "Opruimen & schoonmaak", icon: "Trash2", category: "praktisch", members: ["vuilniszakken", "afvalbakken", "keukenrol"] },
  { id: "veiligheid", name: "Veiligheid", icon: "FireExtinguisher", category: "praktisch", members: ["ehbo", "brandblusser"] },
  { id: "opbouw", name: "Opbouwspullen", icon: "Wrench", category: "praktisch", members: ["verlengsnoer", "tape-tie-wraps", "bouwlamp"] },
];

const BY_SLUG = new Map(ARTICLE_GROUPS.flatMap((g) => g.members.map((m) => [m, g] as const)));

/** De groep waar een artikel bij hoort, of undefined. */
export function groupOf(articleSlug: string | null | undefined): ArticleGroup | undefined {
  return articleSlug ? BY_SLUG.get(articleSlug) : undefined;
}

export type GroupedEntry<T> = { kind: "los"; line: T } | { kind: "groep"; group: ArticleGroup; lines: T[] };

/** Groepen met minstens twee regels op de hele lijst. */
export function activeGroups(all: { articleSlug: string | null }[]): Set<string> {
  const count = new Map<string, number>();
  for (const l of all) {
    const g = groupOf(l.articleSlug);
    if (g) count.set(g.id, (count.get(g.id) ?? 0) + 1);
  }
  return new Set([...count].filter(([, n]) => n >= 2).map(([id]) => id));
}

/** Categorie waarin een regel getoond wordt: die van zijn groep als die groep actief is. */
export function displayCategory(line: { articleSlug: string | null; category: string }, active: Set<string>): string {
  const g = groupOf(line.articleSlug);
  return g && active.has(g.id) ? g.category : line.category;
}

/**
 * Deelt regels in: regels van een groep komen samen (als er van die groep minstens twee
 * op de hele lijst `all` staan), de rest blijft los. De volgorde volgt de eerste regel van elke groep.
 */
export function groupLines<T extends { articleSlug: string | null }>(lines: T[], all: { articleSlug: string | null }[] = lines): GroupedEntry<T>[] {
  const active = activeGroups(all);
  const out: GroupedEntry<T>[] = [];
  const placed = new Map<string, T[]>();
  for (const l of lines) {
    const g = groupOf(l.articleSlug);
    if (!g || !active.has(g.id)) {
      out.push({ kind: "los", line: l });
      continue;
    }
    const existing = placed.get(g.id);
    if (existing) existing.push(l);
    else {
      const arr = [l];
      placed.set(g.id, arr);
      out.push({ kind: "groep", group: g, lines: arr });
    }
  }
  return out;
}
