/**
 * Zoekbalk voor de hele site (zoals bij bol en Marktplaats): vindt feesten, kinderfeest-thema's,
 * gidsen, feesthulpjes en stijlen. Alles draait in de browser op een kleine lijst; er gaat niets naar een server.
 */

export interface SearchItem {
  /** Titel zoals getoond. */
  t: string;
  /** Link. */
  h: string;
  /** Emoji. */
  e: string;
  /** Soort, bijv. "Feest" of "Gids". */
  k: string;
  /** Extra zoekwoorden (niet getoond). */
  w: string;
}

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Kleine "fout getypt"-hulp: veelgebruikte woorden en spreektaal. */
const SYNONYMS: Record<string, string> = {
  verjaardag: "verjaardagsfeest",
  bday: "verjaardag",
  kinderfeestje: "kinderfeest",
  kinderpartijtje: "kinderfeest",
  partijtje: "kinderfeest",
  feestje: "feest",
  eten: "hapjes",
  drinken: "drankjes cocktails",
  cadeau: "cadeau",
  cadeaus: "cadeau",
  kado: "cadeau",
  kados: "cadeau",
  verlanglijst: "wenslijst",
  verlanglijstje: "wenslijst",
  uitnodigingen: "uitnodiging",
  kaart: "uitnodiging",
  versiering: "decoratie versiering",
  ballon: "ballonnen",
  sint: "sinterklaas",
  sinterklaasavond: "sinterklaas",
  oudjaar: "oud en nieuw",
  oudejaarsavond: "oud en nieuw",
  dino: "dinosaurus dino",
  bruiloft: "bruiloft trouwen",
  trouwen: "bruiloft",
  baby: "babyshower geboorte",
};

/** Zoek: alle woorden moeten ergens voorkomen; treffers in de titel tellen zwaarder. Max `max` resultaten. */
export function searchSite(items: SearchItem[], query: string, max = 8): SearchItem[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  const words = q.split(" ").filter(Boolean);
  const scored: [number, SearchItem][] = [];
  for (const it of items) {
    const title = normalize(it.t);
    const all = `${title} ${normalize(it.w)} ${normalize(it.k)}`;
    let score = 0;
    let ok = true;
    for (const w of words) {
      const alts = [w, ...(SYNONYMS[w]?.split(" ") ?? [])];
      // Woorden van 3+ letters mogen ook het begin van een woord zijn ("verj" vindt "verjaardag").
      const hit = (hay: string) => alts.some((a) => hay.includes(a));
      if (title.startsWith(w)) score += 6;
      else if (hit(title)) score += 4;
      else if (hit(all)) score += 1;
      else {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    // Feesten en thema's iets naar voren: daar beginnen de meeste mensen mee.
    if (it.k === "Feest") score += 2;
    if (it.k === "Kinderfeest-thema") score += 1;
    scored.push([score, it]);
  }
  scored.sort((a, b) => b[0] - a[0] || a[1].t.length - b[1].t.length);
  // Geen dubbele links.
  const seen = new Set<string>();
  const out: SearchItem[] = [];
  for (const [, it] of scored) {
    if (seen.has(it.h)) continue;
    seen.add(it.h);
    out.push(it);
    if (out.length >= max) break;
  }
  return out;
}
