/**
 * "Welk feest past bij mij?": drie vragen, en een eenvoudige puntentelling
 * die een standaardfeest en een stijl voorstelt. Pure functies, dus te testen.
 */

export type Who = "kinderen" | "tieners" | "vrienden" | "familie" | "buren";
export type Size = "klein" | "middel" | "groot";
export type Vibe = "gezellig" | "uitbundig" | "chic" | "buiten" | "verkleden";

export interface FinderAnswers {
  who: Who;
  size: Size;
  vibe: Vibe;
}

export const QUESTIONS = [
  {
    key: "who",
    question: "Voor wie is het feest?",
    options: [
      { id: "kinderen", label: "Kinderen", emoji: "🧒" },
      { id: "tieners", label: "Tieners", emoji: "🎧" },
      { id: "vrienden", label: "Vrienden", emoji: "🥂" },
      { id: "familie", label: "Familie, alle leeftijden", emoji: "👨‍👩‍👧" },
      { id: "buren", label: "Buren of collega's", emoji: "🏘️" },
    ],
  },
  {
    key: "size",
    question: "Hoeveel gasten ongeveer?",
    options: [
      { id: "klein", label: "Klein, tot 15", emoji: "🪑" },
      { id: "middel", label: "Gemiddeld, 15 tot 50", emoji: "🍽️" },
      { id: "groot", label: "Groot, meer dan 50", emoji: "🎪" },
    ],
  },
  {
    key: "vibe",
    question: "Welke sfeer zoek je?",
    options: [
      { id: "gezellig", label: "Gezellig en ontspannen", emoji: "🕯️" },
      { id: "uitbundig", label: "Uitbundig, met dansen", emoji: "🪩" },
      { id: "chic", label: "Chic en stijlvol", emoji: "✨" },
      { id: "buiten", label: "Lekker buiten", emoji: "☀️" },
      { id: "verkleden", label: "Verkleden en thema", emoji: "🎭" },
    ],
  },
] as const;

interface Profile {
  who: Who[];
  size: Size[];
  vibe: Vibe[];
  /** Maanden (0-11) waarin dit feest extra goed past. */
  months?: number[];
  /** Feesten die je niet zomaar "kiest" (bijv. bruiloft) krijgen minder punten. */
  occasion?: boolean;
  /** Feestdag (Kerst, Sinterklaas…): alleen in het eigen seizoen, en nooit het enige voorstel. */
  holiday?: boolean;
}

const PROFILES: Record<string, Profile> = {
  zomerfeest: { who: ["vrienden", "familie", "buren"], size: ["middel", "groot"], vibe: ["buiten", "gezellig"], months: [5, 6, 7] },
  verjaardagsfeest: { who: ["vrienden", "familie"], size: ["klein", "middel"], vibe: ["gezellig", "uitbundig"] },
  kinderfeest: { who: ["kinderen"], size: ["klein", "middel"], vibe: ["gezellig", "uitbundig", "verkleden", "buiten"] },
  themafeest: { who: ["vrienden", "tieners"], size: ["middel", "groot"], vibe: ["verkleden", "uitbundig"], months: [9] },
  winterfeest: { who: ["vrienden", "familie"], size: ["klein", "middel"], vibe: ["gezellig"], months: [0, 1, 11] },
  "oud-en-nieuw": { who: ["vrienden", "familie"], size: ["klein", "middel"], vibe: ["gezellig", "uitbundig"], months: [11], holiday: true },
  kerstfeest: { who: ["familie", "vrienden", "buren"], size: ["klein", "middel"], vibe: ["gezellig", "chic"], months: [11], holiday: true },
  bruiloft: { who: ["familie", "vrienden"], size: ["groot"], vibe: ["chic"], occasion: true },
  babyshower: { who: ["vrienden", "familie"], size: ["klein"], vibe: ["gezellig"], occasion: true },
  jubileumfeest: { who: ["familie", "buren"], size: ["middel", "groot"], vibe: ["chic", "gezellig"], occasion: true },
  buurtfeest: { who: ["buren", "familie"], size: ["groot"], vibe: ["buiten", "gezellig"], months: [4, 5, 6, 7, 8] },
  koningsdag: { who: ["buren", "familie", "kinderen"], size: ["middel", "groot"], vibe: ["buiten", "uitbundig", "verkleden"], months: [3], holiday: true },
  voetbalfeest: { who: ["vrienden", "buren"], size: ["klein", "middel"], vibe: ["uitbundig"], months: [5, 6], holiday: true },
  sinterklaas: { who: ["familie", "kinderen"], size: ["klein"], vibe: ["gezellig", "verkleden"], months: [10, 11], holiday: true },
  carnaval: { who: ["vrienden", "tieners"], size: ["middel", "groot"], vibe: ["verkleden", "uitbundig"], months: [1, 2], holiday: true },
  valentijn: { who: ["vrienden"], size: ["klein"], vibe: ["gezellig", "chic"], months: [1], holiday: true },
  pasen: { who: ["familie", "kinderen"], size: ["klein", "middel"], vibe: ["gezellig"], months: [2, 3], holiday: true },
  genderreveal: { who: ["familie", "vrienden"], size: ["klein", "middel"], vibe: ["gezellig"], occasion: true },
  vrijgezellenfeest: { who: ["vrienden"], size: ["klein", "middel"], vibe: ["uitbundig", "verkleden"], occasion: true },
  afscheidsfeest: { who: ["buren", "vrienden"], size: ["middel"], vibe: ["gezellig", "chic"], occasion: true },
  housewarming: { who: ["vrienden", "familie", "buren"], size: ["klein", "middel"], vibe: ["gezellig"] },
  borrelavond: { who: ["vrienden", "buren", "familie"], size: ["klein", "middel"], vibe: ["gezellig"] },
  tienerfeest: { who: ["tieners"], size: ["middel"], vibe: ["uitbundig", "verkleden"] },
  communie: { who: ["familie", "kinderen"], size: ["middel"], vibe: ["chic", "gezellig"], occasion: true },
};

