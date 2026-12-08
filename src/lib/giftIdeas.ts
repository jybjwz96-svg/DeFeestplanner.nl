/**
 * Cadeau-ideeën op leeftijd voor de wenslijst. Pure data en hulpfuncties (zonder browser),
 * zodat ze te testen zijn.
 *
 * - Elk idee is een algemeen soort cadeau ("Loopfiets") met een zoekterm voor bol. Het
 *   productfotootje en de link komen live van bol (zelfde route als "Beste bij bol").
 *   Zoektermen zijn zo gekozen dat de woorden in bol-producttitels staan (zie bolMatch.ts).
 * - Intertoys sorteert zelf op leeftijd: we linken naar hun leeftijdspagina's (gecontroleerd 8 dec 2026).
 *   Intertoys heeft een partnerprogramma via TradeTracker; zolang we daar geen code voor hebben
 *   is het een gewone link.
 * - Nergens prijzen of verzonnen producten.
 */

/** Leeftijd in jaren: 0 = baby (jonger dan 1), 18 = volwassene. */
export type Age = number;
export const MIN_AGE = 0;
export const ADULT = 18;

export type Who = "iedereen" | "jongen" | "meisje";
export type Interest = "bouwen" | "creatief" | "buiten" | "spelletjes" | "fantasie" | "techniek" | "muziek" | "mode" | "beleving" | "wonen";

export const INTERESTS: { id: Interest; label: string }[] = [
  { id: "bouwen", label: "Bouwen" },
  { id: "creatief", label: "Creatief" },
  { id: "buiten", label: "Buiten & sport" },
  { id: "spelletjes", label: "Spelletjes" },
  { id: "fantasie", label: "Fantasie" },
  { id: "techniek", label: "Techniek" },
  { id: "muziek", label: "Muziek" },
  { id: "mode", label: "Mode & beauty" },
  { id: "beleving", label: "Uitje & beleving" },
  { id: "wonen", label: "Wonen & koken" },
];

export interface GiftIdea {
  /** Naam zoals hij op de wenslijst komt. */
  name: string;
  /** Zoekterm voor bol (woorden die in de producttitel staan). */
  q: string;
  min: Age;
  max: Age;
  interest: Interest;
  /** Alleen invullen als het idee duidelijk vaker bij één groep past; anders voor iedereen. */
  who?: Exclude<Who, "iedereen">;
}

const i = (name: string, q: string, min: Age, max: Age, interest: Interest, who?: GiftIdea["who"]): GiftIdea => ({ name, q, min, max, interest, ...(who ? { who } : {}) });

