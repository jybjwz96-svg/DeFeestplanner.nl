/**
 * Spullen die je koopt en houdt (geen boodschappen): daarvoor tonen we knoppen naar bol en Amazon
 * met onze partnerlinks. Boodschappen blijven bij de supermarkt. Geen prijzen, geen verzonnen producten:
 * alleen zoekopdrachten.
 */
export interface Gear {
  name: string;
  search: string;
}

/** Zoektermen in hapjes en traktaties die spullen zijn, geen eten. */
const GEAR_SEARCHES = new Set([
  "sateprikkers",
  "cocktailprikkers",
  "vlaggetjes prikkers",
  "ijsvormpjes",
  "lollystokjes",
  "gekleurd papier",
  "zwarte stift",
  "uitdeelcadeautjes",
  "uitdeelzakjes",
  "poffertjespan",
  "cupcakevormpjes",
  "popcorn bakjes",
  "dessertglaasjes",
]);
export const isGear = (search: string) => GEAR_SEARCHES.has(search.trim().toLowerCase());

/** Handige spullen bij een spel (id uit src/data/games.ts). */
export const GAME_GEAR: Record<string, Gear[]> = {
  koekhappen: [{ name: "Blinddoeken", search: "blinddoek" }],
  zaklopen: [{ name: "Jutezakken voor zaklopen", search: "jutezak zaklopen" }],
  schatzoeken: [
    { name: "Schatkist", search: "schatkist piraten" },
    { name: "Uitdeelzakjes", search: "uitdeelzakjes" },
  ],
  "eieren-zoeken": [{ name: "Paasmandjes", search: "paasmandje" }],
  stoelendans: [{ name: "Bluetooth-speaker", search: "bluetooth speaker" }],
  stopdans: [{ name: "Bluetooth-speaker", search: "bluetooth speaker" }],
  "ballonnen-race": [{ name: "Ballonnen", search: "ballonnen" }],
  "wie-ben-ik": [{ name: "Wie ben ik-spel met hoofdbanden", search: "wie ben ik spel" }],
  pubquiz: [{ name: "Medailles of bekers voor de winnaars", search: "medailles winnaar" }],
  buikomvang: [{ name: "Lint", search: "satijnlint" }],
  "dobbelspel-sinterklaas": [
    { name: "Dobbelstenen", search: "dobbelstenen" },
    { name: "Kookwekker", search: "kookwekker" },
  ],
  "levend-ganzenbord": [
    { name: "Grote foam-dobbelsteen", search: "grote foam dobbelsteen" },
    { name: "Stoepkrijt", search: "stoepkrijt" },
  ],
  "jeu-de-boules": [{ name: "Jeu-de-boulesset", search: "jeu de boules set" }],
  karaoke: [{ name: "Karaokemicrofoon (bluetooth)", search: "karaoke microfoon bluetooth" }],
  photobooth: [
    { name: "Photobooth-props", search: "photobooth props" },
    { name: "Telefoonstatief", search: "telefoon statief" },
    { name: "Foliegordijn als achtergrond", search: "foliegordijn" },
  ],
  weerwolven: [{ name: "Weerwolven van Wakkerdam (kaartspel)", search: "weerwolven van wakkerdam" }],
  "sneeuwbal-gevecht": [{ name: "Indoor sneeuwballen", search: "indoor sneeuwballen" }],
  "penalty-bokaal": [{ name: "Voetbaldoeltjes", search: "voetbaldoeltjes" }],
};

/** Extra spullen bij een hapje (id uit src/data/snacks.ts). */
export const SNACK_GEAR: Record<string, Gear[]> = {
  "mini-quiches": [{ name: "Muffinvorm", search: "muffinvorm" }],
  "pizza-muffins": [{ name: "Muffinvorm", search: "muffinvorm" }],
  "hollandse-borrelplank": [{ name: "Serveerplank", search: "serveerplank hout" }],
  tapasplank: [{ name: "Serveerplank", search: "serveerplank hout" }],
  frituurmix: [{ name: "Airfryer", search: "airfryer" }],
  "kipnuggets-kids": [{ name: "Airfryer", search: "airfryer" }],
  "nachos-ovenschaal": [{ name: "Ovenschaal", search: "ovenschaal" }],
  "watermeloen-pizza": [{ name: "Grote serveerschaal", search: "serveerschaal groot" }],
  "aardbeien-chocolade": [{ name: "Chocoladefondueset", search: "chocoladefondue set" }],
  "popcorn-bar": [{ name: "Popcornmachine", search: "popcornmachine" }],
  "mini-hamburgers": [{ name: "Etagère of serveerplateau", search: "etagere" }],
  "mini-sandwiches": [{ name: "Etagère", search: "etagere" }],
  cupcakes: [{ name: "Spuitzak met spuitmondjes", search: "spuitzak spuitmondjes" }],
};

/** Glas uit een recept naar een zoekterm. */
export function glassGear(glass: string): Gear | null {
  const g = glass.toLowerCase();
  if (g.includes("ballonglas")) return { name: "Ballonglazen", search: "ballonglazen gin" };
  if (g.includes("champagne")) return { name: "Champagneglazen", search: "champagneglazen" };
  if (g.includes("koperen")) return { name: "Koperen mule-bekers", search: "moscow mule beker" };
  if (g.includes("punchbowl")) return { name: "Punchbowl", search: "punchbowl" };
  if (g.includes("karaf")) return { name: "Karaf", search: "karaf glas" };
  if (g.includes("klein glaasje")) return { name: "Kleine glaasjes", search: "borrelglaasjes" };
  if (g.includes("bekertje")) return { name: "Herbruikbare feestbekers", search: "herbruikbare feestbekers" };
  if (g.includes("glazen mok")) return { name: "Glazen mokken", search: "glazen mokken" };
  if (g.includes("longdrink")) return { name: "Longdrinkglazen", search: "longdrinkglazen" };
  if (g.includes("hoog glas")) return { name: "Longdrinkglazen", search: "longdrinkglazen" };
  if (g.includes("wijnglas")) return { name: "Wijnglazen", search: "wijnglazen" };
  if (g.includes("cocktailglas")) return { name: "Cocktailglazen", search: "cocktailglazen" };
  if (g.includes("tumbler")) return { name: "Tumblers", search: "tumbler glazen" };
  if (g.includes("mok")) return { name: "Mokken", search: "mokken set" };
  if (g.includes("hittebestendig")) return { name: "Irish coffee-glazen", search: "irish coffee glazen" };
  return null;
}

/** Algemene spullen voor op de pagina's met hapjes, drankjes en traktaties. */
export const COCKTAIL_GEAR: Gear[] = [
  { name: "Cocktailset met shaker", search: "cocktailset shaker" },
  { name: "Drankdispenser met kraantje", search: "drankdispenser" },
  { name: "Ijsemmer", search: "ijsemmer" },
  { name: "Herbruikbare rietjes", search: "herbruikbare rietjes" },
];
export const SNACK_PAGE_GEAR: Gear[] = [
  { name: "Serveerplanken", search: "serveerplank hout" },
  { name: "Etagère", search: "etagere" },
  { name: "Cocktailprikkers", search: "cocktailprikkers" },
  { name: "Warmhoudplaat", search: "warmhoudplaat" },
];
export const TREAT_GEAR: Gear[] = [
  { name: "Uitdeelzakjes", search: "uitdeelzakjes" },
  { name: "Traktatiedoosjes", search: "traktatie doosjes" },
  { name: "Vlaggetjesprikkers", search: "vlaggetjes prikkers" },
  { name: "Uitdeelcadeautjes", search: "uitdeelcadeautjes" },
];
