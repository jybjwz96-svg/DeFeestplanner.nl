/**
 * Cocktails en mocktails: eigen, eenvoudige recepten (per glas).
 * Per ingrediënt verwijzen we naar een slijterij (alcohol) of supermarkt (de rest).
 * Geen prijzen. Bij alcohol altijd de 18+-melding tonen.
 */
export interface Ingredient {
  name: string;
  amount: string;
  /** "alcohol" → slijterij, "boodschap" → supermarkt, "basis" → geen link (ijs, water). */
  kind: "alcohol" | "boodschap" | "basis";
  /** Zoekterm voor de winkel, als de naam zelf niet goed werkt. */
  search?: string;
}

export interface Cocktail {
  id: string;
  name: string;
  alcoholFree: boolean;
  tagline: string;
  glass: string;
  ingredients: Ingredient[];
  steps: string[];
  /** Tip om het voor een groep te maken. */
  batchTip?: string;
  /** Kleuren voor de illustratie: drank en garnering. */
  colors: [string, string];
  /** Feesten waar dit drankje goed bij past (slugs uit partyTypes). */
  parties?: string[];
}

export const COCKTAILS: Cocktail[] = [
  {
    id: "mojito",
    name: "Mojito",
    alcoholFree: false,
    tagline: "Fris met limoen en munt",
    glass: "Longdrinkglas",
    ingredients: [
      { name: "Witte rum", amount: "5 cl", kind: "alcohol" },
      { name: "Limoen", amount: "½ stuk", kind: "boodschap" },
      { name: "Verse munt", amount: "8 blaadjes", kind: "boodschap" },
      { name: "Rietsuiker", amount: "2 theelepels", kind: "boodschap" },
      { name: "Bruiswater", amount: "aanvullen", kind: "boodschap" },
      { name: "Crushed ijs", amount: "vol glas", kind: "basis" },
    ],
    steps: ["Snijd de limoen in partjes en doe ze met de suiker in het glas.", "Kneus de munt licht met een stamper; niet fijnmalen.", "Vul het glas met crushed ijs en schenk de rum erbij.", "Vul aan met bruiswater, roer even door en garneer met een takje munt."],
    batchTip: "Zet een 'mojitobar' neer: kommen met gesneden limoen, munt en suiker, zodat gasten zelf hun glas maken.",
    colors: ["#D9F2D0", "#4C9A2A"],
    parties: ["zomerfeest", "verjaardagsfeest", "themafeest", "vrijgezellenfeest", "housewarming"],
  },
  {
    id: "spritz",
    name: "Spritz",
    alcoholFree: false,
    tagline: "Bitterzoet en bruisend, perfect voor de zomer",
    glass: "Groot wijnglas",
    ingredients: [
      { name: "Prosecco", amount: "9 cl", kind: "alcohol" },
      { name: "Bitter aperitief (oranje)", amount: "6 cl", kind: "alcohol", search: "aperitivo bitter" },
      { name: "Bruiswater", amount: "3 cl", kind: "boodschap" },
      { name: "Sinaasappel", amount: "1 schijfje", kind: "boodschap" },
      { name: "IJsblokjes", amount: "vol glas", kind: "basis" },
    ],
    steps: ["Vul het glas met ijs.", "Schenk eerst de prosecco, dan de bitter, en maak af met een scheutje bruiswater.", "Garneer met een halve schijf sinaasappel."],
    batchTip: "Reken op ongeveer 1 fles prosecco per 8 glazen.",
    colors: ["#FFB36B", "#F26B1D"],
    parties: ["zomerfeest", "bruiloft", "jubileumfeest", "housewarming", "afscheidsfeest", "koningsdag"],
  },
  {
    id: "moscow-mule",
    name: "Moscow mule",
    alcoholFree: false,
    tagline: "Pittig met gember en limoen",
    glass: "Koperen beker of tumbler",
    ingredients: [
      { name: "Wodka", amount: "5 cl", kind: "alcohol" },
      { name: "Ginger beer", amount: "12 cl", kind: "boodschap" },
      { name: "Limoensap", amount: "1 cl", kind: "boodschap", search: "limoen" },
      { name: "IJsblokjes", amount: "vol glas", kind: "basis" },
    ],
    steps: ["Vul de beker met ijs.", "Schenk wodka en limoensap erin.", "Vul aan met ginger beer en garneer met een partje limoen."],
    colors: ["#F4E2B8", "#B5832C"],
    parties: ["winterfeest", "verjaardagsfeest", "afscheidsfeest", "housewarming"],
  },
  {
    id: "gin-tonic",
    name: "Gin-tonic",
    alcoholFree: false,
    tagline: "De klassieker, met eindeloos veel varianten",
    glass: "Ballonglas",
    ingredients: [
      { name: "Gin", amount: "4 cl", kind: "alcohol" },
      { name: "Tonic", amount: "15 cl", kind: "boodschap" },
      { name: "Komkommer of citroen", amount: "een paar plakjes", kind: "boodschap", search: "komkommer" },
      { name: "IJsblokjes", amount: "vol glas", kind: "basis" },
    ],
    steps: ["Vul het glas helemaal met ijs (hoe meer ijs, hoe minder het verwatert).", "Schenk de gin erop en vul langzaam aan met tonic langs een lepel.", "Garneer met komkommer, citroen of een takje rozemarijn."],
    batchTip: "Zet een gin-tonicbar neer met verschillende garneringen: citrus, bessen, kruiden.",
    colors: ["#E8F4F8", "#7FB7C9"],
    parties: ["bruiloft", "jubileumfeest", "verjaardagsfeest", "afscheidsfeest", "buurtfeest"],
  },
  {
    id: "pina-colada",
    name: "Piña colada",
    alcoholFree: false,
    tagline: "Tropisch met ananas en kokos",
    glass: "Hoog glas",
    ingredients: [
      { name: "Witte rum", amount: "5 cl", kind: "alcohol" },
      { name: "Ananassap", amount: "10 cl", kind: "boodschap" },
      { name: "Kokosroom", amount: "4 cl", kind: "boodschap" },
      { name: "IJsblokjes", amount: "een handvol", kind: "basis" },
    ],
    steps: ["Doe alles met het ijs in een blender en mix tot het romig is.", "Schenk in een hoog glas en garneer met een stukje ananas."],
    batchTip: "Zonder rum is dit meteen een lekkere mocktail voor de kinderen.",
    colors: ["#FFF4CC", "#F2C14E"],
    parties: ["zomerfeest", "themafeest", "vrijgezellenfeest", "tienerfeest"],
  },
  {
    id: "virgin-mojito",
    name: "Virgin mojito",
    alcoholFree: true,
    tagline: "Alle frisheid van een mojito, zonder alcohol",
    glass: "Longdrinkglas",
    ingredients: [
      { name: "Limoen", amount: "½ stuk", kind: "boodschap" },
      { name: "Verse munt", amount: "8 blaadjes", kind: "boodschap" },
      { name: "Rietsuiker", amount: "2 theelepels", kind: "boodschap" },
      { name: "Bruiswater of 7up", amount: "aanvullen", kind: "boodschap", search: "bruiswater" },
      { name: "Crushed ijs", amount: "vol glas", kind: "basis" },
    ],
    steps: ["Kneus limoen, suiker en munt licht in het glas.", "Vul met crushed ijs en vul aan met bruiswater.", "Roer door en garneer met munt."],
    colors: ["#E3F6DA", "#5DAA3A"],
    parties: ["zomerfeest", "verjaardagsfeest", "tienerfeest", "babyshower", "buurtfeest", "housewarming", "afscheidsfeest", "vrijgezellenfeest"],
  },
  {
    id: "pink-lemonade",
    name: "Pink lemonade",
    alcoholFree: true,
    tagline: "Roze limonade met rood fruit",
    glass: "Karaf of grote glazen",
    ingredients: [
      { name: "Citroen", amount: "1 stuk", kind: "boodschap" },
      { name: "Frambozen (vers of diepvries)", amount: "een handvol", kind: "boodschap", search: "frambozen" },
      { name: "Suikersiroop of honing", amount: "2 eetlepels", kind: "boodschap", search: "suikersiroop" },
      { name: "Koud bruiswater", amount: "25 cl", kind: "boodschap", search: "bruiswater" },
      { name: "IJsblokjes", amount: "een handvol", kind: "basis" },
    ],
    steps: ["Pers de citroen uit en prak de frambozen met de siroop.", "Meng met het citroensap en bruiswater.", "Serveer op ijs met een paar hele frambozen."],
    batchTip: "Maak het in een grote karaf of drankdispenser; reken op zo'n 30 cl per kind.",
    colors: ["#FFD6E0", "#E84A73"],
    parties: ["babyshower", "genderreveal", "kinderfeest", "communie", "vrijgezellenfeest", "pasen"],
  },
  {
    id: "ginger-fizz",
    name: "Ginger fizz",
    alcoholFree: true,
    tagline: "Pittige gember met appel en limoen",
    glass: "Tumbler",
    ingredients: [
      { name: "Ginger beer (alcoholvrij)", amount: "15 cl", kind: "boodschap", search: "ginger beer" },
      { name: "Appelsap", amount: "5 cl", kind: "boodschap" },
      { name: "Limoen", amount: "1 partje", kind: "boodschap" },
      { name: "IJsblokjes", amount: "vol glas", kind: "basis" },
    ],
    steps: ["Vul het glas met ijs.", "Schenk appelsap en ginger beer erin.", "Knijp het limoenpartje erboven uit en roer kort."],
    colors: ["#F8E9C8", "#C98B2B"],
    parties: ["winterfeest", "kerstfeest", "jubileumfeest", "afscheidsfeest"],
  },
  {
    id: "tropische-punch",
    name: "Tropische punch",
    alcoholFree: true,
    tagline: "Een grote bowl vol fruit voor de hele groep",
    glass: "Punchbowl",
    ingredients: [
      { name: "Sinaasappelsap", amount: "1 liter", kind: "boodschap" },
      { name: "Ananassap", amount: "1 liter", kind: "boodschap" },
      { name: "Bruiswater of sprite", amount: "1 liter", kind: "boodschap", search: "bruiswater" },
      { name: "Vers fruit (sinaasappel, ananas, aardbei)", amount: "een flinke kom", kind: "boodschap", search: "fruit" },
      { name: "IJsblokjes", amount: "veel", kind: "basis" },
    ],
    steps: ["Snijd het fruit in stukjes en doe het in de bowl.", "Schenk de sappen erbij en zet koud weg.", "Vlak voor het serveren bruiswater en ijs toevoegen."],
    batchTip: "Genoeg voor ongeveer 12 glazen. Voor volwassenen kun je er apart een fles rum naast zetten.",
    colors: ["#FFE0B2", "#F57C00"],
    parties: ["kinderfeest", "zomerfeest", "tienerfeest", "buurtfeest", "carnaval", "themafeest"],
  },
  {
    id: "gluhwein",
    name: "Glühwein",
    alcoholFree: false,
    tagline: "Warme rode wijn met kruiden, heerlijk bij kou",
    glass: "Glazen mok",
    ingredients: [
      { name: "Rode wijn", amount: "15 cl", kind: "alcohol" },
      { name: "Sinaasappel", amount: "2 schijfjes", kind: "boodschap" },
      { name: "Kaneelstokje", amount: "1 stuk", kind: "boodschap", search: "kaneelstokjes" },
      { name: "Kruidnagel", amount: "2 stuks", kind: "boodschap" },
      { name: "Suiker of honing", amount: "1 eetlepel", kind: "boodschap" },
    ],
    steps: ["Doe alles in een pan en verwarm op laag vuur.", "Laat 15 minuten trekken, maar laat het niet koken.", "Zeef en schenk warm in mokken."],
    batchTip: "Maak een grote pan of gebruik een slowcooker op de warmhoudstand, dan kunnen gasten zelf opscheppen.",
    colors: ["#9B1B30", "#F28C28"],
    parties: ["winterfeest", "kerstfeest", "sinterklaas"],
  },
  {
    id: "kinderpunch-warm",
    name: "Warme appel-kaneelpunch",
    alcoholFree: true,
    tagline: "De alcoholvrije glühwein, ook voor kinderen",
    glass: "Glazen mok",
    ingredients: [
      { name: "Appelsap", amount: "20 cl", kind: "boodschap" },
      { name: "Sinaasappel", amount: "1 schijfje", kind: "boodschap" },
      { name: "Kaneelstokje", amount: "1 stuk", kind: "boodschap", search: "kaneelstokjes" },
      { name: "Steranijs", amount: "1 stuk (optioneel)", kind: "boodschap" },
    ],
    steps: ["Verwarm de appelsap met de kruiden en de sinaasappel.", "Laat 10 minuten zachtjes trekken.", "Schenk warm in mokken met een kaneelstokje erin."],
    batchTip: "Voor 10 mokken: 2 liter appelsap, 3 kaneelstokjes en een hele sinaasappel in plakjes.",
    colors: ["#E8A456", "#8B4A1F"],
    parties: ["winterfeest", "kerstfeest", "sinterklaas", "kinderfeest"],
  },
  {
    id: "kinderbubbels",
    name: "Feestbubbels",
    alcoholFree: true,
    tagline: "Bruisend en feestelijk om mee te proosten",
    glass: "Champagneglas",
    ingredients: [
      { name: "Druivensap (wit)", amount: "8 cl", kind: "boodschap", search: "wit druivensap" },
      { name: "Bruiswater of 7-up", amount: "8 cl", kind: "boodschap", search: "bruisende limonade" },
      { name: "Frambozen of granaatappelpitjes", amount: "een paar", kind: "boodschap" },
    ],
    steps: ["Doe een paar frambozen in het glas.", "Schenk het druivensap erbij en vul aan met bruiswater.", "Proosten maar!"],
    batchTip: "Zet de flessen koud en schenk pas vlak voor het proosten, dan blijft het mooi bruisen.",
    colors: ["#FFF6D6", "#D7263D"],
    parties: ["kerstfeest", "winterfeest", "kinderfeest", "bruiloft", "communie", "jubileumfeest", "genderreveal"],
  },
  {
    id: "oranje-boven",
    name: "Oranje Boven",
    alcoholFree: true,
    tagline: "Knaloranje en fris, voor Koningsdag of een wedstrijd",
    glass: "Longdrinkglas",
    ingredients: [
      { name: "Sinaasappelsap", amount: "12 cl", kind: "boodschap" },
      { name: "Tonic of bruiswater", amount: "6 cl", kind: "boodschap" },
      { name: "Grenadine", amount: "1 scheutje", kind: "boodschap", search: "grenadine siroop" },
      { name: "IJsblokjes", amount: "vol glas", kind: "basis" },
    ],
    steps: ["Vul het glas met ijs en sinaasappelsap.", "Schenk de tonic erbij.", "Giet de grenadine langzaam langs de rand: die zakt naar de bodem voor een mooi kleurverloop."],
    batchTip: "Zet sap, tonic en grenadine klaar bij een emmer ijs: iedereen maakt zijn eigen glas.",
    colors: ["#FF8A1F", "#C81D25"],
    parties: ["koningsdag", "voetbalfeest", "buurtfeest", "kinderfeest"],
  },
  {
    id: "sneeuwballetje",
    name: "Sneeuwballetje",
    alcoholFree: false,
    tagline: "Advocaat met slagroom: ouderwets Hollands",
    glass: "Klein glaasje",
    ingredients: [
      { name: "Advocaat", amount: "4 cl", kind: "alcohol" },
      { name: "Slagroom", amount: "een toef", kind: "boodschap" },
      { name: "Kaneel of cacao", amount: "een snufje", kind: "boodschap" },
    ],
    steps: ["Schenk de advocaat in een klein glas.", "Zet er een toef slagroom op.", "Bestrooi met kaneel of cacao en geef er een lepeltje bij."],
    colors: ["#F6D85F", "#FFFFFF"],
    parties: ["sinterklaas", "kerstfeest", "jubileumfeest", "winterfeest"],
  },
  {
    id: "chocomel-speculaas",
    name: "Warme chocomel met speculaas",
    alcoholFree: true,
    tagline: "Een mok vol Sinterklaassfeer",
    glass: "Mok",
    ingredients: [
      { name: "Chocolademelk", amount: "25 cl", kind: "boodschap" },
      { name: "Speculaaskruiden", amount: "een snufje", kind: "boodschap" },
      { name: "Slagroom", amount: "een toef", kind: "boodschap" },
      { name: "Speculaasje", amount: "1 stuk", kind: "boodschap", search: "speculaas" },
    ],
    steps: ["Verwarm de chocolademelk met de speculaaskruiden.", "Schenk in een mok en zet er een toef slagroom op.", "Verkruimel een speculaasje erover."],
    colors: ["#7B4A2E", "#F5EBDD"],
    parties: ["sinterklaas", "winterfeest", "kerstfeest", "kinderfeest"],
  },
  {
    id: "aardbeienbowl",
    name: "Aardbeienbowl",
    alcoholFree: false,
    tagline: "Zomerse klassieker uit een grote schaal",
    glass: "Wijnglas",
    ingredients: [
      { name: "Witte wijn", amount: "10 cl", kind: "alcohol" },
      { name: "Aardbeien", amount: "4 stuks", kind: "boodschap" },
      { name: "Bruiswater of 7-up", amount: "5 cl", kind: "boodschap" },
      { name: "Verse munt", amount: "een paar blaadjes", kind: "boodschap" },
    ],
    steps: ["Snijd de aardbeien in stukjes.", "Doe ze in de bowl met de wijn en laat een uur trekken in de koelkast.", "Vul vlak voor het serveren aan met bruiswater en munt."],
    batchTip: "Voor 12 glazen: 2 flessen witte wijn, 500 gram aardbeien en 1 liter bruiswater. Maak een tweede bowl met appelsap in plaats van wijn.",
    colors: ["#F8C8C8", "#D7263D"],
    parties: ["zomerfeest", "buurtfeest", "jubileumfeest", "bruiloft", "housewarming"],
  },
  {
    id: "babyshower-punch",
    name: "Roze of blauwe punch",
    alcoholFree: true,
    tagline: "Zacht van kleur, lekker fris",
    glass: "Glas of bekertje",
    ingredients: [
      { name: "Cranberrysap (roze) of blauwe bessensiroop (blauw)", amount: "6 cl", kind: "boodschap", search: "cranberrysap" },
      { name: "Bruisende limonade", amount: "12 cl", kind: "boodschap", search: "7up" },
      { name: "Vanille-ijs of sorbetijs", amount: "1 bolletje", kind: "boodschap", search: "sorbetijs" },
    ],
    steps: ["Schenk het sap of de siroop in het glas.", "Vul aan met bruisende limonade.", "Leg er vlak voor het serveren een bolletje ijs bovenop: dat gaat mooi schuimen."],
    batchTip: "Bij een gender reveal: maak beide kleuren en zet de 'goede' pas neer na de onthulling.",
    colors: ["#F9C6D3", "#8EC5E8"],
    parties: ["babyshower", "genderreveal", "communie"],
  },
  {
    id: "espresso-martini",
    name: "Espresso martini",
    alcoholFree: false,
    tagline: "Stijlvol oppeppertje voor laat op de avond",
    glass: "Cocktailglas",
    ingredients: [
      { name: "Wodka", amount: "4 cl", kind: "alcohol" },
      { name: "Koffielikeur", amount: "2 cl", kind: "alcohol" },
      { name: "Verse espresso (afgekoeld)", amount: "3 cl", kind: "boodschap", search: "espresso koffie" },
      { name: "IJsblokjes", amount: "een handvol", kind: "basis" },
    ],
    steps: ["Doe alles met ijs in een shaker (of een goed afgesloten pot).", "Schud 15 seconden heel hard: zo krijg je het schuimlaagje.", "Zeef in het glas en leg er drie koffiebonen op."],
    colors: ["#3B2416", "#E9D8C4"],
    parties: ["vrijgezellenfeest", "bruiloft", "afscheidsfeest", "verjaardagsfeest"],
  },
];

/** Feesten waar we geen alcoholische cocktails voorstellen. */
const NO_ALCOHOL = new Set(["kinderfeest", "tienerfeest", "communie"]);

/** Drankjes die passen bij een feest: eerst mocktails, dan (indien gepast) cocktails. */
export function drinksForParty(slug: string): { mocktails: Cocktail[]; cocktails: Cocktail[] } {
  const fit = COCKTAILS.filter((c) => c.parties?.includes(slug));
  return {
    mocktails: fit.filter((c) => c.alcoholFree).slice(0, 2),
    cocktails: NO_ALCOHOL.has(slug) ? [] : fit.filter((c) => !c.alcoholFree).slice(0, 2),
  };
}