export const GIFT_IDEAS: GiftIdea[] = [
  // Baby en dreumes
  i("Activity center", "activity center baby", 0, 1, "fantasie"),
  i("Rammelaar", "rammelaar baby", 0, 0, "muziek"),
  i("Speelkleed met boog", "speelkleed baby", 0, 0, "fantasie"),
  i("Knuffel", "knuffel baby", 0, 3, "fantasie"),
  i("Badspeelgoed", "badspeelgoed", 0, 3, "fantasie"),
  i("Stapelbekers", "stapelbekers", 0, 2, "bouwen"),
  i("Vormenstoof", "vormenstoof", 1, 2, "bouwen"),
  i("Loopwagen", "loopwagen", 0, 1, "buiten"),
  i("Muziekspeelgoed voor baby", "muziekspeelgoed baby", 0, 2, "muziek"),
  i("Houten puzzel", "houten puzzel peuter", 1, 3, "spelletjes"),
  i("Duplo", "lego duplo", 1, 5, "bouwen"),
  i("Loopfiets", "loopfiets", 2, 4, "buiten"),
  i("Trekfiguur of duwfiguur", "trekfiguur hout", 1, 2, "fantasie"),
  i("Grote blokken", "houten blokken", 1, 4, "bouwen"),
  i("Kinderkeuken", "speelkeuken", 2, 6, "fantasie"),
  i("Babypop", "babypop", 1, 5, "fantasie", "meisje"),
  i("Speelgoedauto's", "speelgoed auto peuter", 1, 4, "fantasie", "jongen"),
  i("Kleurboek en waskrijt", "waskrijt peuter", 2, 4, "creatief"),
  i("Kinderinstrumenten", "muziekinstrumenten kinderen", 2, 6, "muziek"),
  i("Zandbakspeelgoed", "zandbak speelgoed", 1, 5, "buiten"),
  i("Driewieler", "driewieler", 2, 4, "buiten"),
  i("Verkleedkleding", "verkleedkleding kinderen", 3, 8, "fantasie"),
  // Kleuters
  i("Knikkerbaan", "knikkerbaan", 4, 10, "bouwen"),
  i("Playmobil", "playmobil", 4, 10, "fantasie"),
  i("Magnetisch bouwspeelgoed", "magnetisch bouwspeelgoed", 3, 8, "bouwen"),
  i("Kinderfiets", "kinderfiets", 3, 7, "buiten"),
  i("Step", "kinderstep", 3, 8, "buiten"),
  i("Kleuterspel", "kleuterspel", 3, 6, "spelletjes"),
  i("Memory", "memory spel", 3, 8, "spelletjes"),
  i("Knutselkoffer", "knutselkoffer", 4, 9, "creatief"),
  i("Strijkkralen", "strijkkralen", 4, 10, "creatief"),
  i("Speelgoedgarage", "speelgoed garage", 3, 6, "fantasie", "jongen"),
  i("Poppenhuis", "poppenhuis", 3, 8, "fantasie", "meisje"),
  i("Kassa en winkeltje", "speelgoed kassa", 3, 6, "fantasie"),
  i("Dokterskoffer", "dokterskoffer", 3, 6, "fantasie"),
  i("Kinderzonnebril en pet", "kinder pet", 3, 8, "mode"),
  i("Kindercamera", "kindercamera", 4, 10, "techniek"),
  i("Kinderwalkietalkie", "walkie talkie kinderen", 4, 10, "techniek"),
  i("Brainbox", "brainbox", 4, 10, "spelletjes"),
  // Basisschool
  i("LEGO", "lego", 5, 15, "bouwen"),
  i("LEGO Friends", "lego friends", 6, 12, "bouwen", "meisje"),
  i("LEGO Technic", "lego technic", 8, 17, "bouwen", "jongen"),
  i("Gezelschapsspel", "gezelschapsspel", 6, 18, "spelletjes"),
  i("Kaartspel", "kaartspel", 6, 18, "spelletjes"),
  i("Puzzel", "puzzel 500 stukjes", 8, 18, "spelletjes"),
  i("Rolschaatsen", "rolschaatsen", 5, 14, "buiten"),
  i("Skateboard", "skateboard", 7, 17, "buiten"),
  i("Voetbal en goal", "voetbal goal", 5, 12, "buiten", "jongen"),
  i("Springtouw", "springtouw", 5, 10, "buiten"),
  i("Trampoline", "trampoline", 5, 12, "buiten"),
  i("Experimenteerdoos", "experimenteerdoos", 7, 13, "techniek"),
  i("Bouwpakket robot", "robot bouwpakket", 8, 15, "techniek"),
  i("Bestuurbare auto", "bestuurbare auto", 6, 14, "techniek", "jongen"),
  i("Sieraden maken", "sieraden maken kinderen", 6, 12, "creatief", "meisje"),
  i("Diamond painting", "diamond painting kinderen", 7, 14, "creatief"),
  i("Tekenset", "tekenset", 6, 16, "creatief"),
  i("Slijm maken", "slijm maken", 6, 11, "creatief"),
  i("Kinderhorloge", "kinderhorloge", 6, 12, "mode"),
  i("Nail art set", "nagellak kinderen", 6, 12, "mode", "meisje"),
  i("Karaokeset", "karaoke kinderen", 5, 12, "muziek"),
  i("Kinderkoptelefoon", "koptelefoon kinderen", 5, 12, "muziek"),
  i("Bioscoopbon of uitje", "bioscoopbon", 6, 18, "beleving"),
  i("Pokémon kaarten", "pokemon kaarten", 6, 14, "spelletjes"),
  // Tieners
  i("Bluetooth speaker", "bluetooth speaker", 10, 18, "muziek"),
  i("Draadloze oordopjes", "draadloze oordopjes", 12, 18, "techniek"),
  i("Instant camera", "instant camera", 10, 18, "techniek"),
  i("Sterrenhemel projector", "sterrenhemel projector", 8, 18, "wonen"),
  i("LED strip voor de kamer", "led strip", 10, 17, "wonen"),
  i("Make-up set", "make up set", 12, 18, "mode", "meisje"),
  i("Haarstyler", "krultang", 12, 18, "mode", "meisje"),
  i("Rugzak", "rugzak", 10, 18, "mode"),
  i("Escape room spel", "escape room spel", 10, 18, "spelletjes"),
  i("Gaming headset", "gaming headset", 10, 18, "techniek", "jongen"),
  i("Fitness elastieken", "weerstandsbanden", 14, 18, "buiten"),
  // Volwassenen
  i("Cadeaubon voor een etentje", "diner cadeaubon", 18, 18, "beleving"),
  i("Wellness cadeaubon", "wellness cadeaubon", 18, 18, "beleving"),
  i("Kookboek", "kookboek", 18, 18, "wonen"),
  i("Cocktailset", "cocktailset", 18, 18, "wonen"),
  i("Fondueset of gourmetstel", "gourmetstel", 18, 18, "wonen"),
  i("Plaid", "plaid", 16, 18, "wonen"),
  i("Geurkaars", "geurkaars", 16, 18, "wonen"),
  i("Verzorgingsset", "verzorgingsset", 16, 18, "mode"),
  i("Sieraad", "armband", 14, 18, "mode", "meisje"),
  i("Smartwatch", "smartwatch", 14, 18, "techniek"),
  i("Powerbank", "powerbank", 12, 18, "techniek"),
  i("Fietstas", "fietstas", 18, 18, "buiten"),
  i("Picknickmand", "picknickmand", 18, 18, "buiten"),
  i("Plant", "kamerplant", 18, 18, "wonen"),
];

