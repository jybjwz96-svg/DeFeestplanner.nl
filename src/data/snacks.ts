/** Hapjes-tips per feest, voor de pagina /hapjes en de feestpagina's. */
export interface Snack {
  id: string;
  name: string;
  emoji: string;
  kind: "hartig" | "zoet" | "fris";
  /** 1 = kant-en-klaar of supersnel, 3 = wat meer werk. */
  effort: 1 | 2 | 3;
  needs: { name: string; search: string }[];
  how: string;
  tip?: string;
  /** Hoeveel per persoon, als dat handig is. */
  perPerson?: string;
  parties: string[];
}

export const SNACK_KINDS = [
  { id: "hartig", label: "Hartig" },
  { id: "fris", label: "Fris en licht" },
  { id: "zoet", label: "Zoet" },
] as const;

export const SNACKS: Snack[] = [
  {
    id: "bladerdeeg-kerstboompjes",
    name: "Bladerdeeg-kerstboompjes",
    emoji: "🎄",
    kind: "hartig",
    effort: 2,
    needs: [
      { name: "Bladerdeeg (rol of plakjes)", search: "bladerdeeg" },
      { name: "Groene pesto", search: "groene pesto" },
      { name: "Geraspte Parmezaanse kaas", search: "parmezaanse kaas geraspt" },
      { name: "Satéprikkers", search: "sateprikkers" },
    ],
    how: "Besmeer een vel bladerdeeg met pesto en strooi er kaas over. Leg er een tweede vel op en snijd in reepjes. Rijg elke reep zigzag aan een prikker, zodat het een boompje wordt. 15 minuten in de oven op 200 °C.",
    tip: "Een stukje paprika in stervorm bovenop maakt het helemaal af.",
    perPerson: "2 stuks",
    parties: ["kerstfeest", "winterfeest"],
  },
  {
    id: "bladerdeeg-kerstkrans",
    name: "Kerstkrans van bladerdeeg",
    emoji: "🎁",
    kind: "hartig",
    effort: 2,
    needs: [
      { name: "Pizzadeeg of bladerdeeg", search: "bladerdeeg" },
      { name: "Ham en kaas", search: "hamplakjes" },
      { name: "Ei (om te bestrijken)", search: "eieren" },
    ],
    how: "Leg driehoekjes deeg in een cirkel met de punten naar buiten. Vul de rand met ham en kaas, vouw de punten terug naar het midden en bestrijk met ei. 20 minuten op 200 °C. Gasten breken er zelf een stukje af.",
    parties: ["kerstfeest", "winterfeest", "sinterklaas"],
  },
  {
    id: "hollandse-borrelplank",
    name: "Hollandse borrelplank",
    emoji: "🧀",
    kind: "hartig",
    effort: 1,
    needs: [
      { name: "Bitterballen", search: "bitterballen" },
      { name: "Oude kaas in blokjes", search: "oude kaas blokjes" },
      { name: "Leverworst of ossenworst", search: "ossenworst" },
      { name: "Mosterd", search: "grove mosterd" },
      { name: "Augurkjes en zilveruitjes", search: "augurken" },
    ],
    how: "Bak de bitterballen in de airfryer of frituur. Zet ze op een plank met blokjes kaas, worst, mosterd en zuur. Klaar is je echt Hollandse borrel!",
    tip: "Reken op 4 tot 5 bitterballen per persoon als het een borrel is.",
    perPerson: "4 tot 5 bitterballen",
    parties: ["koningsdag", "voetbalfeest", "buurtfeest", "afscheidsfeest", "jubileumfeest", "housewarming", "verjaardagsfeest"],
  },
  {
    id: "oranje-tompouce",
    name: "Oranje tompoucen",
    emoji: "🧡",
    kind: "zoet",
    effort: 1,
    needs: [{ name: "Oranje tompoucen", search: "oranje tompoucen" }],
    how: "Rond Koningsdag en tijdens grote toernooien liggen ze gewoon bij de bakker en de supermarkt. Bestel ze op tijd, ze zijn snel uitverkocht.",
    parties: ["koningsdag", "voetbalfeest"],
  },
  {
    id: "nachos-ovenschaal",
    name: "Nacho's uit de oven",
    emoji: "🌮",
    kind: "hartig",
    effort: 1,
    needs: [
      { name: "Tortillachips", search: "tortilla chips" },
      { name: "Geraspte kaas", search: "geraspte kaas" },
      { name: "Salsa en guacamole", search: "salsa dip" },
      { name: "Crème fraîche", search: "creme fraiche" },
    ],
    how: "Leg de chips in een ovenschaal, strooi er kaas over en zet 8 minuten in een hete oven. Zet er bakjes salsa, guacamole en crème fraîche naast.",
    parties: ["voetbalfeest", "tienerfeest", "themafeest", "carnaval"],
  },
  {
    id: "worstenbroodjes",
    name: "Worstenbroodjes",
    emoji: "🥖",
    kind: "hartig",
    effort: 1,
    needs: [{ name: "Brabantse worstenbroodjes", search: "worstenbroodjes" }],
    how: "Kant-en-klaar uit de vriezer, 20 minuten in de oven. Hét hapje van carnaval, en ook altijd goed bij een buurtfeest.",
    perPerson: "1 tot 2 stuks",
    parties: ["carnaval", "buurtfeest", "koningsdag"],
  },
  {
    id: "pepernoten-hapjes",
    name: "Pepernoten-schaaltjes en chocoladeletters",
    emoji: "🍫",
    kind: "zoet",
    effort: 1,
    needs: [
      { name: "Kruidnoten", search: "kruidnoten" },
      { name: "Chocoladeletters", search: "chocoladeletter" },
      { name: "Marsepein", search: "marsepein" },
    ],
    how: "Zet overal schaaltjes kruidnoten neer en leg bij ieders bord een chocoladeletter met de eerste letter van zijn naam.",
    tip: "Gooi af en toe een handje kruidnoten door de kamer: dan weet je dat Piet in de buurt is!",
    parties: ["sinterklaas"],
  },
  {
    id: "speculaas-roomkaas",
    name: "Speculaas-roomkaasbites",
    emoji: "🍪",
    kind: "zoet",
    effort: 1,
    needs: [
      { name: "Speculaasjes", search: "speculaas" },
      { name: "Roomkaas", search: "roomkaas naturel" },
      { name: "Honing", search: "honing" },
    ],
    how: "Roer de roomkaas los met een beetje honing en kaneel. Doe een toefje op elk speculaasje. Supersnel en altijd op.",
    parties: ["sinterklaas", "kerstfeest", "winterfeest"],
  },
  {
    id: "oliebollen",
    name: "Oliebollen en appelflappen",
    emoji: "🍩",
    kind: "zoet",
    effort: 1,
    needs: [
      { name: "Oliebollen", search: "oliebollen" },
      { name: "Poedersuiker", search: "poedersuiker" },
    ],
    how: "Haal ze bij de oliebollenkraam of de supermarkt en warm ze 5 minuten op in de oven. Zet de poedersuiker in een zeefje erbij.",
    perPerson: "2 stuks",
    parties: ["winterfeest", "kerstfeest"],
  },
  {
    id: "caprese-spiesjes",
    name: "Caprese-spiesjes",
    emoji: "🍅",
    kind: "fris",
    effort: 2,
    needs: [
      { name: "Cherrytomaatjes", search: "snoeptomaatjes" },
      { name: "Mozzarella-bolletjes", search: "mini mozzarella" },
      { name: "Verse basilicum", search: "basilicum" },
      { name: "Cocktailprikkers", search: "cocktailprikkers" },
    ],
    how: "Rijg om en om een tomaatje, basilicumblaadje en mozzarellabolletje aan een prikker. Besprenkel met olijfolie, zout en peper.",
    perPerson: "3 stuks",
    parties: ["zomerfeest", "bruiloft", "jubileumfeest", "babyshower", "housewarming", "communie"],
  },
  {
    id: "watermeloen-pizza",
    name: "Watermeloen-pizza",
    emoji: "🍉",
    kind: "fris",
    effort: 1,
    needs: [
      { name: "Watermeloen", search: "watermeloen" },
      { name: "Blauwe bessen en aardbeien", search: "blauwe bessen" },
      { name: "Yoghurt (optioneel)", search: "griekse yoghurt" },
    ],
    how: "Snijd een dikke ronde plak uit de watermeloen en verdeel die in punten, net als een pizza. Leg er fruit op en eventueel een lik yoghurt.",
    parties: ["kinderfeest", "zomerfeest", "buurtfeest"],
  },
  {
    id: "tortilla-rolletjes",
    name: "Tortilla-rolletjes",
    emoji: "🌯",
    kind: "hartig",
    effort: 2,
    needs: [
      { name: "Wraps", search: "wraps" },
      { name: "Roomkaas met kruiden", search: "roomkaas kruiden" },
      { name: "Gerookte zalm of kipfilet", search: "gerookte zalm" },
      { name: "Rucola", search: "rucola" },
    ],
    how: "Besmeer een wrap met roomkaas, beleg met zalm of kip en rucola, rol strak op en zet een uur in de koelkast. Snijd in plakjes van 2 cm.",
    tip: "Je kunt ze 's ochtends al maken, dan heb je er op het feest geen omkijken meer naar.",
    perPerson: "3 tot 4 stuks",
    parties: ["verjaardagsfeest", "babyshower", "genderreveal", "afscheidsfeest", "vrijgezellenfeest", "communie"],
  },
  {
    id: "mini-quiches",
    name: "Mini-quiches",
    emoji: "🥧",
    kind: "hartig",
    effort: 3,
    needs: [
      { name: "Bladerdeeg", search: "bladerdeeg" },
      { name: "Eieren en room", search: "kookroom" },
      { name: "Spekjes of spinazie", search: "spekblokjes" },
      { name: "Geraspte kaas", search: "geraspte kaas" },
    ],
    how: "Bekleed een muffinvorm met rondjes bladerdeeg. Vul met spekjes of spinazie en giet er een mengsel van ei, room en kaas over. 20 minuten op 190 °C.",
    perPerson: "2 stuks",
    parties: ["bruiloft", "jubileumfeest", "communie", "pasen", "housewarming", "kerstfeest"],
  },
  {
    id: "gevulde-eitjes",
    name: "Gevulde eitjes",
    emoji: "🥚",
    kind: "hartig",
    effort: 2,
    needs: [
      { name: "Eieren", search: "eieren" },
      { name: "Mayonaise", search: "mayonaise" },
      { name: "Bieslook en paprikapoeder", search: "bieslook" },
    ],
    how: "Kook de eieren hard, halveer ze en prak de dooiers met mayonaise, zout en peper. Spuit of schep het terug in de eiwitten en bestrooi met bieslook en paprikapoeder.",
    parties: ["pasen", "jubileumfeest", "verjaardagsfeest", "buurtfeest"],
  },
  {
    id: "mini-hamburgers",
    name: "Mini-hamburgers",
    emoji: "🍔",
    kind: "hartig",
    effort: 2,
    needs: [
      { name: "Mini-hamburgerbroodjes", search: "mini hamburger broodjes" },
      { name: "Mini-hamburgers", search: "mini hamburgers" },
      { name: "Plakjes kaas, sla en ketchup", search: "hamburger kaas plakjes" },
    ],
    how: "Bak de burgertjes, leg er een plakje kaas op en zet ze in de broodjes met sla en saus. Prik er een prikker door zodat ze blijven staan.",
    perPerson: "2 stuks",
    parties: ["tienerfeest", "voetbalfeest", "kinderfeest", "zomerfeest", "vrijgezellenfeest"],
  },
  {
    id: "roze-blauwe-soesjes",
    name: "Roze of blauwe soesjes",
    emoji: "🎀",
    kind: "zoet",
    effort: 1,
    needs: [
      { name: "Slagroomsoesjes", search: "slagroomsoesjes" },
      { name: "Gekleurde spikkels", search: "spikkels" },
    ],
    how: "Dip de bovenkant van de soesjes in een beetje gesmolten witte chocolade en strooi er roze of blauwe spikkels op.",
    tip: "Bij een gender reveal: vul ze stiekem met roze of blauwe slagroom. Bij de eerste hap is het geheim onthuld!",
    parties: ["babyshower", "genderreveal"],
  },
  {
    id: "stokbrood-dips",
    name: "Stokbrood met kruidenboter en dips",
    emoji: "🥖",
    kind: "hartig",
    effort: 1,
    needs: [
      { name: "Afbakstokbrood", search: "afbak stokbrood" },
      { name: "Kruidenboter", search: "kruidenboter" },
      { name: "Aioli en tapenade", search: "aioli" },
    ],
    how: "Bak het stokbrood af, snijd het schuin in plakken en zet er kommetjes kruidenboter, aioli en tapenade bij. Past bij elk feest en iedereen vindt het lekker.",
    perPerson: "⅓ stokbrood",
    parties: ["zomerfeest", "buurtfeest", "housewarming", "themafeest", "verjaardagsfeest", "bruiloft"],
  },
  {
    id: "paashaas-wortels",
    name: "Worteltjes met dip in een bloempot",
    emoji: "🥕",
    kind: "fris",
    effort: 1,
    needs: [
      { name: "Worteltjes met loof", search: "bospeen" },
      { name: "Hummus", search: "hummus" },
    ],
    how: "Doe hummus onderin een glas of schoon bloempotje en zet de worteltjes er rechtop in. Ziet eruit als een moestuintje!",
    parties: ["pasen", "kinderfeest", "babyshower"],
  },
  {
    id: "pizza-muffins",
    name: "Pizzamuffins",
    emoji: "🍕",
    kind: "hartig",
    effort: 2,
    needs: [
      { name: "Pizzadeeg", search: "pizzadeeg" },
      { name: "Tomatensaus", search: "pizzasaus" },
      { name: "Geraspte kaas en salami", search: "salami" },
    ],
    how: "Snijd rondjes uit het pizzadeeg en leg ze in een muffinvorm. Een lepel saus, wat kaas en salami erop, en 12 minuten in de oven. Kinderen kunnen ze zelf beleggen.",
    perPerson: "2 stuks",
    parties: ["kinderfeest", "tienerfeest", "voetbalfeest"],
  },
];

/** Hapjes die passen bij een feest. */
export function snacksForParty(slug: string, limit = 4): Snack[] {
  return SNACKS.filter((s) => s.parties.includes(slug)).slice(0, limit);
}
