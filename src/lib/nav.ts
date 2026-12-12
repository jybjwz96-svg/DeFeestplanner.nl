/**
 * Navigatie in vijf hoofdgroepen. Elke bestaande pagina blijft bereikbaar.
 * Een groep zonder items (Feestkalender) is een gewone link.
 */
export interface NavGroup {
  id: string;
  label: string;
  emoji: string;
  /** Korte uitleg wat je in deze groep vindt (bovenaan het uitklapmenu). */
  hint: string;
  href?: string;
  /** [emoji, link, naam, korte uitleg] */
  items: [string, string, string, string][];
}
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "plannen",
    label: "Feest plannen",
    emoji: "🎉",
    hint: "Kies een feest en krijg meteen je checklist",
    items: [
      ["🎉", "/feesten", "Feest kiezen", "24 feesten met kant-en-klare checklist"],
      ["🧒", "/feesten/kinderfeest", "Kinderfeestje plannen", "Kies thema en leeftijd, krijg je checklist"],
      ["📖", "/gidsen", "Feestgidsen", "Complete gids per feest: tips, hapjes en spelletjes"],
      ["✨", "/eigen-feest", "Eigen feest maken", "Beschrijf je feest, wij maken de lijst"],
      ["📋", "/mijn-planning", "Mijn planning", "Je opgeslagen feesten terugvinden"],
      ["👤", "/account", "Mijn account", "Fotomuur, verjaardagen en favorieten"],
      ["💌", "/uitnodiging", "Uitnodiging", "Mooie uitnodiging om te delen"],
      ["🤔", "/welk-feest", "Welk feest past?", "Een paar vragen, wij geven advies"],
    ],
  },
  {
    id: "hulpmiddelen",
    label: "Feesthulpjes",
    emoji: "🧰",
    hint: "Handige rekenhulpen en lijstjes",
    items: [
      ["🧮", "/hoeveel-heb-ik-nodig", "Hoeveel heb ik nodig?", "Eten, drinken en spullen per gast"],
      ["🙋", "/wie-neemt-wat-mee", "Wie neemt wat mee?", "Gasten kiezen wat ze meenemen"],
      ["🎁", "/wenslijst", "Wenslijst", "Cadeaulijst om te delen"],
      ["🎲", "/lootjes", "Lootjes trekken", "Online lootjes trekken"],
      ["🔢", "/bingo", "Feestbingo", "Bingokaarten om te printen"],
      ["✍️", "/teksten", "Hulp bij teksten", "Speeches, gedichten en kaartjes"],
      ["🙏", "/bedankkaartje", "Bedankkaartje", "Bedankje na het feest"],
      ["🎯", "/spelletjes", "Spelletjes", "Spellen voor jong en oud"],
    ],
  },
  {
    id: "shoppen",
    label: "Shoppen",
    emoji: "🛍️",
    hint: "Spullen, cadeaus en locaties vinden",
    items: [
      ["🔎", "/zoeken", "Zelf zoeken", "Zoek alles bij bol en Amazon"],
      ["🛍️", "/alles-voor-je-feest", "Alles voor je feest", "Alle spullen per categorie"],
      ["🏷️", "/aanbiedingen", "Shoppen per feest", "Boodschappen per soort feest"],
      ["🥂", "/feestdagen-thuis", "Feestdagen thuis", "Kerst, Pasen en meer thuis"],
      ["🎀", "/cadeau-ideeen", "Cadeau-ideeën", "Cadeaus voor elk feest"],
      ["🧁", "/traktaties", "Traktaties", "Traktaties voor school en werk"],
      ["🏠", "/locatie-huren", "Locatie of uitje", "Zaal, restaurant of uitje zoeken"],
    ],
  },
  {
    id: "inspiratie",
    label: "Inspiratie",
    emoji: "🎨",
    hint: "Ideeën voor sfeer, eten en verkleden",
    items: [
      ["🎨", "/inspiratie", "Stijlen en decoratie", "Kleuren, sfeer en versiering"],
      ["🎈", "/kinderfeestjes", "Kinderfeestjes", "Thema's, leeftijd en verkleden"],
      ["🦖", "/kinderfeest-thema", "Kinderfeest-thema's", "Minecraft, K-pop, dino en meer"],
      ["📸", "/suggesties", "Feestsuggesties", "Ideeën met foto's"],
      ["🍢", "/hapjes", "Hapjes", "Recepten en hoeveelheden"],
      ["🍹", "/cocktails", "Cocktails", "Met en zonder alcohol"],
      ["🎭", "/verkleden", "Verkleden", "Kostuums en ideeën"],
    ],
  },
  { id: "kalender", label: "Feestkalender", emoji: "📅", hint: "Alle feestdagen op een rij", href: "/feestkalender", items: [] },
];
