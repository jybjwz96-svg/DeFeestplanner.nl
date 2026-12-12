/**
 * Regels om bol-producten bij een artikel te kiezen. Los van de server-code zodat de
 * pagina dezelfde "is dit eigenlijk hetzelfde product?"-check kan gebruiken.
 */

/** Voorvoegsels die bol-zoeken vaak te smal maken: "tafelconfetti" -> "confetti". */
export const PREFIXES = ["verjaardags", "verjaardag", "kinderfeest", "huwelijks", "bruiloft", "wegwerp", "papieren", "kinder", "tafel", "feest", "party", "kerst", "mini", "led"];

export const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** "feestservies" -> "servies"; woorden zonder voorvoegsel blijven gelijk. */
export function stripPrefix(w: string): string {
  const pre = PREFIXES.find((p) => w.startsWith(p) && w.length - p.length >= 4);
  return pre ? w.slice(pre.length).replace(/^-/, "") : w;
}

/**
 * Stukjes die in de titel moeten staan om bij dit woord te passen. Korte woorden: de eerste
 * 5 letters ("ballonnen" past bij "Ballon"). Lange samengestelde woorden (11+ letters): begin EN eind,
 * zodat "ballonnenboog" niet bij gewone ballonnen past en "cijferballon" niet bij elk cijfer.
 */
export function wordParts(word: string): string[] {
  const w = stripPrefix(plain(word));
  if (w.length <= 10) return [w.slice(0, 5)];
  return [w.slice(0, 5), w.slice(-4)];
}

/** Belangrijke woorden (4+ letters) uit een zoekterm. */
export const keyWords = (query: string) => plain(query).split(/[\s-]+/).filter((w) => w.length >= 4);

/** Hoeveel belangrijke woorden van de zoekterm in de titel terugkomen. */
export function matchCount(title: string, words: string[]): number {
  const t = plain(title);
  return words.filter((w) => wordParts(w).every((part) => t.includes(part))).length;
}

/** Hoeveel woorden minstens moeten passen: 1 van 1, 1 van 2, 2 van 3 enz. */
export const required = (n: number) => (n <= 1 ? n : n - 1);

/**
 * Sleutel om bijna-dezelfde producten te herkennen (zelfde product in een andere kleur of
 * aantal): titel zonder cijfers, kleuren en leestekens, eerste 4 woorden.
 */
const COLOURS = /\b(goud|gouden|zilver|zilveren|rose|rosegoud|roze|wit|witte|zwart|zwarte|rood|rode|blauw|blauwe|groen|groene|geel|gele|paars|paarse|oranje|pastel|mix|multicolor|stuks|stuk|st|set|pak|cm|mm|meter|m|xl|xxl)\b/g;
export function dupKey(title: string): string {
  const words = plain(title).replace(/[^a-z\s]/g, " ").replace(COLOURS, " ").split(/\s+/).filter(Boolean);
  // Blijft er te weinig over ("Ballonnen goud"), dan de hele titel: anders lijkt alles op elkaar.
  if (words.length < 2) return plain(title).trim();
  return words.slice(0, 4).join(" ");
}

/**
 * Boeken, muziek, films en games horen niet bij feestspullen (bij "ballonnen" geen boek).
 * Boeken herkennen we aan het ISBN-nummer (EAN begint met 978/979), tijdschriften aan 977,
 * de rest aan de productgroep van bol (gpc) of de titel.
 */
const MEDIA_GROUP = /\b(boek|boeken|e-?books?|luisterboek|tijdschrift|muziek|cd|cd's|lp|vinyl|films|dvd|blu-?ray|videogames?|software)\b/;
const MEDIA_TITLE = /\b(paperback|hardcover|gebonden|e-?book|luisterboek|roman|prentenboek|kinderboek|dvd|blu-?ray|vinyl|soundtrack|cd|lp|nintendo|playstation|xbox|ps[45])\b/;
export function isMedia(p: { ean?: string; title?: string; gpc?: { name?: string }[] }, allowBooks = false): boolean {
  if (!allowBooks && /^97[89]/.test(p.ean ?? "")) return true;
  if (/^977/.test(p.ean ?? "")) return true;
  const groups = (p.gpc ?? []).map((g) => plain(g.name ?? "")).join(" | ");
  if (groups && MEDIA_GROUP.test(allowBooks ? groups.replace(/\b(boek|boeken)\b/g, "") : groups)) return true;
  return MEDIA_TITLE.test(plain(p.title ?? ""));
}

/** Zoekterm met stijl ("disco|ballonnen mix") opsplitsen in stijl en het artikel zelf. */
export function splitStyled(raw: string): { style: string; base: string } {
  const i = raw.indexOf("|");
  if (i < 0) return { style: "", base: raw.trim() };
  return { style: raw.slice(0, i).trim(), base: raw.slice(i + 1).trim() };
}

/**
 * Seizoensproducten: in december geeft bol bij "tafeldecoratie" vooral kerstspullen. Die tonen we
 * alleen als het feest of de zoekterm er zelf om vraagt (bij een verjaardag dus geen kerstboompjes).
 */
const SEASONS: [RegExp, RegExp][] = [
  [/kerst|christmas|xmas|x-mas|kerstman|rendier|winter/, /kerst|christmas|xmas|x-mas|kerstman|rendier|sneeuwpop/],
  [/sinterklaas|sint|piet/, /sinterklaas|\bsint\b|pieten|zwarte piet|schoencadeau/],
  [/halloween|griezel/, /halloween|griezel|pompoen/],
  [/pasen|paas/, /pasen|paas/],
  [/valentijn/, /valentijn/],
  [/carnaval/, /carnaval/],
  [/oud en nieuw|oudjaar|nieuwjaar|oliebol/, /oud en nieuw|oud & nieuw|oudjaar|nieuwjaar|happy new year/],
];
export function isOffSeason(title: string, query: string): boolean {
  const t = plain(title);
  const q = plain(query);
  return SEASONS.some(([asked, product]) => product.test(t) && !asked.test(q));
}
