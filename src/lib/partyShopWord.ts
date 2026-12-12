/**
 * Zoekwoord per feest voor algemene versiering. Op de Valentijnspagina zoekt "Ballonnen"
 * dan naar valentijnsballonnen en op de babyshowerpagina naar babyshowerballonnen, in
 * plaats van overal dezelfde gekleurde ballonnen. Een gekozen feeststijl gaat altijd voor.
 */
const PARTY_SHOP_WORD: Record<string, string> = {
  verjaardagsfeest: "verjaardag",
  tienerfeest: "verjaardag",
  zomerfeest: "zomer",
  kinderfeest: "kinderfeest",
  winterfeest: "winter",
  kerstfeest: "kerst",
  "oud-en-nieuw": "oud en nieuw",
  bruiloft: "bruiloft",
  babyshower: "babyshower",
  jubileumfeest: "jubileum",
  koningsdag: "oranje",
  voetbalfeest: "oranje",
  sinterklaas: "sinterklaas",
  carnaval: "carnaval",
  pasen: "pasen",
  valentijn: "valentijn",
  genderreveal: "gender reveal",
  vrijgezellenfeest: "vrijgezellenfeest",
  afscheidsfeest: "afscheid",
  communie: "communie",
};

/** Versiering die in elke kleur en elk thema bestaat; alleen die krijgt het feestwoord erbij. */
const GENERIC_DECOR = new Set([
  "ballonnen-mix", "ballonnenboog", "slinger-letters", "slinger-vlaggetjes", "tafeldecoratie-set", "confetti",
  "themadecoratie", "feesthoedjes", "foliegordijn", "pompons", "fotoprops", "taarttopper",
]);

/** Zoekwoord voor dit artikel: eerst de gekozen stijl, anders (bij algemene versiering) het feest. */
export function shopWordFor(articleSlug: string | null | undefined, partySlug: string | null | undefined, styleWord?: string): string | undefined {
  if (styleWord) return styleWord;
  if (!articleSlug || !partySlug || !GENERIC_DECOR.has(articleSlug)) return undefined;
  return PARTY_SHOP_WORD[partySlug];
}
