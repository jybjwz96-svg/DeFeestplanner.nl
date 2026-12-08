/** Verkleedideeën per thema: wat je thuis al hebt en wat je eventueel koopt. */
export interface Outfit {
  name: string;
  fromHome: string[];
  buy: { name: string; search: string }[];
  tip?: string;
  /** Voorbeeldfoto (Unsplash-id), zie OUTFIT_PHOTOS. */
  photo?: { id: string; alt: string };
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
  /** Korte opmerking onder de outfits, bijv. over merknamen. */
  note?: string;
}

const BASE_THEMES: CostumeTheme[] = [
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
  {
    id: "disney",
    photo: { id: "photo-1524083615948-77168224375a", alt: "Zilveren kroon" },
    name: "Disney",
    emoji: "🏰",
    intro: "IJsprinses, muis met oortjes of leeuw: favoriete Disney-figuren, met spullen van thuis of een kostuum.",
    parties: ["kinderfeest", "themafeest", "carnaval", "verjaardagsfeest"],
    outfits: [
      { name: "IJsprinses (Frozen)", fromHome: ["Lichtblauwe jurk of rok", "Witte of zilveren sjaal als cape"], buy: [{ name: "Frozen-jurk", search: "frozen jurk kind" }, { name: "Tiara en vlecht", search: "frozen tiara vlecht" }], tip: "Een lange vlecht over de schouder maakt de look meteen herkenbaar." },
      { name: "Muis met oortjes (Mickey of Minnie)", fromHome: ["Zwart shirt", "Rode broek of rode rok"], buy: [{ name: "Muizenoortjes-diadeem", search: "mickey oren diadeem" }, { name: "Grote strik met stippen", search: "grote strik haar rood stippen" }], tip: "Plak witte papieren rondjes op een rode rok voor de stippen." },
      { name: "Leeuw (De Leeuwenkoning)", fromHome: ["Geel, oranje of bruin shirt en broek"], buy: [{ name: "Leeuwenoortjes of -manen", search: "leeuw oren diadeem kind" }, { name: "Leeuwenkostuum", search: "leeuw kostuum kind" }], tip: "Schmink een neusje en snorharen met een bruin oogpotlood." },
    ],
    note: "Disney, Frozen, Toy Story, Mickey en Minnie Mouse, Stitch, De Leeuwenkoning, Marvel en Spider-Man zijn merken van hun eigenaren. De Feestplanners is geen officiële partner; de namen helpen je alleen de juiste spullen te vinden.",
  },
  {
    id: "disney-helden",
    photo: { id: "photo-1636819488537-a9b1ffb315ce", alt: "Speelgoedraket op een blauwe achtergrond" },
    name: "Toy Story, Stitch en Marvel",
    emoji: "🕷️",
    intro: "Cowboy, ruimteheld, blauw ruimtewezentje of spinnenheld: stoere figuren voor kinderfeest en carnaval.",
    parties: ["kinderfeest", "themafeest", "carnaval", "verjaardagsfeest"],
    outfits: [
      { name: "Cowboy of ruimteheld (Toy Story)", fromHome: ["Geruit overhemd", "Spijkerbroek", "Laarzen"], buy: [{ name: "Cowboyhoed", search: "cowboyhoed kind" }, { name: "Ruimteheldkostuum", search: "astronaut kostuum kind" }] },
      { name: "Blauw ruimtewezentje (Stitch)", fromHome: ["Blauwe trui of pyjama"], buy: [{ name: "Stitch-onesie", search: "stitch onesie kind" }, { name: "Bloemenkrans", search: "hawaii krans" }] },
      { name: "Spinnenheld (Spider-Man)", fromHome: ["Rood en blauw shirt", "Zwarte stift voor een web op een oud shirt"], buy: [{ name: "Spider-Man-pak", search: "spiderman pak kind" }, { name: "Heldenmasker", search: "spiderman masker kind" }] },
    ],
    note: "Disney, Frozen, Toy Story, Mickey en Minnie Mouse, Stitch, De Leeuwenkoning, Marvel en Spider-Man zijn merken van hun eigenaren. De Feestplanners is geen officiële partner; de namen helpen je alleen de juiste spullen te vinden.",
  },
];