/**
 * Feestideeën die geen vast standaardfeest zijn (diner, borrel, spelletjesavond…).
 * De knop opent "Eigen feest maken" met het idee alvast ingevuld.
 */
export interface PartyIdea extends Profile {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  /** Omschrijving die in "Eigen feest maken" wordt ingevuld; {gasten} wordt het aantal. */
  prompt: string;
  styles: string[];
}

export const PARTY_IDEAS: PartyIdea[] = [
  { id: "diner", name: "Chic diner met vrienden", emoji: "🍽️", tagline: "Eén lange gedekte tafel, kaarslicht, goede wijn en een menu in gangen.", prompt: "Een chic diner aan één lange gedekte tafel voor {gasten} personen, met kaarslicht, wijn en een menu in drie gangen.", styles: ["goud-glamour", "klassiek", "zwart-wit", "romantisch"], who: ["vrienden", "familie"], size: ["klein", "middel"], vibe: ["chic", "gezellig"] },
  { id: "cocktailavond", name: "Cocktailavond", emoji: "🍸", tagline: "Een eigen cocktailbar met mooie glazen, hapjes en muziek op de achtergrond.", prompt: "Een stijlvolle cocktailavond voor {gasten} personen met een eigen cocktailbar, mocktails, borrelhapjes en loungemuziek.", styles: ["goud-glamour", "disco", "modern"], who: ["vrienden", "buren"], size: ["klein", "middel"], vibe: ["chic", "uitbundig"] },
  { id: "wijn-kaas", name: "Wijn- en kaasavond", emoji: "🧀", tagline: "Proeven en praten: een paar wijnen met bijpassende kazen en brood.", prompt: "Een wijn- en kaasavond voor {gasten} personen met vier wijnen om te proeven, een kaasplank, brood en noten.", styles: ["landelijk", "mediterraan", "klassiek"], who: ["vrienden", "familie", "buren"], size: ["klein"], vibe: ["chic", "gezellig"] },
  { id: "high-tea", name: "High tea", emoji: "🫖", tagline: "Etagères vol zoet en hartig, mooie kopjes en verse thee.", prompt: "Een high tea voor {gasten} personen met etagères, scones, sandwiches, taartjes en verschillende soorten thee.", styles: ["pastel", "romantisch", "vintage"], who: ["familie", "vrienden"], size: ["klein"], vibe: ["chic", "gezellig"] },
  { id: "gala", name: "Gala-avond", emoji: "🥂", tagline: "Iedereen op zijn mooist, bubbels bij binnenkomst en een dansvloer.", prompt: "Een gala-avond voor {gasten} personen met dresscode, champagne bij binnenkomst, een diner en daarna dansen.", styles: ["goud-glamour", "zwart-wit", "klassiek"], who: ["vrienden", "familie", "buren"], size: ["middel", "groot"], vibe: ["chic", "uitbundig"] },
  { id: "spelletjesavond", name: "Spelletjesavond", emoji: "🎲", tagline: "Bordspellen, kaartspellen en een pubquiz, met chips en drankjes binnen handbereik.", prompt: "Een gezellige spelletjesavond voor {gasten} personen met bordspellen, kaartspellen, een kleine quiz, snacks en drankjes.", styles: ["kleurrijk", "scandinavisch", "landelijk"], who: ["vrienden", "familie", "tieners"], size: ["klein"], vibe: ["gezellig"] },
  { id: "borrel", name: "Gezellige borrel", emoji: "🍻", tagline: "Bittergarnituur, een goed glas en vooral veel bijpraten.", prompt: "Een gezellige borrel voor {gasten} personen met bittergarnituur, een borrelplank, bier, wijn en fris.", styles: ["landelijk", "industrieel", "modern"], who: ["vrienden", "buren", "familie"], size: ["klein", "middel"], vibe: ["gezellig"] },
  { id: "zomeravond", name: "Zwoele zomeravond", emoji: "🌅", tagline: "Lichtjes in de tuin, lounge-muziek, cocktails en lekker lang buiten zitten.", prompt: "Een zwoele zomeravond in de tuin voor {gasten} personen met lichtsnoeren, een loungehoek, cocktails, tapas en muziek.", styles: ["ibiza", "mediterraan", "bohemian"], who: ["vrienden", "familie"], size: ["klein", "middel"], vibe: ["buiten", "chic", "gezellig"], months: [5, 6, 7] },
  { id: "bbq", name: "Barbecue in de tuin", emoji: "🍖", tagline: "Vuur aan, salades op tafel en iedereen schuift aan.", prompt: "Een barbecue in de tuin voor {gasten} personen met vlees, vega, salades, stokbrood en koele drankjes.", styles: ["landelijk", "botanisch", "kleurrijk"], who: ["vrienden", "familie", "buren"], size: ["klein", "middel"], vibe: ["buiten", "gezellig"], months: [4, 5, 6, 7, 8] },
  { id: "picknick", name: "Picknick in het park", emoji: "🧺", tagline: "Kleden, manden vol lekkers en spelletjes in het gras.", prompt: "Een picknick in het park voor {gasten} personen met kleden, picknickmanden, buitenspellen en koele drankjes.", styles: ["botanisch", "landelijk", "pastel"], who: ["familie", "vrienden", "kinderen"], size: ["klein", "middel"], vibe: ["buiten", "gezellig"], months: [4, 5, 6, 7, 8] },
  { id: "kampvuur", name: "Kampvuuravond", emoji: "🔥", tagline: "Een vuurkorf, dekens, marshmallows en verhalen tot laat.", prompt: "Een kampvuuravond buiten voor {gasten} personen met een vuurkorf, dekens, marshmallows, warme drankjes en een gitaar.", styles: ["landelijk", "avontuur", "bohemian"], who: ["vrienden", "familie", "tieners"], size: ["klein", "middel"], vibe: ["buiten", "gezellig"] },
  { id: "pubquiz", name: "Pubquizavond", emoji: "❓", tagline: "Teams, een quizmaster, prijzen en natuurlijk een borrel.", prompt: "Een pubquizavond voor {gasten} personen in teams, met een quizmaster, rondes over muziek en weetjes, prijsjes en een borrel.", styles: ["industrieel", "kleurrijk", "modern"], who: ["vrienden", "buren", "familie"], size: ["middel"], vibe: ["uitbundig", "gezellig"] },
  { id: "karaoke", name: "Karaoke-avond", emoji: "🎤", tagline: "Microfoon erbij en iedereen zingt mee, vals mag.", prompt: "Een karaoke-avond voor {gasten} personen met een karaokeset, een lijst met meezingers, snacks en drankjes.", styles: ["disco", "neon", "kleurrijk"], who: ["vrienden", "tieners", "familie"], size: ["klein", "middel"], vibe: ["uitbundig"] },
  { id: "dansfeest", name: "Dansfeest met DJ", emoji: "🪩", tagline: "Lichten uit, discobal aan en dansen tot je voeten pijn doen.", prompt: "Een dansfeest voor {gasten} personen met een DJ, discoverlichting, een dansvloer en een bar.", styles: ["disco", "neon", "ibiza"], who: ["vrienden", "tieners"], size: ["middel", "groot"], vibe: ["uitbundig"] },
  { id: "silent-disco", name: "Silent disco", emoji: "🎧", tagline: "Koptelefoons op, drie kanalen muziek, geen last voor de buren.", prompt: "Een silent disco voor {gasten} personen met koptelefoons, drie muziekkanalen, lichteffecten en snacks.", styles: ["neon", "disco"], who: ["tieners", "vrienden", "buren"], size: ["middel", "groot"], vibe: ["uitbundig"] },
  { id: "fout-feest", name: "Fout feest", emoji: "🕺", tagline: "De foutste outfits, de foutste muziek en een prijs voor de winnaar.", prompt: "Een fout feest voor {gasten} personen met foute outfits, foute meezingers, een fotowand en een prijs voor de foutste outfit.", styles: ["kleurrijk", "neon", "disco"], who: ["vrienden", "tieners"], size: ["middel", "groot"], vibe: ["verkleden", "uitbundig"] },
  { id: "moordspel", name: "Moordspel-diner", emoji: "🕵️", tagline: "Iedereen speelt een rol en tijdens het diner zoek je samen de dader.", prompt: "Een moordspel-diner (murder mystery) voor {gasten} personen in jaren-20-stijl, met rollen, verkleedkleding, aanwijzingen en een diner.", styles: ["goud-glamour", "vintage", "zwart-wit"], who: ["vrienden", "familie"], size: ["klein"], vibe: ["verkleden", "chic"] },
  { id: "gatsby", name: "Gatsby-feest", emoji: "🎩", tagline: "Jaren 20: veren, parels, pakken met bretels en bubbels.", prompt: "Een Gatsby-feest in jaren-20-stijl voor {gasten} personen met dresscode, champagne, swingmuziek en een fotowand.", styles: ["goud-glamour", "zwart-wit", "vintage"], who: ["vrienden", "familie"], size: ["middel", "groot"], vibe: ["verkleden", "chic"] },
  { id: "filmavond", name: "Filmavond", emoji: "🍿", tagline: "Beamer of grote tv, kussens op de grond en een popcornbar.", prompt: "Een filmavond voor {gasten} personen met een beamer, kussens en dekens, een popcornbar en snoep.", styles: ["kleurrijk", "scandinavisch"], who: ["kinderen", "tieners", "vrienden", "familie"], size: ["klein"], vibe: ["gezellig"] },
  { id: "logeerfeest", name: "Logeerfeestje", emoji: "⛺", tagline: "Slaapzakken, een tentje binnen, een film en een middernachtsnack.", prompt: "Een logeerfeestje voor {gasten} kinderen met slaapzakken, een tentje binnen, een film, spelletjes en een ontbijt.", styles: ["sprookje", "pastel", "avontuur"], who: ["kinderen", "tieners"], size: ["klein"], vibe: ["gezellig", "verkleden"] },
  { id: "speurtocht", name: "Speurtocht of vossenjacht", emoji: "🗺️", tagline: "Opdrachten, aanwijzingen en een schat aan het eind.", prompt: "Een speurtocht buiten voor {gasten} kinderen met opdrachten, aanwijzingen, een schatkist en limonade.", styles: ["avontuur", "kleurrijk"], who: ["kinderen", "familie"], size: ["klein", "middel"], vibe: ["buiten", "uitbundig"] },
  { id: "brunch", name: "Uitgebreide brunch", emoji: "🥐", tagline: "Croissants, eieren, vers fruit en koffie, lekker op je gemak.", prompt: "Een uitgebreide brunch voor {gasten} personen met croissants, eieren, fruit, pannenkoeken, verse jus en koffie.", styles: ["scandinavisch", "botanisch", "pastel"], who: ["familie", "vrienden"], size: ["klein", "middel"], vibe: ["gezellig"] },
  { id: "buurtborrel", name: "Buurtborrel op straat", emoji: "🏘️", tagline: "Tafels op straat, iedereen neemt iets mee en de kinderen spelen buiten.", prompt: "Een buurtborrel op straat voor {gasten} personen waar iedereen iets meeneemt, met statafels, drankjes en spelletjes voor kinderen.", styles: ["kleurrijk", "landelijk"], who: ["buren"], size: ["middel", "groot"], vibe: ["gezellig", "buiten"] },
  { id: "workshop", name: "Workshopavond", emoji: "🎨", tagline: "Samen iets maken: schilderen, bloemschikken of cocktails shaken.", prompt: "Een workshopavond voor {gasten} personen, bijvoorbeeld schilderen of bloemschikken, met een borrel en hapjes.", styles: ["botanisch", "bohemian", "kleurrijk"], who: ["vrienden", "buren", "familie"], size: ["klein"], vibe: ["gezellig", "chic"] },
];

