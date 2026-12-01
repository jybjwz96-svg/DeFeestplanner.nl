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
  },
];