/** Nette tekst bij een leeftijd: "Baby", "6 jaar", "Volwassene". */
export function ageLabel(age: Age): string {
  if (age <= 0) return "Baby (tot 1 jaar)";
  if (age >= ADULT) return "Volwassene";
  return `${age} jaar`;
}

/** Keuzes voor de leeftijdskeuze, van baby tot volwassene. */
export const AGE_OPTIONS: Age[] = Array.from({ length: ADULT + 1 }, (_, n) => n);

/**
 * Leeftijdspagina van Intertoys (gecontroleerd op intertoys.nl, 8 dec 2026). Intertoys deelt in
 * in blokken (3-4, 4-6, 6-8 jaar ...); we kiezen het blok waar de leeftijd in valt.
 */
export function intertoysAge(age: Age): { url: string; label: string } {
  const p = (slug: string, label: string) => ({ url: `https://www.intertoys.nl/${slug}`, label });
  if (age <= 0) return p("speelgoed-0-tot-12-maanden", "0 tot 12 maanden");
  if (age === 1) return p("speelgoed-12-tot-18-maanden", "12 tot 18 maanden");
  if (age === 2) return p("speelgoed-18-maanden-tot-3-jaar", "1,5 tot 3 jaar");
  if (age === 3) return p("speelgoed-3-tot-4-jaar", "3 tot 4 jaar");
  if (age <= 5) return p("speelgoed-4-tot-6-jaar", "4 tot 6 jaar");
  if (age <= 7) return p("speelgoed-6-tot-8-jaar", "6 tot 8 jaar");
  if (age <= 9) return p("speelgoed-8-tot-10-jaar", "8 tot 10 jaar");
  if (age <= 11) return p("speelgoed-10-jaar-en-ouder", "10 jaar en ouder");
  if (age <= 15) return p("speelgoed-12-jaar-en-ouder", "12 jaar en ouder");
  if (age < ADULT) return p("speelgoed-16-jaar-en-ouder", "16 jaar en ouder");
  return p("speelgoed-voor-volwassenen", "spellen en puzzels voor volwassenen");
}

/** Zoekterm voor "meer bij bol" bij een leeftijd. */
export function bolAgeQuery(age: Age, who: Who = "iedereen"): string {
  const voor = who === "jongen" ? " jongen" : who === "meisje" ? " meisje" : "";
  if (age <= 0) return "speelgoed baby";
  if (age >= ADULT) return `cadeau${voor ? (who === "jongen" ? " man" : " vrouw") : ""}`;
  return `cadeau${voor} ${age} jaar`;
}

/**
 * Ideeën die passen bij leeftijd, voor wie en (optioneel) een interesse.
 * Ideeën voor de andere groep vallen weg; ideeën die echt bij deze groep passen komen eerst.
 * Daarna: hoe dichter de leeftijd bij het midden van het idee, hoe hoger.
 */
export function giftIdeas(age: Age, who: Who = "iedereen", interest: Interest | null = null): GiftIdea[] {
  const a = Math.max(MIN_AGE, Math.min(ADULT, Math.round(age)));
  return GIFT_IDEAS.map((idea, index) => ({ idea, index }))
    .filter(({ idea }) => a >= idea.min && a <= idea.max)
    .filter(({ idea }) => who === "iedereen" || !idea.who || idea.who === who)
    .filter(({ idea }) => !interest || idea.interest === interest)
    .map(({ idea, index }) => {
      const mid = (idea.min + idea.max) / 2;
      const spread = idea.max - idea.min;
      // Smalle leeftijdsband = specifieker idee; voor deze groep = extra punten.
      const score = (who !== "iedereen" && idea.who === who ? 3 : 0) - Math.abs(a - mid) / 4 - spread / 12;
      return { idea, index, score };
    })
    .sort((x, y) => y.score - x.score || x.index - y.index)
    .map(({ idea }) => idea);
}

/** Interesses die bij deze leeftijd minstens 2 ideeën hebben (andere chips tonen we niet). */
export function interestsFor(age: Age, who: Who = "iedereen"): { id: Interest; label: string }[] {
  const ideas = giftIdeas(age, who);
  return INTERESTS.filter((x) => ideas.filter((idea) => idea.interest === x.id).length >= 2);
}

/** Leeftijd uit een titel halen: "Verlanglijstje van Sem (6 jaar)" -> 6. */
export function ageFromText(text: string): Age | null {
  const m = text.match(/\b(\d{1,2})\s*(?:jaar|jr)\b/i);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= 99 ? Math.min(n, ADULT) : null;
}

/** Leeftijd uit een webadres-parameter ("6", "0" of "18"); ongeldig = null. */
export function parseAge(raw: string | null | undefined): Age | null {
  if (raw == null || !/^\d{1,2}$/.test(raw)) return null;
  const n = Number(raw);
  return n <= 99 ? Math.min(n, ADULT) : null;
}
