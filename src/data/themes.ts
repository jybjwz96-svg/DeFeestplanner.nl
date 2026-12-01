import type { Priority } from "@/lib/types";

/**
 * Trefwoordenkennis voor de regel-gebaseerde feestassistent.
 * Elk thema koppelt herkenbare woorden aan artikelen, activiteiten en tips.
 */
export interface ThemeRule {
  id: string;
  label: string;
  keywords: string[];
  articles: { slug: string; priority: Priority }[];
  activities: string[];
  /** Passend standaardfeest om de basis van over te nemen. */
  baseParty?: string;
  styleHint?: string;
}

const a = (slug: string, priority: Priority = "aanbevolen") => ({ slug, priority });

export const THEME_RULES: ThemeRule[] = [
  {
    id: "hollands", label: "Hollandse avond", keywords: ["hollands", "hollandse", "oud-hollands", "oudhollands", "nederlands", "oranje", "koningsdag", "bitterbal", "stamppot", "haring", "kroket"],
    articles: [a("oranje-decoratie", "essentieel"), a("slinger-vlaggetjes"), a("bittergarnituur", "essentieel"), a("frituurpan"), a("zelf-koken"), a("sjoelbak"), a("oudhollandse-spellen"), a("karaoke", "optioneel"), a("bier"), a("biertafelset")],
    activities: ["Sjoeltoernooi met prijs voor de winnaar", "Meezingers-karaoke met Hollandse hits", "Oudhollandse spelletjes: koekhappen, blikgooien, spijkerpoepen", "Bitterballen- en kroketproeverij"],
    styleHint: "Gezellig Hollands",
  },
  {
    id: "bbq", label: "BBQ", keywords: ["bbq", "barbecue", "grill", "barbecueën"],
    articles: [a("barbecue", "essentieel"), a("bbq-vlees", "essentieel"), a("bbq-vega"), a("houtskool", "essentieel"), a("salades-brood", "essentieel"), a("serveerschalen"), a("brandblusser", "essentieel")],
    activities: ["Gezamenlijk BBQ-diner aan lange tafels"], baseParty: "zomerfeest",
  },
  {
    id: "tropisch", label: "Tropisch / Hawaii", keywords: ["hawaii", "tropisch", "tropical", "luau", "beach", "strand", "caribisch"],
    articles: [a("zomerdecoratie", "essentieel"), a("themadecoratie"), a("mocktails", "essentieel"), a("verkleedkist"), a("lampionnen"), a("pinata", "optioneel"), a("fotowand")],
    activities: ["Limbo-wedstrijd", "Cocktailworkshop", "Bloemenkransen maken bij ontvangst"], baseParty: "themafeest", styleHint: "Hawaii",
  },
  {
    id: "jaren80", label: "Jaren '80 / disco", keywords: ["80", "80s", "tachtig", "jaren 80", "disco", "retro", "70s", "90s", "foute party"],
    articles: [a("discolamp", "essentieel"), a("verkleedkist", "essentieel"), a("themadecoratie"), a("karaoke"), a("geluidsset"), a("fotowand")],
    activities: ["Foute-uur met hits uit het decennium", "Verkiezing beste outfit", "Karaoke-battle"], baseParty: "themafeest", styleHint: "Jaren '80",
  },
  {
    id: "gatsby", label: "Great Gatsby / glamour", keywords: ["gatsby", "glamour", "jaren 20", "roaring", "casino", "gala", "black tie"],
    articles: [a("themadecoratie", "essentieel"), a("bubbels", "essentieel"), a("lichtgordijn"), a("statafel"), a("photobooth", "optioneel"), a("verkleedkist")],
    activities: ["Casinotafels met speelgeld", "Champagnetoren voor de toost", "Swing-dansles"], baseParty: "themafeest", styleHint: "Great Gatsby",
  },
  {
    id: "halloween", label: "Halloween", keywords: ["halloween", "griezel", "spook", "horror", "zombie"],
    articles: [a("themadecoratie", "essentieel"), a("verkleedkist"), a("led-kaarsen"), a("lampionnen"), a("fotowand")],
    activities: ["Pompoenen uithollen", "Griezeltocht in het donker", "Kostuumwedstrijd"], baseParty: "themafeest", styleHint: "Halloween",
  },
  {
    id: "kinderen", label: "Kinderen", keywords: ["kind", "kinderen", "kids", "kinderfeest", "peuter", "kleuter", "jarige job"],
    articles: [a("kinderspellen", "essentieel"), a("knutselmateriaal"), a("snoep"), a("traktaties"), a("uitdeelcadeautjes"), a("schminken", "optioneel"), a("bekers-herbruikbaar"), a("ehbo", "essentieel")],
    activities: ["Spelletjescircuit met stempelkaart", "Knutselhoek", "Schminken"], baseParty: "kinderfeest",
  },
  {
    id: "dansen", label: "Dansfeest", keywords: ["dansen", "dansfeest", "dj", "dansvloer", "discoavond", "tot in de late uurtjes"],
    articles: [a("geluidsset", "essentieel"), a("dj"), a("discolamp"), a("dansvloer", "optioneel")],
    activities: ["Openingsdans of dansinstructie", "Verzoeknummers via een gedeelde playlist"],
  },
  {
    id: "karaoke", label: "Karaoke", keywords: ["karaoke", "zingen", "meezingen", "meezinger"],
    articles: [a("karaoke", "essentieel"), a("microfoon")], activities: ["Karaoke-battle in teams"],
  },
  {
    id: "tent", label: "Partytent", keywords: ["tent", "partytent", "overkapping", "regen"],
    articles: [a("partytent-3x6", "essentieel"), a("tentzijwanden"), a("lichtsnoer"), a("regencapes", "optioneel")],
    activities: [],
  },
  {
    id: "winter", label: "Winter / kou", keywords: ["winter", "koud", "kou", "vuur", "vuurkorf", "warm", "glühwein", "gluhwein", "après-ski", "apres ski", "ski"],
    articles: [a("terrasverwarmer", "essentieel"), a("vuurkorf"), a("dekens", "essentieel"), a("gluhwein"), a("warme-dranken"), a("soep"), a("winterdecoratie")],
    activities: ["Marshmallows roosteren bij de vuurkorf", "Glühwein-proeverij"], baseParty: "winterfeest",
  },
  {
    id: "kerst", label: "Kerst", keywords: ["kerst", "kerstmis", "kerstborrel", "christmas", "kerstdiner"],
    articles: [a("kerstboom"), a("kerstdecoratie", "essentieel"), a("kerstverlichting", "essentieel"), a("kerstdiner"), a("kerstcadeautjes")],
    activities: ["Lootjes trekken", "Fout-kersttrui-verkiezing"], baseParty: "kerstfeest",
  },
  {
    id: "bruiloft", label: "Bruiloft", keywords: ["bruiloft", "trouwen", "huwelijk", "trouwfeest", "bruid"],
    articles: [a("bloemstuk", "essentieel"), a("welkomstbord"), a("tafelnaamkaartjes"), a("bruidstaart"), a("bubbels", "essentieel"), a("dj"), a("gastenboek")],
    activities: ["Openingsdans", "Speeches en toost", "Fotomoment met alle gasten"], baseParty: "bruiloft",
  },
  {
    id: "verjaardag", label: "Verjaardag", keywords: ["verjaardag", "jarig", "birthday", "jaar oud", "wordt"],
    articles: [a("taart", "essentieel"), a("ballonnen-mix"), a("slinger-letters"), a("cijferballon"), a("cadeautafel")],
    activities: ["Taartmoment met muziek", "Fotoquiz over de jarige"], baseParty: "verjaardagsfeest",
  },
  {
    id: "jubileum", label: "Jubileum", keywords: ["jubileum", "jarig getrouwd", "jaar getrouwd", "25 jaar", "40 jaar", "50 jaar", "pensioen", "afscheid"],
    articles: [a("fotocollage", "essentieel"), a("persoonlijke-banner"), a("microfoon"), a("gastenboek"), a("bubbels")],
    activities: ["Speeches en herinneringen", "Fotopresentatie door de jaren heen"], baseParty: "jubileumfeest",
  },
  {
    id: "baby", label: "Babyshower", keywords: ["babyshower", "baby shower", "gender reveal", "genderreveal", "zwanger", "baby"],
    articles: [a("ballonnenboog", "essentieel"), a("babyshowerspellen", "essentieel"), a("genderreveal"), a("mocktails")],
    activities: ["Voorspellingskaarten invullen", "Rompertjes beschilderen"], baseParty: "babyshower",
  },
  {
    id: "buurt", label: "Buurtfeest", keywords: ["buurt", "straat", "buurtfeest", "straatfeest", "buren", "wijk"],
    articles: [a("vergunning", "essentieel"), a("biertafelset", "essentieel"), a("geluidsset"), a("afvalbakken"), a("oudhollandse-spellen"), a("springkussen", "optioneel")],
    activities: ["Buurtquiz", "Spelcircuit voor kinderen", "Samen eten aan één lange tafel"], baseParty: "buurtfeest",
  },
  {
    id: "quiz", label: "Quiz", keywords: ["quiz", "pubquiz", "kennisquiz"], articles: [a("quiz", "essentieel"), a("microfoon")], activities: ["Pubquiz in teams met prijs"],
  },
  {
    id: "foto", label: "Foto's", keywords: ["foto", "fotobooth", "photobooth", "fotowand", "herinnering"],
    articles: [a("fotowand", "essentieel"), a("polaroid"), a("photobooth", "optioneel")], activities: ["Fotowand met props"],
  },
  {
    id: "vegetarisch", label: "Vegetarisch", keywords: ["vegetarisch", "vega", "vegan", "veganistisch", "plantaardig"],
    articles: [a("bbq-vega", "essentieel")], activities: [],
  },
  {
    id: "borrel", label: "Borrel", keywords: ["borrel", "receptie", "aperitief", "netwerk"],
    articles: [a("hapjes", "essentieel"), a("statafel", "essentieel"), a("wijn"), a("glazen-huur")], activities: [],
  },
  {
    id: "diner", label: "Diner", keywords: ["diner", "dineren", "etentje", "gourmet", "buffet"],
    articles: [a("buffet"), a("tafelkleed"), a("klaptafel", "essentieel"), a("klapstoel", "essentieel"), a("borden-herbruikbaar"), a("bestek-huur")], activities: [],
  },
  {
    id: "duurzaam", label: "Duurzaam", keywords: ["duurzaam", "groen", "zero waste", "milieu", "plasticvrij"],
    articles: [a("bekers-herbruikbaar", "essentieel"), a("borden-bio"), a("bestek-bio"), a("droogbloemen")], activities: [],
    styleHint: "Duurzaam",
  },
];

/** Basisartikelen die bij vrijwel elk eigen feest horen. */
export const BASE_ARTICLES: { slug: string; priority: Priority }[] = [
  a("frisdrank", "essentieel"),
  a("hapjes", "aanbevolen"),
  a("servetten", "essentieel"),
  a("bekers-herbruikbaar", "aanbevolen"),
  a("klapstoel", "aanbevolen"),
  a("bluetooth-speaker", "aanbevolen"),
  a("playlist", "aanbevolen"),
  a("vuilniszakken", "essentieel"),
  a("ehbo", "aanbevolen"),
  a("keukenrol", "aanbevolen"),
];