const GUESTS: Record<Size, number> = { klein: 12, middel: 30, groot: 70 };

/** Stijlen per sfeer, de beste eerst. */
const VIBE_STYLES: Record<Vibe, string[]> = {
  gezellig: ["landelijk", "bohemian", "scandinavisch", "botanisch", "winterwonderland", "pastel"],
  uitbundig: ["disco", "neon", "kleurrijk", "ibiza", "tropical"],
  chic: ["goud-glamour", "klassiek", "zwart-wit", "romantisch", "modern"],
  buiten: ["ibiza", "tropical", "mediterraan", "landelijk", "botanisch"],
  verkleden: ["kleurrijk", "sprookje", "avontuur", "disco", "neon", "oranje"],
};

export interface FinderResult {
  kind: "feest" | "idee";
  /** Slug van het standaardfeest of id van het idee. */
  id: string;
  style: string;
  score: number;
  /** Alleen bij een idee: naar "Eigen feest maken" met het idee ingevuld. */
  href?: string;
}

function scoreOf(p: Profile, a: FinderAnswers, month: number): number {
  let score = 0;
  if (p.who.includes(a.who)) score += p.who.length === 1 ? 6 : 4;
  if (p.vibe.includes(a.vibe)) score += p.vibe[0] === a.vibe ? 4 : 3;
  if (p.size.includes(a.size)) score += 2;
  if (p.months) score += p.months.includes(month) ? 1 : -1;
  if (p.holiday && !p.months?.includes(month)) score -= 6;
  if (p.occasion) score -= 2;
  // Kinderen en tieners horen echt bij hun eigen feest.
  if ((a.who === "kinderen" || a.who === "tieners") && !p.who.includes(a.who)) score -= 4;
  return score;
}

