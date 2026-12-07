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
  /** Patroon voor de geïllustreerde weergave als er (nog) geen foto's zijn. */
  motif?: StyleMotif;
}

export type StyleMotif = "dots" | "stripes" | "waves" | "confetti" | "stars" | "leaves" | "diamonds" | "arches";

export const unsplash = (id: string, w = 1200, h?: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=70`;

/**
 * srcset voor een Unsplash-foto, zodat een telefoon een kleine versie laadt in plaats van de grote.
 * Werkt op elke Unsplash-URL met een w=-parameter; andere URL's krijgen geen srcset.
 */
export function unsplashSrcSet(url: string, widths = [320, 480, 640, 800, 1200, 1600, 2000]): string | undefined {
  if (!/^https:\/\/images\.unsplash\.com\/.*[?&]w=\d+/.test(url)) return undefined;
  return widths.map((w) => `${url.replace(/([?&])w=\d+/, `$1w=${w}`).replace(/([?&])h=\d+/, "")} ${w}w`).join(", ");
}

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
    keywords: ["modern", "minimalistisch", "strak"],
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
  /* ---- Stijlen zonder foto: geïllustreerd met kleurenpalet en patroon ---- */
  {
    id: "goud-glamour",
    name: "Goud & glamour",
    tagline: "Zwart, goud en bubbels",
    description: "Diep zwart met gouden accenten, glitter, kaarslicht en een glas bubbels. Chic voor een kroonjaar, oud en nieuw of een gala.",
    palette: ["#F6F1E7", "#E5C98A", "#B8892E", "#1C1A17"],
    photos: [
      { id: "photo-1608935405374-223bbea5d535", alt: "Goudglitter met lichtpuntjes" },
      { id: "photo-1771420701626-3be8b383d22f", alt: "Gouden lichtjes" },
      { id: "photo-1623638309606-e587fda3fb49", alt: "Gouden sterretjesconfetti" },
    ],
    motif: "stars",
    articles: ["lichtgordijn", "waxinelichtjes", "confetti", "tafeldecoratie-set", "fotowand"],
    searchWord: "goud",
    keywords: ["goud", "glamour", "glitter", "gala", "chic", "black tie", "oud en nieuw"],
  },
  {
    id: "pastel",
    name: "Pastel",
    tagline: "Zacht roze, mint en lila",
    description: "Lichte pasteltinten, ballonnen in zachte kleuren en een luchtige tafel. Lief voor een babyshower, communie of kinderfeest.",
    palette: ["#FBF5F7", "#F4D3DE", "#B48BC7", "#4B3F55"],
    photos: [
      { id: "photo-1554719956-5c151ab80680", alt: "Lichtblauwe ballonnen tegen een witte muur" },
      { id: "photo-1604668915840-580c30026e5f", alt: "Gele en witte ballonnen op tafel" },
      { id: "photo-1572355286138-8dae8e7ba20d", alt: "Groene en witte ballonnen" },
    ],
    motif: "dots",
    articles: ["ballonnen-mix", "ballonnenboog", "tafeldecoratie-set", "slinger-vlaggetjes", "droogbloemen"],
    searchWord: "pastel",
    keywords: ["pastel", "lila", "mint", "zacht roze", "lief"],
  },
  {
    id: "kleurrijk",
    name: "Kleurrijk & vrolijk",
    tagline: "Alle kleuren van de regenboog",
    description: "Felle kleuren, confetti, slingers en ballonnen in alle tinten. Vrolijk en uitbundig, perfect voor kinderen en verjaardagen.",
    palette: ["#FFF8EC", "#FFD166", "#EF476F", "#26547C"],
    photos: [
      { id: "photo-1584890132374-d69d5d01483e", alt: "Kleurige confetti tegen de lucht" },
      { id: "photo-1559456474-507a0d806eb7", alt: "Gekleurde confetti op de vloer" },
      { id: "photo-1757381133477-306ae6ccc640", alt: "Bos kleurige ballonnen" },
    ],
    motif: "confetti",
    articles: ["ballonnen-mix", "confetti", "slinger-vlaggetjes", "slinger-letters", "kinderdecoratie"],
    searchWord: "regenboog",
    keywords: ["kleurrijk", "regenboog", "vrolijk", "kleurig", "felle kleuren", "rainbow"],
  },
  {
    id: "scandinavisch",
    name: "Scandinavisch",
    tagline: "Licht hout, wit en rust",
    description: "Weinig maar mooi: licht hout, linnen, wit servies, een takje groen en veel kaarsen. Hygge in een feestjasje.",
    palette: ["#F7F6F2", "#DCD6CB", "#8A9A8B", "#2F3437"],
    photos: [
      { id: "photo-1772797583328-f83bc3f94f80", alt: "Lichte woonkamer met hout" },
      { id: "photo-1763279934323-edb3735f6a6e", alt: "Lichte fauteuil op een houten vloer" },
      { id: "photo-1641910532059-ad684fd3049c", alt: "Woonkamer met open haard" },
    ],
    motif: "stripes",
    articles: ["tafelloper", "waxinelichtjes", "led-kaarsen", "droogbloemen", "bloemstuk"],
    searchWord: "scandinavisch",
    keywords: ["scandinavisch", "scandi", "hygge", "nordic"],
  },
  {
    id: "romantisch",
    name: "Romantisch",
    tagline: "Rozen, kaarslicht en oudroze",
    description: "Oudroze en crème, veel bloemen, kanten tafelkleden en zacht kaarslicht. Mooi voor een bruiloft, jubileum of Valentijn.",
    palette: ["#FBF4F2", "#EBC6C4", "#B5646E", "#4A2C31"],
    photos: [
      { id: "photo-1529516222410-a269d812f320", alt: "Witte rozen met waxinelichtjes" },
      { id: "photo-1608932586266-c627cb9e5e9d", alt: "Brandende kaarsen op tafel" },
      { id: "photo-1606380588787-8df71f764c00", alt: "Witte kaarsen op een ronde tafel" },
    ],
    motif: "arches",
    articles: ["bloemstuk", "waxinelichtjes", "tafelloper", "lichtgordijn", "tafelnaamkaartjes"],
    searchWord: "romantisch",
    keywords: ["romantisch", "rozen", "valentijn", "oudroze", "liefde"],
  },
  {
    id: "vintage",
    name: "Vintage",
    tagline: "Kant, oude vazen en jaren-50-charme",
    description: "Verschillende oude vaasjes, kanten kleedjes, bloemetjesservies en een platenspeler. Gezellig, persoonlijk en een beetje nostalgisch.",
    palette: ["#F8F1E4", "#E3C9A1", "#9C6B4E", "#3F3128"],
    photos: [
      { id: "photo-1607503917256-87c4d85108e5", alt: "Witte theepot met kopje en schotel" },
      { id: "photo-1518225197792-0b2ec38b3212", alt: "Theeservies met etagère" },
      { id: "photo-1759530539989-79b011a7c7a1", alt: "Tafel met thee en gebak" },
    ],
    motif: "diamonds",
    articles: ["tafelloper", "bloemstuk", "slinger-vlaggetjes", "fotocollage", "waxinelichtjes"],
    searchWord: "vintage",
    keywords: ["vintage", "retro servies", "brocante", "nostalgisch", "jaren 50"],
  },
  {
    id: "botanisch",
    name: "Botanisch",
    tagline: "Groen, groen en nog meer groen",
    description: "Eucalyptus, varens en hangende planten, gecombineerd met naturel tinten en houten details. Fris en natuurlijk, binnen én buiten.",
    palette: ["#F2F5EE", "#C5D6B8", "#5B8A5A", "#22352A"],
    photos: [
      { id: "photo-1547516508-e910d368d995", alt: "Groene plant op tafel" },
      { id: "photo-1545165375-cd72448d40c7", alt: "Plant in pot op een witte tafel" },
      { id: "photo-1507392671925-cbcf789b478d", alt: "Vetplantje op tafel" },
    ],
    motif: "leaves",
    articles: ["droogbloemen", "bloemstuk", "lichtsnoer", "tafelloper", "solar-lantaarns"],
    searchWord: "botanisch",
    keywords: ["botanisch", "groen", "planten", "jungle", "eucalyptus", "natuur"],
  },
  {
    id: "mediterraan",
    name: "Mediterraan",
    tagline: "Citroenen, olijven en terracotta",
    description: "Terracotta, blauwe tegelmotieven, citroenen op tafel en olijftakken. Een lange tafel in de zon met tapas en wijn.",
    palette: ["#FBF6EA", "#F3D77A", "#C8673E", "#1F4E79"],
    photos: [
      { id: "photo-1586718520704-f7f9db04b8c0", alt: "Gedekte tafel met citroenen in de zon" },
      { id: "photo-1747997035696-4dcb6867b7d3", alt: "Gedekte tafel met olijfolie" },
      { id: "photo-1498503182468-3b51cbb6cb24", alt: "Tafel buiten aan het water" },
    ],
    motif: "waves",
    articles: ["tafelloper", "lichtsnoer", "lampionnen", "bloemstuk", "biertafelset"],
    searchWord: "mediterraan",
    keywords: ["mediterraan", "italiaans", "grieks", "spaans", "tapas", "citroen", "toscane"],
  },
  {
    id: "disco",
    name: "Disco & retro",
    tagline: "Discobal, glitter en jaren 70",
    description: "Een draaiende discobal, glitterfolie, felle kleuren en de beste hits van toen. Iedereen de dansvloer op.",
    palette: ["#F5F0FA", "#F2B5D4", "#8E44AD", "#1B1033"],
    photos: [
      { id: "photo-1517263904808-5dc91e3e7044", alt: "Hangende discobollen" },
      { id: "photo-1560987617-6de57e3d0574", alt: "Zilveren discobollen" },
      { id: "photo-1617298748161-f59f6096f130", alt: "Glimmende discobollen" },
    ],
    motif: "stars",
    articles: ["discolamp", "lichtgordijn", "verkleedkist", "fotowand", "confetti"],
    searchWord: "disco",
    keywords: ["disco", "jaren 70", "70s", "discobal", "glitter party", "retro"],
  },
  {
    id: "neon",
    name: "Neon & glow",
    tagline: "Felle kleuren die oplichten in het donker",
    description: "Blacklight, glowsticks en neonkleuren. Een knaller voor tieners en dansfeesten.",
    palette: ["#14121F", "#39FF14", "#FF2E97", "#00E5FF"],
    photos: [
      { id: "photo-1766258959691-3aea033fda2c", alt: "Gekleurde neonbuizen in het donker" },
      { id: "photo-1550218585-5a4e6bc59ebb", alt: "Roze en blauw neonlicht" },
      { id: "photo-1558043279-a860bfe6d3b5", alt: "Muren in blacklight" },
    ],
    motif: "confetti",
    articles: ["discolamp", "lichtgordijn", "fotowand", "verkleedkist"],
    searchWord: "neon",
    keywords: ["neon", "glow", "blacklight", "glow in the dark", "uv"],
  },
  {
    id: "zwart-wit",
    name: "Zwart-wit",
    tagline: "Strak, grafisch en tijdloos",
    description: "Alleen zwart en wit, met één accentkleur als je wilt. Strakke lijnen, grafische patronen en een stijlvolle tafel.",
    palette: ["#FFFFFF", "#D9D9D9", "#3A3A3A", "#0D0D0D"],
    photos: [
      { id: "photo-1559051668-934cd674493c", alt: "Zwarte tafel bij een witte muur" },
      { id: "photo-1678640078482-1e4cadcef298", alt: "Zwarte tafel met fruitschaal" },
      { id: "photo-1671989600413-a23277d77eb6", alt: "Witte tafel in zwart-wit" },
    ],
    motif: "stripes",
    articles: ["tafelloper", "waxinelichtjes", "ballonnen-mix", "fotowand", "tafeldecoratie-set"],
    searchWord: "zwart wit",
    keywords: ["zwart-wit", "zwart wit", "zwart en wit", "monochroom", "black and white"],
  },
  {
    id: "winterwonderland",
    name: "Winter wonderland",
    tagline: "Zilver, wit en ijsblauw",
    description: "Witte takken, zilveren accenten, sneeuwvlokken en veel lichtjes. Sprookjesachtig voor een winter- of kerstfeest.",
    palette: ["#F4F8FB", "#CFE0EC", "#7C9DB8", "#1E3347"],
    photos: [
      { id: "photo-1763463608554-1a1d7ec7147b", alt: "Feestelijke tafel met lichtjes" },
      { id: "photo-1547127764-983c99e296e7", alt: "Lantaarn in de sneeuw" },
      { id: "photo-1672148361630-b782a796be8f", alt: "Besneeuwde heuvel bij nacht" },
    ],
    motif: "stars",
    articles: ["winterdecoratie", "lichtgordijn", "led-kaarsen", "kerstverlichting", "tafeldecoratie-set"],
    searchWord: "winter wonderland",
    keywords: ["winter wonderland", "ijsblauw", "zilver", "sneeuw", "ijskoningin", "frozen"],
  },
  {
    id: "sprookje",
    name: "Sprookjesachtig",
    tagline: "Prinsessen, ridders en glitters",
    description: "Kroontjes, kastelen, glitters en zachte tule. Voor een kinderfeest waar iedereen even koning of prinses is.",
    palette: ["#FDF5FA", "#F7C8E0", "#A05BB5", "#3A2152"],
    photos: [
      { id: "photo-1573689705959-7786e029b31e", alt: "Boom met lichtjes in het bos" },
      { id: "photo-1685900248664-51810e04e3e5", alt: "Sprookjestuintje met huisje" },
      { id: "photo-1772550018820-7172a04e9c2e", alt: "Fonkelende lichtjes" },
    ],
    motif: "arches",
    articles: ["kinderdecoratie", "ballonnen-mix", "verkleedkist", "slinger-vlaggetjes", "confetti"],
    searchWord: "prinses",
    keywords: ["sprookje", "sprookjes", "prinses", "ridder", "kasteel", "eenhoorn", "unicorn"],
  },
  {
    id: "avontuur",
    name: "Avontuur",
    tagline: "Jungle, piraten en ontdekkingsreizen",
    description: "Schatkaarten, verrekijkers, jungleblad en touw. Voor een kinderfeest vol speurtochten en stoere opdrachten.",
    palette: ["#F6F2E4", "#D9C58F", "#3F7D4E", "#2B2A1F"],
    photos: [
      { id: "photo-1788072746232-f78ac4753774", alt: "Tent aan een bergmeer" },
      { id: "photo-1631635589499-afd87d52bf64", alt: "Tent in het bos bij zonsondergang" },
      { id: "photo-1504851149312-7a075b496cc7", alt: "Kampvuur tussen de bomen" },
    ],
    motif: "leaves",
    articles: ["kinderdecoratie", "slinger-vlaggetjes", "verkleedkist", "speurtocht", "lampionnen"],
    searchWord: "jungle",
    keywords: ["avontuur", "piraten", "piraat", "safari", "dino", "dinosaurus", "ontdekking", "schatzoeken"],
  },
  {
    id: "oranje",
    name: "Oranje",
    tagline: "Rood-wit-blauw met veel oranje",
    description: "Oranje vlaggetjes, rood-wit-blauwe slingers en kroontjes. Voor Koningsdag, het EK of WK en elke gezellige Hollandse avond.",
    palette: ["#FFF6EC", "#FDBA74", "#EA580C", "#1E3A8A"],
    photos: [
      { id: "photo-1778231790434-e893eee0cb40", alt: "Nederlandse vlaggetjes aan een gevel" },
      { id: "photo-1721751081993-70d0f67bb6a2", alt: "Straat met vlaggen uit de ramen" },
      { id: "photo-1745954777233-93bf85ab7488", alt: "Oranje hoeden en sjaals" },
    ],
    motif: "stripes",
    articles: ["oranje-decoratie", "slinger-vlaggetjes", "ballonnen-mix"],
    searchWord: "oranje",
    keywords: ["oranje", "koningsdag", "hollands", "rood wit blauw", "nederland"],
  },
];

export const styleById = (id: string | null | undefined) => STYLES.find((s) => s.id === id) ?? null;

/** Zoek een stijl op basis van vrije tekst (bijv. "boho tuinfeest"). */
export function styleFromText(text: string): PartyStyle | null {
  const t = text.toLowerCase().trim();
  const exact = STYLES.find((s) => s.id === t || s.name.toLowerCase() === t);
  if (exact) return exact;
  // Langste passende trefwoord wint, zodat "zwart wit" niet als "wit" (Ibiza) wordt gelezen.
  let best: { style: PartyStyle; len: number } | null = null;
  for (const s of STYLES) for (const k of s.keywords) if (t.includes(k) && (!best || k.length > best.len)) best = { style: s, len: k.length };
  return best?.style ?? null;
}

/** Stijlen met foto's (voor plekken waar we per se een foto willen tonen). */
export const PHOTO_STYLES = () => STYLES.filter((s) => s.photos.length > 0);

/** Hero-foto voor de homepage. */
export const HERO_PHOTO = { id: "photo-1699730185428-d11054059c7f", alt: "Vrienden vieren feest met confetti en ballonnen" };
