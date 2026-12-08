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
    id: "koningsdag", label: "Koningsdag", keywords: ["koningsdag", "koninginnedag", "vrijmarkt", "oranjefeest"],
    articles: [a("oranje-decoratie", "essentieel"), a("oranje-accessoires", "essentieel"), a("oudhollandse-spellen"), a("bittergarnituur"), a("vrijmarkt-kleedje", "optioneel")],
    activities: ["Oudhollandse spelletjes met prijsjes", "Samen naar de vrijmarkt"], baseParty: "koningsdag", styleHint: "Gezellig Hollands",
  },
  {
    id: "voetbal", label: "Voetbal (EK/WK)", keywords: ["voetbal", "voetbalfeest", "ek", "wk", "oranje kijken", "voetbalwedstrijd"],
    articles: [a("groot-scherm", "essentieel"), a("voetbal-decoratie", "essentieel"), a("oranje-accessoires"), a("voetbalpoule"), a("bittergarnituur"), a("bier")],
    activities: ["Voetbalpoule met prijs voor de winnaar", "Samen het volkslied zingen voor de aftrap"], baseParty: "voetbalfeest",
  },
  {
    id: "sinterklaas", label: "Sinterklaas", keywords: ["sinterklaas", "pakjesavond", "5 december", "surprise", "surprises", "pepernoten", "lootjes"],
    articles: [a("sinterklaas-decoratie", "essentieel"), a("surprisepakket", "essentieel"), a("pepernoten", "essentieel"), a("chocoladeletters"), a("schoencadeautjes", "optioneel")],
    activities: ["Gedichten om de beurt voorlezen", "Surprises uitpakken", "Dobbelspel met cadeautjes"], baseParty: "sinterklaas",
  },
  {
    id: "carnaval", label: "Carnaval", keywords: ["carnaval", "vastelaovend", "polonaise", "elfde van de elfde", "11-11"],
    articles: [a("carnaval-decoratie", "essentieel"), a("carnavalskostuums", "essentieel"), a("toeters"), a("geluidsset"), a("schminken", "optioneel")],
    activities: ["Polonaise door de zaal", "Verkiezing beste kostuum"], baseParty: "carnaval",
  },
  {
    id: "pasen", label: "Pasen", keywords: ["pasen", "paas", "paasbrunch", "paaseieren", "eieren zoeken", "paashaas"],
    articles: [a("paasdecoratie", "essentieel"), a("paasbrunch", "essentieel"), a("paaseieren"), a("eieren-verven")],
    activities: ["Eierzoektocht in de tuin", "Eieren verven met de kinderen"], baseParty: "pasen",
  },
  {
    id: "genderreveal", label: "Gender reveal", keywords: ["gender reveal", "genderreveal", "jongen of meisje", "roze of blauw"],
    articles: [a("genderreveal", "essentieel"), a("ballonnenboog"), a("fotowand"), a("mocktails")],
    activities: ["Stemmen: roze of blauw?", "Het reveal-moment samen aftellen"], baseParty: "genderreveal",
  },
  {
    id: "vrijgezellen", label: "Vrijgezellenfeest", keywords: ["vrijgezellen", "vrijgezellenfeest", "vrijgezellenavond", "bachelor", "bachelorette", "hen party"],
    articles: [a("vrijgezellen-accessoires", "essentieel"), a("groepsactiviteit", "essentieel"), a("bubbels"), a("polaroid")],
    activities: ["Foto-opdrachten voor onderweg", "Quiz over de hoofdpersoon"], baseParty: "vrijgezellenfeest",
  },
  {
    id: "afscheid", label: "Pensioen / afscheid", keywords: ["pensioen", "afscheid", "afscheidsfeest", "afscheidsborrel", "met pensioen"],
    articles: [a("fotocollage", "essentieel"), a("afscheidscadeau", "essentieel"), a("microfoon"), a("gastenboek"), a("bubbels")],
    activities: ["Speeches en anekdotes", "Fotopresentatie door de jaren heen"], baseParty: "afscheidsfeest",
  },
  {
    id: "housewarming", label: "Housewarming", keywords: ["housewarming", "nieuwe huis", "nieuw huis", "verhuisd", "verhuizing", "inwijding"],
    articles: [a("hapjes", "essentieel"), a("welkomstbord"), a("gastenboek")],
    activities: ["Rondleiding door het nieuwe huis", "Kennismaken met de nieuwe buren"], baseParty: "housewarming",
  },
  {
    id: "tiener", label: "Tienerfeest", keywords: ["tiener", "tieners", "tienerfeest", "puber", "13 jaar", "14 jaar", "15 jaar", "16 jaar", "sweet sixteen"],
    articles: [a("discolamp", "essentieel"), a("silent-disco"), a("tienerspellen"), a("snoep"), a("mocktails")],
    activities: ["Silent disco", "Weerwolven spelen", "Karaoke"], baseParty: "tienerfeest",
  },
  {
    id: "communie", label: "Communie / lentefeest", keywords: ["communie", "eerste communie", "lentefeest", "vormsel", "doopfeest"],
    articles: [a("communie-decoratie", "essentieel"), a("taart", "essentieel"), a("bloemstuk"), a("knutselmateriaal")],
    activities: ["Familiefoto bij de bloemenboog", "Knutseltafel voor de kinderen"], baseParty: "communie",
  },
  {
    id: "hollands", label: "Hollandse avond", keywords: ["hollands", "hollandse", "oud-hollands", "oudhollands", "nederlands", "oranje", "bitterbal", "stamppot", "haring", "kroket"],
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
    id: "disney", label: "Disney / Marvel", keywords: ["disney", "frozen", "elsa", "olaf", "cars", "bliksem mcqueen", "toy story", "mickey", "minnie", "stitch", "lilo", "leeuwenkoning", "lion king", "simba", "spiderman", "spider-man", "marvel", "avengers"],
    articles: [a("themadecoratie", "essentieel"), a("verkleedkist", "essentieel"), a("kinderspellen", "essentieel"), a("taart"), a("uitdeelcadeautjes"), a("fotowand"), a("schminken", "optioneel"), a("ehbo", "essentieel")],
    activities: ["Verkleden als je favoriete figuur en samen op de foto", "Stopdans op filmliedjes", "Speurtocht in het thema (sneeuwvlokken, sheriffsterren of spinnenwebben zoeken)"], baseParty: "kinderfeest",
  },
  {
    id: "kinderthema", label: "Kinderfeest-thema", keywords: ["minecraft", "pokemon", "pokémon", "pikachu", "k-pop", "kpop", "demon hunters", "paw patrol", "super mario", "mario", "roblox", "harry potter", "zweinstein", "glow in the dark", "bluey", "paardenfeest", "pony", "slijm", "slime", "popster", "fortnite", "sonic", "brawl stars", "lego", "ninjago", "encanto", "minions", "wednesday", "batman", "superman", "wonder woman", "politie en boeven", "survival", "expeditie robinson", "beautyfeest", "spafeest", "knutselfeest", "sieradenfeest"],
    articles: [a("themadecoratie", "essentieel"), a("verkleedkist"), a("kinderspellen", "essentieel"), a("taart"), a("uitdeelcadeautjes"), a("fotowand", "optioneel"), a("ehbo", "essentieel")],
    activities: ["Speurtocht of parcours in het thema", "Knutselen in het thema bij binnenkomst", "Fotohoek met verkleedspullen"], baseParty: "kinderfeest",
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
    id: "winter", label: "Winter / kou", keywords: ["winter", "koud", "kou", "kampvuur", "open vuur", "vuurtje", "vuurkorf", "warm aankleden", "glühwein", "gluhwein", "après-ski", "apres ski", "ski"],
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
    id: "jubileum", label: "Jubileum", keywords: ["jubileum", "jarig getrouwd", "jaar getrouwd", "25 jaar", "40 jaar", "50 jaar"],
    articles: [a("fotocollage", "essentieel"), a("persoonlijke-banner"), a("microfoon"), a("gastenboek"), a("bubbels")],
    activities: ["Speeches en herinneringen", "Fotopresentatie door de jaren heen"], baseParty: "jubileumfeest",
  },
  {
    id: "baby", label: "Babyshower", keywords: ["babyshower", "baby shower", "zwanger", "baby"],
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
    articles: [a("hapjes", "essentieel"), a("statafel", "essentieel"), a("wijn"), a("glazen-huur")], activities: [], baseParty: "borrelavond",
  },
  {
    id: "diner", label: "Diner", keywords: ["diner", "dineren", "etentje", "gourmet", "buffet"],
    articles: [a("buffet"), a("tafelkleed"), a("klaptafel", "essentieel"), a("klapstoel", "essentieel"), a("borden-herbruikbaar"), a("bestek-huur")], activities: [],
  },
  {
    id: "oudnieuw", label: "Oud en nieuw", keywords: ["oud en nieuw", "oud & nieuw", "oudjaar", "oudejaar", "jaarwisseling", "nieuwjaar", "nye"],
    articles: [a("bubbels", "essentieel"), a("hapjes", "essentieel"), a("confetti"), a("nieuwjaarsdecoratie"), a("bittergarnituur")],
    activities: ["Aftellen naar middernacht met bubbels", "Terugblik-quiz over het afgelopen jaar"], baseParty: "oud-en-nieuw",
  },
  {
    id: "valentijn", label: "Valentijn", keywords: ["valentijn", "valentijnsdag", "galentine", "romantisch diner", "diner voor twee"],
    articles: [a("rode-rozen", "essentieel"), a("rozenblaadjes"), a("valentijn-decoratie"), a("waxinelichtjes"), a("bonbons"), a("bubbels")],
    activities: ["Samen koken bij kaarslicht", "Playlist met jullie eigen nummers"], baseParty: "valentijn",
  },
  {
    id: "geslaagd", label: "Geslaagd / afstuderen", keywords: ["geslaagd", "diploma", "afstuderen", "afstudeer", "examenfeest", "slagen"],
    articles: [a("persoonlijke-banner", "essentieel"), a("ballonnen-mix"), a("bubbels"), a("fotowand"), a("gastenboek")],
    activities: ["Toost op de geslaagde", "Foto's van de schooltijd in een collage"],
  },
  {
    id: "hightea", label: "High tea", keywords: ["high tea", "hightea", "theekransje", "tea party"],
    articles: [a("gebak", "essentieel"), a("warme-dranken", "essentieel"), a("koffieservies", "essentieel"), a("tafelkleed"), a("tafeldecoratie-set")],
    activities: [],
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

/**
 * Losse spullen die mensen vaak letterlijk noemen ("met een springkussen", "we gaan gourmetten").
 * Die zetten we direct op de lijst, zonder er een heel thema van te maken.
 */
export const ITEM_KEYWORDS: { keywords: string[]; slug: string; priority?: Priority; /** Niet toevoegen als dit artikel er al staat. */ unless?: string }[] = [
  { keywords: ["gourmet"], slug: "gourmetset", priority: "essentieel" },
  { keywords: ["foodtruck", "food truck"], slug: "foodtruck", priority: "essentieel" },
  { keywords: ["springkussen", "luchtkussen"], slug: "springkussen", priority: "essentieel" },
  { keywords: ["speech", "toespraak", "microfoon"], slug: "microfoon" },
  { keywords: ["taart"], slug: "taart", unless: "bruidstaart" },
  { keywords: ["biertap", "tapinstallatie"], slug: "biertap", priority: "essentieel" },
  { keywords: ["bier", "biertje"], slug: "bier" },
  { keywords: ["wijn"], slug: "wijn" },
  { keywords: ["cocktail", "mocktail", "limonadebar"], slug: "mocktails" },
  { keywords: ["pinata"], slug: "pinata" },
  { keywords: ["goochelaar", "goochel"], slug: "goochelaar" },
  { keywords: ["schminken", "schmink"], slug: "schminken" },
  { keywords: ["speurtocht", "vossenjacht"], slug: "speurtocht" },
  { keywords: ["silent disco"], slug: "silent-disco", priority: "essentieel" },
  { keywords: ["frituur", "patat", "friet"], slug: "frituurpan" },
  { keywords: ["bitterbal", "bittergarnituur"], slug: "bittergarnituur" },
  { keywords: ["toilet", "dixi", "wc"], slug: "dixi" },
  { keywords: ["vergunning", "gemeente"], slug: "vergunning" },
  { keywords: ["lounge", "loungeset"], slug: "loungeset" },
  { keywords: ["statafel"], slug: "statafel" },
  { keywords: ["kaarsen", "kaarslicht"], slug: "waxinelichtjes" },
  { keywords: ["ijsblokjes", "warm weer", "hittegolf"], slug: "ijs" },
];
