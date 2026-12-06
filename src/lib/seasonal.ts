/**
 * Feesten die bij het seizoen horen komen bovenaan; feesten die nu niet passen (zomerfeest in december)
 * zakken naar onderen. Feesten zonder seizoen (verjaardag, bruiloft) blijven in het midden.
 */

/** Periode als [maand, dag] t/m [maand, dag] (maand 1-12). Mag over de jaarwisseling heen lopen. */
type Window = [[number, number], [number, number]];

export const SEASONS: Record<string, Window> = {
  sinterklaas: [[11, 1], [12, 5]],
  kerstfeest: [[11, 15], [12, 26]],
  winterfeest: [[12, 1], [2, 28]],
  carnaval: [[1, 15], [3, 5]],
  pasen: [[3, 1], [4, 25]],
  koningsdag: [[4, 1], [4, 27]],
  communie: [[4, 1], [6, 15]],
  zomerfeest: [[5, 1], [8, 31]],
  buurtfeest: [[5, 1], [9, 15]],
  voetbalfeest: [[6, 1], [7, 20]],
  themafeest: [[10, 1], [10, 31]],
};

const key = (m: number, d: number) => m * 100 + d;

/** "nu" = in het seizoen, "buiten" = past nu niet, "altijd" = geen seizoen. */
export function seasonOf(slug: string, today: Date): "nu" | "buiten" | "altijd" {
  const w = SEASONS[slug];
  if (!w) return "altijd";
  const t = key(today.getMonth() + 1, today.getDate());
  const [from, to] = [key(...w[0]), key(...w[1])];
  const inside = from <= to ? t >= from && t <= to : t >= from || t <= to;
  return inside ? "nu" : "buiten";
}

/**
 * Volgorde: eerst wat nu bij het seizoen past, dan de feesten voor het hele jaar, en als laatste
 * wat nu niet past. Binnen elke groep blijft de gewone volgorde behouden.
 */
export function seasonalOrder<T extends { slug: string }>(parties: T[], today = new Date()): T[] {
  const rank = { nu: 0, altijd: 1, buiten: 2 } as const;
  return parties
    .map((p, i) => ({ p, i, r: rank[seasonOf(p.slug, today)] }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.p);
}

/** Populaire feesten voor de homepage: wat nu past, aangevuld met vaste favorieten. */
export function popularNow<T extends { slug: string }>(parties: T[], today = new Date(), count = 6): T[] {
  const favourites = ["verjaardagsfeest", "kinderfeest", "bruiloft", "babyshower", "vrijgezellenfeest", "housewarming", "jubileumfeest"];
  const now = parties.filter((p) => seasonOf(p.slug, today) === "nu").slice(0, 3);
  const rest = favourites.map((s) => parties.find((p) => p.slug === s)).filter((p): p is T => !!p && !now.includes(p));
  return [...now, ...rest].slice(0, count);
}
