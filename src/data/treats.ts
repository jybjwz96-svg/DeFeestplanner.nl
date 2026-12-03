/** Traktatie-ideeën voor op school of de opvang. */
export interface Treat {
  id: string;
  name: string;
  emoji: string;
  /** Gezond, half-half of snoep. */
  kind: "gezond" | "half" | "lekkers";
  /** Hoeveel werk: 1 (makkelijk) tot 3. */
  effort: 1 | 2 | 3;
  needs: { name: string; search: string }[];
  how: string;
  tip?: string;
}

export const TREAT_KINDS = [
  { id: "gezond", label: "Gezond of zonder eten" },
  { id: "half", label: "Een beetje van allebei" },
  { id: "lekkers", label: "Feestelijk lekkers" },
] as const;

export const TREATS: Treat[] = [
  {
    id: "fruitspiesjes",
    name: "Fruitspiesjes",
    emoji: "🍓",
    kind: "gezond",
    effort: 2,
    needs: [
      { name: "Druiven", search: "druiven pitloos" },
      { name: "Aardbeien of meloen", search: "aardbeien" },
      { name: "Satéprikkers", search: "sateprikkers" },
    ],
    how: "Rijg stukjes fruit aan een prikker in een vrolijke kleurvolgorde. Knip de scherpe punt eraf voor jonge kinderen.",
    tip: "Maak ze 's ochtends vers en bewaar ze koel in een bakje.",
  },
  {
    id: "mandarijn-pompoen",
    name: "Mandarijn-pompoentjes",
    emoji: "🍊",
    kind: "gezond",
    effort: 1,
    needs: [
      { name: "Mandarijnen", search: "mandarijnen" },
      { name: "Zwarte stift", search: "zwarte stift" },
    ],
    how: "Teken met een stift een grappig gezichtje op elke mandarijn. Klaar!",
  },
  {
    id: "komkommer-krokodil",
    name: "Komkommerkrokodil",
    emoji: "🐊",
    kind: "gezond",
    effort: 3,
    needs: [
      { name: "Komkommer", search: "komkommer" },
      { name: "Kaasblokjes", search: "kaasblokjes" },
      { name: "Cherrytomaatjes", search: "snoeptomaatjes" },
      { name: "Cocktailprikkers", search: "cocktailprikkers" },
    ],
    how: "Snijd een bek in de komkommer en prik er blokjes kaas en tomaatjes op als 'stekels'. De kinderen pakken er elk een prikker af.",
    tip: "Eén krokodil is genoeg voor een hele klas.",
  },
  {
    id: "rozijnen-raketjes",
    name: "Rozijnenraketjes",
    emoji: "🚀",
    kind: "gezond",
    effort: 2,
    needs: [
      { name: "Doosjes rozijnen", search: "rozijnen doosjes" },
      { name: "Gekleurd papier", search: "gekleurd papier" },
    ],
    how: "Plak een punt van papier boven op elk rozijnendoosje en een paar vlammen onderaan. Zo wordt elk doosje een raket.",
  },
  {
    id: "rijstwafel-gezichtjes",
    name: "Rijstwafel-gezichtjes",
    emoji: "😄",
    kind: "half",
    effort: 2,
    needs: [
      { name: "Rijstwafels", search: "rijstwafels" },
      { name: "Smeerkaas of zuivelspread", search: "smeerkaas" },
      { name: "Komkommer en paprika", search: "snackgroente" },
    ],
    how: "Smeer een dun laagje op elke rijstwafel en maak een gezichtje met plakjes komkommer en reepjes paprika.",
  },
  {
    id: "popcorn-zakjes",
    name: "Popcornzakjes",
    emoji: "🍿",
    kind: "half",
    effort: 1,
    needs: [
      { name: "Popcorn (zout of naturel)", search: "popcorn" },
      { name: "Uitdeelzakjes", search: "uitdeelzakjes" },
    ],
    how: "Vul kleine zakjes met popcorn en sluit ze met een sticker of lintje. Licht, goedkoop en kinderen vinden het altijd leuk.",
  },
  {
    id: "minikrentenbollen",
    name: "Mini-krentenbolletjes met vlaggetje",
    emoji: "🥯",
    kind: "half",
    effort: 1,
    needs: [
      { name: "Mini-krentenbollen", search: "mini krentenbollen" },
      { name: "Vlaggetjesprikkers", search: "vlaggetjes prikkers" },
    ],
    how: "Steek in elk bolletje een vlaggetje met de naam van de jarige. Snel klaar en vullend.",
  },
  {
    id: "cakepops",
    name: "Cakepops",
    emoji: "🍭",
    kind: "lekkers",
    effort: 3,
    needs: [
      { name: "Cake", search: "cake" },
      { name: "Smeltchocolade", search: "smeltchocolade" },
      { name: "Lollystokjes", search: "lollystokjes" },
      { name: "Spikkels", search: "spikkels" },
    ],
    how: "Verkruimel de cake, kneed er bolletjes van met een beetje roomkaas, steek er een stokje in en doop ze in gesmolten chocolade met spikkels.",
    tip: "Een avond van tevoren maken: ze moeten goed opstijven in de koelkast.",
  },
  {
    id: "versierde-koekjes",
    name: "Versierde koekjes",
    emoji: "🍪",
    kind: "lekkers",
    effort: 2,
    needs: [
      { name: "Biscuitjes of Maria-koekjes", search: "biscuits" },
      { name: "Tubes glazuur", search: "glazuur tube" },
      { name: "Spikkels", search: "spikkels" },
    ],
    how: "Versier koekjes met glazuur en spikkels. Leuk om samen met de jarige te doen de avond ervoor.",
  },
  {
    id: "zelfgemaakte-ijsjes",
    name: "Yoghurt-fruitijsjes",
    emoji: "🍦",
    kind: "half",
    effort: 2,
    needs: [
      { name: "Yoghurt", search: "volle yoghurt" },
      { name: "Diepvriesfruit", search: "diepvries fruit" },
      { name: "IJsjesvormpjes", search: "ijsvormpjes" },
    ],
    how: "Mix yoghurt met fruit, giet in vormpjes en vries een nacht in. Breng ze in een koeltas naar school (alleen als de juf een vriezer heeft of het snel opgaat).",
  },
  {
    id: "uitdeelcadeautje",
    name: "Klein cadeautje in plaats van eten",
    emoji: "🎁",
    kind: "gezond",
    effort: 1,
    needs: [
      { name: "Bellenblaas, stickers of potloodjes", search: "uitdeelcadeautjes" },
    ],
    how: "Steeds meer scholen kiezen voor een klein cadeautje in plaats van eten: bellenblaas, een gum of stickers. Geen gedoe met allergieën!",
  },
];
