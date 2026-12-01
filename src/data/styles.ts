/**
 * Feeststijlen. Een gekozen stijl bepaalt:
 * - de kleuraccenten van de planning,
 * - de inspiratiefoto's (Unsplash, vrije licentie),
 * - extra decoratie-aanbevelingen (articles),
 * - het zoekwoord waarmee we bij webshops zoeken (searchWord).
 */
export interface PartyStyle {
  id: string;
  name: string;
  tagline: string;
  description: string;
  /** Vier kleuren: achtergrond, licht accent, hoofdaccent, donker. */
  palette: [string, string, string, string];
  photos: { id: string; alt: string }[];
  /** Decoratie- en sfeerartikelen die bij deze stijl horen. */
  articles: string[];
  /** Toevoeging aan webshop-zoekopdrachten voor decoratie (bijv. "boho"). */
  searchWord: string;
  keywords: string[];
}

export const unsplash = (id: string, w = 1200, h?: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=70`;

export const STYLES: PartyStyle[] = [
  {
    id: "ibiza",
    name: "Ibiza",
    tagline: "Wit, naturel en zonsondergang",
    description: "Witte stoffen, rotan, pampas en warme lichtjes. Ontspannen loungen met een zonsondergang-gevoel en een goede beat.",
    palette: ["#FBF6EE", "#EAD9C0", "#C8915F", "#3E352D"],
    photos: [
      { id: "photo-1611244806964-91d204d4a2a7", alt: "Feest bij zonsondergang" },
      { id: "photo-1737625775633-51de3f0c10cc", alt: "Witte loungebank op het strand" },
      { id: "photo-1620319112827-07b5a17e70b5", alt: "Witte parasol aan het water" },
    ],
    articles: ["loungeset", "lichtsnoer", "lampionnen", "led-kaarsen", "droogbloemen"],
    searchWord: "ibiza",
    keywords: ["ibiza", "strand", "beach", "lounge", "wit"],
  },
  {
    id: "bohemian",
    name: "Bohemian",
    tagline: "Pampas, macramé en zachte tinten",
    description: "Natuurlijke materialen, pampasgras, macramé, kussens op de grond en veel kaarslicht. Warm, speels en ongedwongen.",
    palette: ["#F7F0E6", "#E4CDB0", "#B5794B", "#4A3A2C"],
    photos: [
      { id: "photo-1768594238792-95da17eb1fd2", alt: "Bohemian feesttafels met gedrapeerde stoffen" },
      { id: "photo-1761157996785-b5b4f42eab2a", alt: "Rieten lampen buiten" },
      { id: "photo-1780337092739-af81fdabf5ca", alt: "Pad met pampasgras" },
    ],
    articles: ["droogbloemen", "waxinelichtjes", "lampionnen", "loungeset", "tafelloper"],
    searchWord: "boho",
    keywords: ["boho", "bohemian", "pampas", "macrame", "hippie"],
  },
  {
    id: "tropical",
    name: "Tropical",
    tagline: "Kleur, palmbladeren en ananassen",
    description: "Felle kleuren, palmbladeren, ananassen en bloemenkransen. Vrolijk en zomers, ideaal voor buiten.",
    palette: ["#F2FBF4", "#BDE7C9", "#E0754A", "#1F4D3A"],
    photos: [
      { id: "photo-1496843916299-590492c751f4", alt: "Ananassen als feestdecoratie" },
      { id: "photo-1790699592675-5390f1a66127", alt: "Ballonnenboog op het gras" },
      { id: "photo-1778659924442-3680bb072b30", alt: "Ligbedden onder palmbomen" },
    ],
    articles: ["zomerdecoratie", "ballonnenboog", "mocktails", "lampionnen", "slinger-vlaggetjes"],
    searchWord: "tropisch",
    keywords: ["tropisch", "tropical", "hawaii", "luau", "ananas"],
  },
  {
    id: "modern",
    name: "Modern",
    tagline: "Strak, rustig en stijlvol",
    description: "Wit en zwart met één accentkleur, strakke lijnen, minimalistische bloemstukken en sfeervolle kaarsen.",
    palette: ["#F7F7F5", "#DCDAD5", "#8C8A84", "#232323"],
    photos: [
      { id: "photo-1562050344-f7ad946cee35", alt: "Lange gedekte tafel met kaarsen" },
      { id: "photo-1543209731-86f712718a40", alt: "Eettafel met bloemen" },
      { id: "photo-1473973916745-60839aebf06b", alt: "Witte bloemen op tafel" },
    ],
    articles: ["led-kaarsen", "tafelkleed", "statafel", "bloemstuk"],
    searchWord: "modern",
    keywords: ["modern", "minimalistisch", "strak", "zwart wit"],
  },
  {
    id: "klassiek",
    name: "Klassiek",
    tagline: "Wit linnen, kristal en kaarslicht",
    description: "Gedekte tafels met wit linnen, kristallen glazen, verse bloemen en kaarsen. Tijdloos en feestelijk.",
    palette: ["#FBF9F4", "#E9E1D2", "#A88A57", "#2D2A26"],
    photos: [
      { id: "photo-1536392706976-e486e2ba97af", alt: "Lange dinertafel met bloemen" },
      { id: "photo-1586718520704-f7f9db04b8c0", alt: "Gedekte tafel met kristallen glazen" },
      { id: "photo-1677768061409-3d4fbd0250d1", alt: "Formeel gedekte tafel" },
    ],
    articles: ["tafelkleed", "bloemstuk", "waxinelichtjes", "tafelnaamkaartjes", "glazen-huur"],
    searchWord: "klassiek",
    keywords: ["klassiek", "elegant", "chic", "gala"],
  },
  {
    id: "industrieel",
    name: "Industrieel",
    tagline: "Baksteen, staal en lampjes",
    description: "Ruwe materialen, metalen stoelen, kale peertjes en hout. Stoer en sfeervol, perfect in een loods of schuur.",
    palette: ["#F3F1EE", "#CFC6BB", "#9A5B3A", "#2B2725"],
    photos: [
      { id: "photo-1791290514662-0fb317db9c38", alt: "Bakstenen pilaar met papieren lampionnen" },
      { id: "photo-1680745840784-318be3708374", alt: "Zaal met metalen stoelen" },
      { id: "photo-1776090188612-a2dab458ce14", alt: "Industriële hal met zonlicht" },
    ],
    articles: ["lichtsnoer", "statafel", "bar-meubel", "bouwlamp"],
    searchWord: "industrieel",
    keywords: ["industrieel", "loods", "fabriek", "stoer"],
  },
  {
    id: "landelijk",
    name: "Landelijk",
    tagline: "Hout, groen en lange tafels",
    description: "Houten tafels, veldbloemen, jute en lichtsnoeren in de schuur of boomgaard. Gezellig en ongedwongen.",
    palette: ["#F7F4EC", "#DCD5BE", "#7E8A55", "#33362A"],
    photos: [
      { id: "photo-1588963200960-44cf8e2b6fed", alt: "Schuur met lichtjes en gedekte tafels" },
      { id: "photo-1768594266719-ab1569870a1f", alt: "Landelijke tafel met planten" },
      { id: "photo-1771211908285-2ec8925f37d3", alt: "Houten schuur met boog en lichtsnoeren" },
    ],
    articles: ["tafelloper", "lichtsnoer", "biertafelset", "droogbloemen", "slinger-vlaggetjes"],
    searchWord: "landelijk",
    keywords: ["landelijk", "rustiek", "schuur", "boerderij", "rustic"],
  },
];

export const styleById = (id: string | null | undefined) => STYLES.find((s) => s.id === id) ?? null;

/** Zoek een stijl op basis van vrije tekst (bijv. "boho tuinfeest"). */
export function styleFromText(text: string): PartyStyle | null {
  const t = text.toLowerCase();
  return STYLES.find((s) => s.id === t || s.keywords.some((k) => t.includes(k))) ?? null;
}

/** Hero-foto voor de homepage. */
export const HERO_PHOTO = { id: "photo-1781184307914-00ea8c9b3f6f", alt: "Gedekte buitentafel met kaarsen en bloemen" };