/**
 * Geeft de vier best passende voorstellen: standaardfeesten én losse feestideeën (diner,
 * borrel, spelletjesavond…), elk met een stijl. Hoogstens één feestdag, en die staat nooit bovenaan.
 */
export function findParties(a: FinderAnswers, partyStyles: Record<string, string[]>, month = new Date().getMonth(), count = 4): FinderResult[] {
  const pickStyle = (styles: string[]) => VIBE_STYLES[a.vibe].find((s) => styles.includes(s)) ?? styles[0] ?? VIBE_STYLES[a.vibe][0];
  const parties = Object.entries(PROFILES)
    .filter(([slug]) => slug in partyStyles)
    .map(([slug, p]) => ({ r: { kind: "feest" as const, id: slug, style: pickStyle(partyStyles[slug] ?? []), score: scoreOf(p, a, month) }, holiday: !!p.holiday, fits: p.vibe.includes(a.vibe) && p.who.includes(a.who) }));
  const ideas = PARTY_IDEAS.map((i) => ({
    r: {
      kind: "idee" as const,
      id: i.id,
      style: pickStyle(i.styles),
      score: scoreOf(i, a, month),
      href: `/eigen-feest?idee=${encodeURIComponent(i.prompt.replace("{gasten}", String(GUESTS[a.size])))}&stijl=${pickStyle(i.styles)}`,
    },
    holiday: false,
    fits: true,
  }));
  // Bij gelijke stand gaan ideeën voor, omdat die specifieker zijn dan een algemeen feest.
  const all = [...ideas, ...parties].sort((x, y) => y.r.score - x.r.score);

  const out: FinderResult[] = [];
  let holiday: FinderResult | null = null;
  for (const x of all) {
    if (out.length >= count) break;
    if (x.holiday) {
      if (!holiday && x.fits && x.r.score > 0) holiday = x.r;
      continue;
    }
    out.push(x.r);
  }
  if (holiday && holiday.score >= (out[count - 1]?.score ?? -Infinity)) out.splice(Math.min(1, out.length), 0, holiday);
  return out.slice(0, count);
}
