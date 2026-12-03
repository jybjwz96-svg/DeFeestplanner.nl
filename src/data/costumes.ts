/** Verkleedideeën per thema: wat je thuis al hebt en wat je eventueel koopt. */
export interface Outfit {
  name: string;
  fromHome: string[];
  buy: { name: string; search: string }[];
  tip?: string;
}

export interface CostumeTheme {
  id: string;
  name: string;
  emoji: string;
  intro: string;
  /** Feesten waar dit thema bij past. */
  parties: string[];
  /** Voorbeeldfoto (Unsplash-id). */
  photo: { id: string; alt: string };
  outfits: Outfit[];
}

export const COSTUME_THEMES: CostumeTheme[] = [
  {
    id: "jaren-80",
    photo: { id: "photo-1790015527670-375a105c6cea", alt: "Feestgangers in kleurrijke jaren-80-outfits" },
    name: "Jaren 80",
    emoji: "📼",
    intro: "Felle kleuren, grote kapsels en veel neon. Hoe drukker, hoe beter.",
    parties: ["themafeest", "verjaardagsfeest", "vrijgezellenfeest", "jubileumfeest"],
    outfits: [
      { name: "Aerobics-look", fromHome: ["Legging", "Sportshirt (liefst fel)", "Witte sokken over de legging"], buy: [{ name: "Zweetband", search: "zweetband hoofd neon" }, { name: "Beenwarmers", search: "beenwarmers neon" }], tip: "Een walkman (of oude koptelefoon) maakt het af." },
      { name: "Trainingspak", fromHome: ["Trainingsjasje", "Sneakers", "Gel in het haar"], buy: [{ name: "Fout trainingspak", search: "jaren 80 trainingspak" }] },
      { name: "Popster", fromHome: ["Spijkerjasje", "T-shirt met print", "Veel armbanden"], buy: [{ name: "Neon accessoires", search: "jaren 80 accessoires set" }] },
    ],
  },
  {
    id: "disco",
    photo: { id: "photo-1784174135236-a745082ca52a", alt: "Discobal en glitter op een feest" },
    name: "Jaren 70 disco",
    emoji: "🪩",
    intro: "Glitter, wijde pijpen en grote zonnebrillen. Klaar voor de dansvloer.",
    parties: ["themafeest", "vrijgezellenfeest", "verjaardagsfeest", "jubileumfeest"],
    outfits: [
      { name: "Disco-queen", fromHome: ["Glitterjurkje of glimmend topje", "Hoge hakken of laarzen"], buy: [{ name: "Afropruik", search: "afro pruik" }, { name: "Glitter-boa", search: "boa glitter" }] },
      { name: "Disco-king", fromHome: ["Overhemd met grote kraag (open)", "Wijde broek", "Gouden ketting"], buy: [{ name: "Grote zonnebril", search: "disco zonnebril" }] },
      { name: "Hippie", fromHome: ["Wijde broek of lange rok", "Bloemetjes-blouse"], buy: [{ name: "Peace-ketting en haarband", search: "hippie set haarband" }] },
    ],
  },
  {
    id: "halloween",
    photo: { id: "photo-1540593223609-78f7da0dd6f3", alt: "Halloweenkostuums en pompoenen" },
    name: "Halloween",
    emoji: "🎃",
    intro: "Griezelig, maar het hoeft niet moeilijk. Met een beetje schmink kom je al ver.",
    parties: ["themafeest", "kinderfeest", "tienerfeest"],
    outfits: [
      { name: "Spook", fromHome: ["Oud wit laken", "Schaar (voor de ooggaten)"], buy: [], tip: "Knip het laken op schouderhoogte af, dan blijf je niet struikelen." },
      { name: "Zombie", fromHome: ["Oude kleren die kapot mogen", "Grijze en rode make-up of oogschaduw"], buy: [{ name: "Nepbloed", search: "nepbloed" }] },
      { name: "Heks of tovenaar", fromHome: ["Zwarte kleding", "Bezem"], buy: [{ name: "Heksenhoed", search: "heksenhoed" }, { name: "Cape", search: "cape zwart verkleed" }] },
    ],
  },
  {
    id: "oranje",
    photo: { id: "photo-1636928166828-a793f6f94939", alt: "Mensen in het oranje op Koningsdag" },
    name: "Oranje",
    emoji: "🧡",
    intro: "Voor Koningsdag of een grote wedstrijd: alles mag, als het maar oranje is.",
    parties: ["koningsdag", "voetbalfeest", "buurtfeest"],
    outfits: [
      { name: "Supporter", fromHome: ["Oranje shirt", "Rood-wit-blauwe sjaal"], buy: [{ name: "Oranje pruik of hoed", search: "oranje pruik" }, { name: "Schmink rood-wit-blauw", search: "schminkstift nederlandse vlag" }] },
      { name: "Koning of koningin", fromHome: ["Nette kleding", "Rode of oranje cape (oud gordijn)"], buy: [{ name: "Kroon", search: "kroon verkleed" }] },
      { name: "Oranje-gekkie", fromHome: ["Alles wat oranje is"], buy: [{ name: "Oranje accessoires", search: "oranje feestartikelen set" }], tip: "Een oranje boa en een opblaaskroon: altijd raak." },
    ],
  },
  {
    id: "carnaval",
    photo: { id: "photo-1742541922679-95cc82ba6c7d", alt: "Kleurrijke carnavalskostuums" },
    name: "Carnaval",
    emoji: "🎭",
    intro: "Alaaf! Bij carnaval is alles goed, als je maar verkleed bent. Een groepsthema is extra leuk.",
    parties: ["carnaval", "themafeest"],
    outfits: [
      { name: "Boer of boerin", fromHome: ["Geruite blouse", "Tuinbroek of spijkerbroek", "Laarzen"], buy: [{ name: "Boerenzakdoek en strohoed", search: "boerenzakdoek strohoed" }] },
      { name: "Clown", fromHome: ["Wijde kleren in felle kleuren"], buy: [{ name: "Clownsneus en pruik", search: "clownsneus pruik" }, { name: "Schmink", search: "schmink set" }] },
      { name: "Groepsthema", fromHome: ["Dezelfde kleur kleding voor de hele groep"], buy: [{ name: "Onesie (dier)", search: "onesie volwassenen" }], tip: "Spreek met je groep één thema af, zoals Smurfen, bijen of piraten." },
    ],
  },
  {
    id: "tropical",
    photo: { id: "photo-1773146916297-c9f61093c308", alt: "Tropisch feest met bloemenkransen" },
    name: "Tropisch / Hawaii",
    emoji: "🌺",
    intro: "Zomers, kleurrijk en makkelijk: ideaal voor een tuin- of zomerfeest.",
    parties: ["zomerfeest", "themafeest", "vrijgezellenfeest", "tienerfeest"],
    outfits: [
      { name: "Hawaii", fromHome: ["Bloemetjesshirt of jurkje", "Korte broek", "Slippers"], buy: [{ name: "Bloemenkrans", search: "hawaii krans" }] },
      { name: "Strandganger", fromHome: ["Zonnebril", "Pet of zonnehoed", "Badhanddoek over de schouder"], buy: [{ name: "Opblaasbare flamingo", search: "opblaasbare flamingo" }] },
      { name: "Ananas", fromHome: ["Geel shirt"], buy: [{ name: "Ananashoed", search: "ananas hoed" }], tip: "Teken met een zwarte stift ruitjes op een oud geel shirt." },
    ],
  },
  {
    id: "gatsby",
    photo: { id: "photo-1764172321810-477e87ee95b7", alt: "Jaren-20-outfits met veren en parels" },
    name: "Jaren 20 (Gatsby)",
    emoji: "🎩",
    intro: "Chic en glamoureus: glitter, veren en pakken. Perfect voor een stijlvol feest.",
    parties: ["themafeest", "jubileumfeest", "bruiloft", "vrijgezellenfeest", "kerstfeest"],
    outfits: [
      { name: "Flapper", fromHome: ["Recht jurkje (zwart of goud)", "Parelketting"], buy: [{ name: "Veren haarband", search: "jaren 20 haarband veer" }, { name: "Lange handschoenen", search: "lange handschoenen zwart" }] },
      { name: "Gentleman", fromHome: ["Pak of nette broek met gilet", "Wit overhemd"], buy: [{ name: "Bretels en vlinderdas", search: "bretels vlinderdas set" }, { name: "Flaphoed", search: "gatsby hoed" }] },
      { name: "Gangster", fromHome: ["Krijtstreeppak of donkere kleding"], buy: [{ name: "Gangsterhoed", search: "gangster hoed" }] },
    ],
  },
  {
    id: "fout",
    photo: { id: "photo-1671221767273-943f75c891f9", alt: "Foute feestoutfits in felle kleuren" },
    name: "Fout feest",
    emoji: "🕶️",
    intro: "Hoe lelijker, hoe beter! Duik in je kast of de kringloopwinkel.",
    parties: ["themafeest", "kerstfeest", "verjaardagsfeest", "afscheidsfeest"],
    outfits: [
      { name: "Foute kersttrui", fromHome: ["Kersttrui (hoe meer lichtjes hoe beter)"], buy: [{ name: "Foute kersttrui", search: "foute kersttrui" }] },
      { name: "Toerist", fromHome: ["Sokken in sandalen", "Heuptasje", "Camera om de nek"], buy: [{ name: "Grote zonnehoed", search: "zonnehoed" }] },
      { name: "Fout pak", fromHome: ["Overhemd met wild patroon", "Te korte broek"], buy: [{ name: "Fout kostuum", search: "fout kostuum" }], tip: "Kringloopwinkels zijn een goudmijn voor een fout feest." },
    ],
  },
  {
    id: "superhelden",
    photo: { id: "photo-1767035698194-920cbe5b9f1c", alt: "Kind verkleed als superheld" },
    name: "Superhelden",
    emoji: "🦸",
    intro: "Voor jong en oud. Met een cape en een masker ben je al een held.",
    parties: ["kinderfeest", "themafeest", "verjaardagsfeest"],
    outfits: [
      { name: "Zelfbedachte held", fromHome: ["Sportkleding in één kleur", "Oud T-shirt"], buy: [{ name: "Cape en masker", search: "superheld cape masker" }], tip: "Knip een logo uit vilt en plak het op je shirt." },
      { name: "Kinderheld", fromHome: ["Legging en shirt"], buy: [{ name: "Superhelden-verkleedset kind", search: "superheld verkleedset kind" }] },
      { name: "Superheld met kostuum", fromHome: [], buy: [{ name: "Superhelden kostuum", search: "superhelden kostuum" }] },
    ],
  },
  {
    id: "piraten",
    photo: { id: "photo-1763363784076-b1a30c5335f0", alt: "Piratenkostuum met hoed" },
    name: "Piraten",
    emoji: "🏴‍☠️",
    intro: "Ahoy! Makkelijk met spullen van thuis, en leuk voor kinderfeestjes.",
    parties: ["kinderfeest", "themafeest", "verjaardagsfeest"],
    outfits: [
      { name: "Piraat", fromHome: ["Gestreept shirt", "Driekwart broek", "Bandana of sjaaltje"], buy: [{ name: "Ooglapje en haak", search: "piraten set ooglap" }] },
      { name: "Kapitein", fromHome: ["Lange jas", "Laarzen", "Riem"], buy: [{ name: "Piratenhoed", search: "piratenhoed" }] },
      { name: "Schatzoeker", fromHome: ["Oude kleren", "Een zelfgemaakte schatkaart"], buy: [{ name: "Gouden munten", search: "chocolade munten" }] },
    ],
  },
];