/** Foto per outfit (Unsplash, gratis licentie), op naam van de outfit. */
const OUTFIT_PHOTOS: Record<string, { id: string; alt: string }> = {
  "Aerobics-look": { id: "photo-1524594152303-9fd13543fe6e", alt: "Vrouwen dansen in een spiegelzaal" },
  "Trainingspak": { id: "photo-1760736534441-4d14bf11103e", alt: "Drie mensen in dezelfde trainingspakken" },
  "Popster": { id: "photo-1786910422101-7a6445b6ce0c", alt: "Vrouw in spijkerjasje bij neonlicht" },
  "Disco-queen": { id: "photo-1795589524532-2ee5731d4159", alt: "Vrouw in een glimmend gouden pak" },
  "Disco-king": { id: "photo-1774543465185-9bfaebc2e11b", alt: "Retro-outfit op de dansvloer" },
  "Hippie": { id: "photo-1759719441226-349c747c9bc6", alt: "Kleurrijke bloemenkransen en linten" },
  "Spook": { id: "photo-1633380170808-9404cd630e82", alt: "Iemand verkleed als wit spook" },
  "Zombie": { id: "photo-1759800916443-bb77e51208d0", alt: "Man verkleed als zombie" },
  "Heks of tovenaar": { id: "photo-1571785031504-5b6dd0cae599", alt: "Vrouw met heksenhoed" },
  "Supporter": { id: "photo-1651510351723-0f33da2eda38", alt: "Oranje vlaggetjes in de straat" },
  "Koning of koningin": { id: "photo-1768333376287-b0cec5e92e16", alt: "Man met kroon en koninklijke mantel" },
  "Oranje-gekkie": { id: "photo-1732633963365-3b52afce2ab1", alt: "Feestende menigte op straat" },
  "Boer of boerin": { id: "photo-1767980049650-6fdeda9c7597", alt: "Twee mensen met strohoeden" },
  "Clown": { id: "photo-1646279681311-a19573ca6501", alt: "Clown met een vlieger" },
  "Groepsthema": { id: "photo-1699730185428-d11054059c7f", alt: "Groep viert feest met confetti en ballonnen" },
  "Hawaii": { id: "photo-1589493693598-191812bfb14d", alt: "Vrouw in bloemetjesshirt op het strand" },
  "Strandganger": { id: "photo-1554742065-4cc8ee20f65a", alt: "Vrouw met zonnehoed en zonnebril op het strand" },
  "Ananas": { id: "photo-1496637721836-f46d116e6d34", alt: "Ananas met zonnebril" },
  "Flapper": { id: "photo-1764165067572-74737b37eaa2", alt: "Drie vrouwen in jaren-20-jurken" },
  "Gentleman": { id: "photo-1771956649334-17d62f173152", alt: "Man met vlinderdas en bretels" },
  "Gangster": { id: "photo-1533055640609-24b498dfd74c", alt: "Rij hoeden" },
  "Foute kersttrui": { id: "photo-1765934984482-f04f0b1d4098", alt: "Hond in een foute kersttrui" },
  "Toerist": { id: "photo-1452587925148-ce544e77e70d", alt: "Camera op een landkaart met foto's" },
  "Fout pak": { id: "photo-1678872844677-d650b788709b", alt: "Man in een shirt met wild patroon" },
  "Zelfbedachte held": { id: "photo-1758599543115-0c22959de50e", alt: "Man in superheldenpak op de fiets" },
  "Kinderheld": { id: "photo-1542000551557-3fd0ad0eb15f", alt: "Jongen met een groen masker" },
  "Superheld met kostuum": { id: "photo-1758599543129-f12d83d5dbae", alt: "Man in superheldenkostuum" },
  "Piraat": { id: "photo-1735720519574-b8f3ae156532", alt: "Man in piratenkostuum" },
  "Kapitein": { id: "photo-1779854141989-a1995446c828", alt: "Piratenbeeld met driesteek" },
  "IJsprinses (Frozen)": { id: "photo-1554719956-5c151ab80680", alt: "Lichtblauwe ballonnen tegen een witte muur" },
  "Muis met oortjes (Mickey of Minnie)": { id: "photo-1757381133477-306ae6ccc640", alt: "Bos kleurige ballonnen" },
  "Cowboy of ruimteheld (Toy Story)": { id: "photo-1636819488537-a9b1ffb315ce", alt: "Speelgoedraket op een blauwe achtergrond" },
  "Leeuw (De Leeuwenkoning)": { id: "photo-1600562718259-5cae2c9d2235", alt: "Leeuw in het hoge gras bij zonsondergang" },
  "Blauw ruimtewezentje (Stitch)": { id: "photo-1773146916297-c9f61093c308", alt: "Tropisch feest met bloemenkransen" },
  "Spinnenheld (Spider-Man)": { id: "photo-1767035698194-920cbe5b9f1c", alt: "Kind verkleed als superheld" },
  "Schatzoeker": { id: "photo-1489702932289-406b7782113c", alt: "Kind kijkt op een landkaart" },
};

export const COSTUME_THEMES: CostumeTheme[] = BASE_THEMES.map((t) => ({ ...t, outfits: t.outfits.map((o) => ({ ...o, photo: o.photo ?? OUTFIT_PHOTOS[o.name] })) }));
