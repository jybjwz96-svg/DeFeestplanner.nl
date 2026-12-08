/**
 * Spelen bij een kinderfeest-thema: spelletjes en knutselsets om te kopen (met winkelknoppen)
 * en activiteiten om zelf te doen, met een korte uitleg en wat je ervoor nodig hebt.
 * Geen prijzen en geen verzonnen producten: de "search" is alleen een zoekopdracht bij de winkel.
 */
import type { ShopIdea } from "./shopGuides";

export interface ThemeActivity {
  name: string;
  emoji: string;
  /** Hoe het werkt, in een paar zinnen. */
  how: string;
  /** Wat je nodig hebt, kort. */
  needs: string;
  /** Zoekopdracht voor het belangrijkste materiaal (voor het fotootje en de winkelknoppen). */
  search: string;
}

const g = (name: string, why: string, search: string): ShopIdea => ({
  name,
  why,
  search,
});
const a = (
  emoji: string,
  name: string,
  how: string,
  needs: string,
  search: string,
): ThemeActivity => ({ emoji, name, how, needs, search });

/** Extra spelletjes en knutselsets om te kopen, per thema (komen bij "Spelen en knutselen"). */
export const THEME_GAMES: Record<string, ShopIdea[]> = {
  "dino-feestje": [
    g(
      "Dino-eieren met verrassing",
      "Laten uitkomen in water: elk kind een eigen dino.",
      "dino eieren uitbroeden",
    ),
    g("Dino-memory", "Rustig spelletje voor tussendoor.", "dino memory spel"),
    g(
      "Dino-kleurplatenboek",
      "Voor bij binnenkomst aan tafel.",
      "dino kleurboek",
    ),
  ],
  "eenhoorn-feestje": [
    g("Eenhoorn-memory", "Lief spelletje voor kleintjes.", "eenhoorn memory"),
    g(
      "Regenboog-kraaltjesset",
      "Zelf armbandjes rijgen.",
      "kralen armbandjes maken kinderen",
    ),
    g(
      "Pin de hoorn op de eenhoorn",
      "Met blinddoek, altijd lachen.",
      "pin the horn eenhoorn spel",
    ),
  ],
  piratenfeestje: [
    g(
      "Piraten-ringwerpspel",
      "Gooi ringen om de haak.",
      "ringwerpspel kinderen",
    ),
    g(
      "Piratenspel (bordspel)",
      "Voor de rustige momenten.",
      "piraten bordspel kinderen",
    ),
    g(
      "Schatkist om te beschilderen",
      "Elk kind een eigen kistje.",
      "houten kistje beschilderen",
    ),
  ],
  prinsessenfeestje: [
    g("Prinsessen-memory", "Rustig spelletje aan tafel.", "prinsessen memory"),
    g("Toverstafjes knutselset", "Zelf een staf maken.", "toverstaf knutselen"),
    g(
      "Schmink-set",
      "Glitter en sterretjes op de wang.",
      "schmink set kinderen",
    ),
  ],
  superheldenfeestje: [
    g(
      "Medailles voor helden",
      "Na de training voor iedereen.",
      "medailles kinderen",
    ),
    g(
      "Superhelden-parcoursset",
      "Pionnen en hoepels voor de training.",
      "behendigheidsparcours kinderen",
    ),
    g(
      "Superhelden-kleurboek",
      "Voor bij binnenkomst.",
      "superhelden kleurboek",
    ),
  ],
  "ruimte-feestje": [
    g(
      "Sterrenprojector",
      "Sterrenhemel voor het verhaaltje.",
      "sterrenprojector kinderen",
    ),
    g(
      "Stomp-raketten",
      "Springen en de raket vliegt omhoog.",
      "stomp raket kinderen",
    ),
    g("Ruimte-memory", "Planeten en astronauten.", "ruimte memory spel"),
  ],
  "zeemeermin-feestje": [
    g(
      "Visspel met hengeltjes",
      "Magnetisch visjes vangen.",
      "visspel magnetisch kinderen",
    ),
    g(
      "Zeemeermin-kralenset",
      "Schelpenkettingen rijgen.",
      "zeemeermin sieraden maken",
    ),
    g("Duikspeeltjes", "Voor bij het zwembadje.", "duikspeelgoed kinderen"),
  ],
  "voetbal-kinderfeestje": [
    g(
      "Tafelvoetbal of voetbalspel",
      "Voor als het regent.",
      "voetbalspel kinderen",
    ),
    g(
      "Medailles en bekers",
      "Voor de prijsuitreiking.",
      "voetbal medailles kinderen",
    ),
    g(
      "Pionnen voor een dribbelparcours",
      "Wie dribbelt het snelst?",
      "pionnen set voetbal",
    ),
  ],
  "jungle-safari-feestje": [
    g("Dierengeluiden-spel", "Raad welk dier je hoort.", "dierengeluiden spel"),
    g(
      "Dierenmaskers knutselset",
      "Zelf een masker versieren.",
      "dierenmaskers knutselen",
    ),
    g("Jungle-memory", "Rustig spelletje aan tafel.", "dieren memory"),
  ],
  "boerderij-feestje": [
    g(
      "Plastic eieren met mandjes",
      "Voor het eieren rapen.",
      "plastic eieren mandje",
    ),
    g("Boerderij-memory", "Voor de kleintjes.", "boerderij memory"),
    g("Boerderij-kleurplaten", "Voor bij binnenkomst.", "boerderij kleurboek"),
  ],
  "brandweer-feestje": [
    g(
      "Brandweer-helmen",
      "Iedereen een echte brandweerman of -vrouw.",
      "brandweerhelm kind",
    ),
    g("Pionnen voor het parcours", "Uitzetten in de tuin.", "pionnen kinderen"),
    g("Brandweer-kleurboek", "Voor tussendoor.", "brandweer kleurboek"),
  ],
  "ridders-en-draken-feestje": [
    g(
      "Schuimzwaarden en schilden",
      "Veilig een toernooi houden.",
      "foam zwaard schild kind",
    ),
    g("Ringwerpspel", "Ridders mikken op de paal.", "ringwerpspel kinderen"),
    g(
      "Kartonnen schilden om te versieren",
      "Elk een eigen wapen.",
      "ridderschild knutselen",
    ),
  ],
  "circus-feestje": [
    g("Blikgooispel", "Kermis-klassieker.", "blikgooien spel"),
    g("Ringwerpspel", "Mikken maar.", "ringwerpspel kinderen"),
    g("Schminkset", "Clownsneuzen en gekke gezichten.", "schmink set kinderen"),
  ],
  "tovenaars-feestje": [
    g("Toverstaf knutselset", "Elk een eigen staf.", "toverstaf knutselen"),
    g(
      "Goocheldoos voor kinderen",
      "Leer samen een truc.",
      "goocheldoos kinderen",
    ),
    g(
      "Bruisballen maken",
      "Toverdrankjes die bruisen.",
      "bruisballen maken kinderen",
    ),
  ],
  "disco-kinderfeestje": [
    g("Dansmatten of dansspel", "Wie volgt de pasjes?", "dansmat kinderen"),
    g("Glow sticks", "Lichtgevend dansen.", "glow sticks"),
    g(
      "Microfoon voor karaoke",
      "Zingen als een ster.",
      "karaoke microfoon kinderen",
    ),
  ],
  "wetenschap-feestje": [
    g(
      "Kristallen kweken",
      "Groeien in een paar dagen.",
      "kristallen kweken kinderen",
    ),
    g("Vulkaan-proefset", "Spuiten maar.", "vulkaan maken set"),
    g("Loepjes", "Onderzoek alles van dichtbij.", "loep kinderen"),
  ],
  bakfeestje: [
    g(
      "Uitsteekvormpjes",
      "Koekjes in leuke vormen.",
      "uitsteekvormen koekjes kinderen",
    ),
    g("Kinderschortjes", "Elk een eigen schort.", "kinderschort"),
    g("Spuitzakjes en tuitjes", "Zelf taartjes versieren.", "spuitzak set"),
  ],
  "sportdag-feestje": [
    g("Eierlopen-set", "Lepels en eieren.", "eierlopen set"),
    g("Springtouwen", "Wie springt het langst?", "springtouw kinderen"),
    g("Medailles", "Voor iedereen.", "medailles kinderen"),
  ],
  "frozen-feestje": [
    g("Frozen-memory", "Rustig spelletje aan tafel.", "frozen memory"),
    g(
      "Sneeuwballen van stof",
      "Binnen een sneeuwballengevecht.",
      "sneeuwballen binnen speelgoed",
    ),
    g("Frozen-kleurboek", "Voor bij binnenkomst.", "frozen kleurboek"),
  ],
  "cars-feestje": [
    g("Finishvlag", "Voor elke race.", "finishvlag geblokt"),
    g("Autobaan-tape", "Plak een racebaan op de vloer.", "autobaan tape vloer"),
    g("Cars-kleurboek", "Voor tussendoor.", "cars kleurboek"),
  ],
  "toy-story-feestje": [
    g("Blikgooispel", "Sheriff houdt de punten bij.", "blikgooien spel"),
    g("Stokpaardjes", "Voor de estafette.", "stokpaard kind"),
    g("Toy Story-kleurboek", "Voor tussendoor.", "toy story kleurboek"),
  ],
  "mickey-minnie-feestje": [
    g(
      "Muizenoortjes om te versieren",
      "Elk een eigen haarband.",
      "muizenoren haarband",
    ),
    g("Mickey-memory", "Voor de kleintjes.", "mickey mouse memory"),
    g("Mickey-kleurboek", "Voor bij binnenkomst.", "mickey mouse kleurboek"),
  ],
  "stitch-feestje": [
    g("Hoelahoepen", "Wie houdt het langst vol?", "hoelahoep kinderen"),
    g("Limbo-spel", "Hoe laag kun jij?", "limbo spel"),
    g("Hawaii-kransen", "Voor de tropische sfeer.", "hawaii krans"),
  ],
  "leeuwenkoning-feestje": [
    g(
      "Verrekijkers voor kinderen",
      "Voor de safari-speurtocht.",
      "verrekijker kind",
    ),
    g(
      "Dierenmaskers knutselset",
      "Elk een eigen dier.",
      "dierenmaskers knutselen",
    ),
    g("Leeuwenkoning-kleurboek", "Voor tussendoor.", "leeuwenkoning kleurboek"),
  ],
  "spiderman-marvel-feestje": [
    g(
      "Spinnenweb-spel",
      "Kruipen zonder het web te raken.",
      "spinnenweb spel kinderen",
    ),
    g("Webschieters", "Stoere uitdeel-gadget.", "spiderman webshooter"),
    g(
      "Superhelden-maskers",
      "Om te kleuren en op te zetten.",
      "superhelden maskers knutselen",
    ),
  ],
};

/** Activiteiten om zelf te doen, per thema: korte uitleg en wat je nodig hebt. */
export const THEME_ACTIVITIES: Record<string, ThemeActivity[]> = {
  "dino-feestje": [
    a(
      "🦴",
      "Fossielen zoeken",
      "Verstop plastic dino's en botjes in een zandbak of grote bak zand. De kinderen graven ze op met een kwastje en een schepje, net als echte paleontologen.",
      "Zand, kleine dino's, kwastjes",
      "kleine dino figuren set",
    ),
    a(
      "🥚",
      "Dino-eieren uitbroeden",
      "Vries een dag van tevoren kleine dino's in ijsblokjes of ballonnen met water. Laat de kinderen ze 'uitbroeden' met lauw water en een pipetje.",
      "Ballonnen, kleine dino's, pipetjes",
      "pipetjes kinderen",
    ),
    a(
      "🎭",
      "Dino-masker knutselen",
      "Bij binnenkomst kleurt iedereen een dino-masker. Daarna draagt iedereen het masker tijdens het feest.",
      "Maskers, stiften, elastiek",
      "maskers knutselen kinderen",
    ),
    a(
      "👣",
      "Dino-voetstappen volgen",
      "Knip grote dino-voetstappen uit karton en leg een spoor door huis of tuin. Aan het eind ligt een 'dino-ei' met snoep.",
      "Karton, schaar, plastic ei",
      "plastic paaseieren vulbaar",
    ),
  ],
  "eenhoorn-feestje": [
    a(
      "💍",
      "Hoorn-ringgooien",
      "Zet een opblaasbare eenhoorn of een kegel neer en laat de kinderen om de beurt ringen om de hoorn gooien.",
      "Opblaas-eenhoorn of kegel, ringen",
      "werpringen kinderen",
    ),
    a(
      "🦄",
      "Eenhoorn-haarbandjes maken",
      "Plak een hoorn van vilt of glitterpapier op een haarband en versier hem met bloemetjes en oortjes.",
      "Haarbandjes, vilt, lijm, glitter",
      "haarbandjes knutselen",
    ),
    a(
      "🌈",
      "Zoek de regenboog",
      "Verstop gekleurde kaartjes in alle kleuren van de regenboog. Wie als eerste alle kleuren heeft, wint.",
      "Gekleurd karton",
      "gekleurd karton a4",
    ),
    a(
      "✨",
      "Glitterpotjes maken",
      "Vul een potje met water, glitter en een druppel zeep. Draai het dicht met lijm: een magisch potje om mee naar huis te nemen.",
      "Potjes, glitter, water",
      "glitter potjes knutselen",
    ),
  ],
  piratenfeestje: [
    a(
      "🗺️",
      "Schattenjacht met schatkaart",
      "Maak een schatkaart op 'oud' papier (kort in thee dopen en laten drogen). Op elke plek wacht een opdracht, aan het eind de schatkist.",
      "Papier, stiften, schatkist",
      "schatkist piraten",
    ),
    a(
      "🐊",
      "Over de plank lopen",
      "Leg een balk of touw op de grond met 'krokodillen' (kussens) eromheen. Wie valt, is af.",
      "Balk of touw, kussens",
      "evenwichtsbalk kinderen",
    ),
    a(
      "💣",
      "Kanonskogels gooien",
      "Gooi ballen in een emmer, steeds een stapje verder weg. Wie raakt het vaakst?",
      "Ballen, emmer",
      "ballenbak ballen",
    ),
    a(
      "🏴‍☠️",
      "Piratenhoed vouwen",
      "Vouw samen een hoed van krantenpapier en versier hem met een doodshoofd.",
      "Krantenpapier, stiften, stickers",
      "piraten stickers",
    ),
  ],
  prinsessenfeestje: [
    a(
      "💃",
      "Bal met stopdans",
      "Iedereen danst. Stopt de muziek, dan bevriest iedereen. Wie nog beweegt, is af.",
      "Muziek",
      "bluetooth speaker kinderen",
    ),
    a(
      "👑",
      "Eigen kroon versieren",
      "Versier een kartonnen kroon met stickers, steentjes en glitter.",
      "Kroontjes, plakstenen, stickers",
      "kroontjes knutselen",
    ),
    a(
      "🏰",
      "Kroningsceremonie",
      "Kies samen de koningin of koning van de dag. De jarige krijgt een cape en kroon en houdt een 'toespraak'.",
      "Cape, kroon",
      "cape kind",
    ),
    a(
      "📿",
      "Prinsessen-sieraden rijgen",
      "Rijg kettingen en armbandjes van grote kralen. Iedereen neemt er een mee naar huis.",
      "Kralen, elastiek",
      "kralen set kinderen",
    ),
  ],
  superheldenfeestje: [
    a(
      "🏋️",
      "Superheldentraining",
      "Een parcours met kruipen, springen en balanceren. Wie het parcours af heeft, krijgt een medaille.",
      "Pionnen, hoepels, medailles",
      "behendigheidsparcours kinderen",
    ),
    a(
      "🧸",
      "Red de knuffel",
      "Verstop knuffels die de helden moeten redden. Elk gered dier is een punt.",
      "Knuffels",
      "kleine knuffels set",
    ),
    a(
      "🦸",
      "Eigen held-logo ontwerpen",
      "Ontwerp een eigen logo op een wit T-shirt of een cape met textielstiften.",
      "Witte T-shirts, textielstiften",
      "textielstiften kinderen",
    ),
    a(
      "🎯",
      "Boeven omgooien",
      "Plak boeven op blikken of bekers en gooi ze om met zachte ballen.",
      "Blikken of bekers, ballen",
      "blikgooien spel",
    ),
  ],
  "ruimte-feestje": [
    a(
      "🚀",
      "Raket bouwen",
      "Bouw een raket van een grote doos en laat de kinderen hem samen beschilderen en versieren.",
      "Grote doos, verf, aluminiumfolie",
      "kinderverf set",
    ),
    a(
      "🌕",
      "Maanlanding",
      "Spring van 'planeet' naar 'planeet' (kussens) zonder de vloer te raken. De vloer is de ruimte!",
      "Kussens",
      "speelkussens kinderen",
    ),
    a(
      "⭐",
      "Sterrenverhaal",
      "Doe de lichten uit en zet de sterrenprojector aan. Lees een verhaal over de ruimte voor.",
      "Sterrenprojector",
      "sterrenprojector kinderen",
    ),
    a(
      "👽",
      "Alien-slijm maken",
      "Maak groen glitter-slijm: iedere astronaut neemt zijn eigen alien-slijm mee naar huis.",
      "Slijmset",
      "slijm maken set",
    ),
  ],
  "zeemeermin-feestje": [
    a(
      "🎣",
      "Visjes vangen",
      "Magnetische hengels en papieren visjes met een paperclip in een bak 'water'. Wie vangt de meeste?",
      "Hengeltjes, papier, paperclips",
      "visspel magnetisch kinderen",
    ),
    a(
      "🐚",
      "Schatten zoeken",
      "Verstop schelpen en 'parels' in een bak met zand of gekleurde rijst.",
      "Schelpen, zand of rijst",
      "schelpen decoratie",
    ),
    a(
      "💦",
      "Waterspelletjes",
      "Bij mooi weer: een zwembadje of waterspelletjes in de tuin. Denk aan handdoeken!",
      "Zwembadje, waterspeeltjes",
      "kinderzwembad",
    ),
    a(
      "🧜",
      "Schelpenketting maken",
      "Rijg schelpjes en kralen aan een draad voor een echte zeemeerminnenketting.",
      "Schelpjes met gaatje, draad",
      "schelpen kralen",
    ),
  ],
  "voetbal-kinderfeestje": [
    a(
      "🏆",
      "Penaltybokaal",
      "Om de beurt een penalty nemen. Wie mist, is af. De laatste wint de bokaal.",
      "Doeltje, bal, bokaal",
      "voetbal bokaal",
    ),
    a(
      "⚽",
      "Mini-toernooi",
      "Maak een poule met korte wedstrijdjes van vijf minuten. Hang een scorebord op.",
      "Doeltjes, hesjes",
      "voetbal hesjes kinderen",
    ),
    a(
      "🎯",
      "Dribbel-race",
      "Dribbel zo snel mogelijk om de pionnen heen. Wie heeft de snelste tijd?",
      "Pionnen, stopwatch",
      "pionnen set voetbal",
    ),
    a(
      "🥇",
      "Prijsuitreiking",
      "Sluit af met een echte prijsuitreiking met medailles voor iedereen.",
      "Medailles",
      "voetbal medailles kinderen",
    ),
  ],
  "jungle-safari-feestje": [
    a(
      "🔭",
      "Safari-speurtocht",
      "Verstop knuffeldieren of plaatjes en laat de kinderen ze zoeken met een verrekijker.",
      "Knuffeldieren, verrekijkers",
      "verrekijker kind",
    ),
    a(
      "🐒",
      "Apenkooi",
      "Zet een parcours uit met kussens en stoelen waar je de grond niet mag raken.",
      "Kussens, stoelen",
      "speelkussens kinderen",
    ),
    a(
      "🦁",
      "Dierengeluiden raden",
      "Eén kind doet een dier na, de rest raadt welk dier het is.",
      "Niets nodig",
      "dierengeluiden spel",
    ),
    a(
      "🎭",
      "Dierenmasker versieren",
      "Bij binnenkomst versiert iedereen een dierenmasker met stiften en veren.",
      "Maskers, stiften, veren",
      "dierenmaskers knutselen",
    ),
  ],
  "boerderij-feestje": [
    a(
      "🥚",
      "Eieren rapen",
      "Verstop plastic eieren in huis of tuin. De kinderen verzamelen ze in een mandje.",
      "Plastic eieren, mandjes",
      "plastic eieren mandje",
    ),
    a(
      "🐄",
      "Koe melken",
      "Vul een latex handschoen met water, prik kleine gaatjes in de vingers en laat de kinderen 'melken'.",
      "Latex handschoenen, emmer",
      "latex handschoenen",
    ),
    a(
      "🐷",
      "Dierengeluiden-memory",
      "Wie hoort welk dier? Speel geluiden af en laat de kinderen het juiste plaatje aanwijzen.",
      "Plaatjes of memory",
      "boerderij memory",
    ),
    a(
      "🚜",
      "Kinderboerderij-bezoek",
      "Ga samen naar de kinderboerderij en eet daarna taart.",
      "Niets nodig",
      "boerderij uitdeelcadeautjes",
    ),
  ],
  "brandweer-feestje": [
    a(
      "💦",
      "Blussen maar",
      "Zet bekers met 'vlammen' (rood papier) op een rij en schiet ze om met een waterpistool.",
      "Bekers, rood papier, waterpistolen",
      "waterpistool",
    ),
    a(
      "🧯",
      "Brandweer-parcours",
      "Kruip onder een tafel, klim over een bank en draag een emmer water naar de finish.",
      "Emmers, pionnen",
      "pionnen kinderen",
    ),
    a(
      "🧸",
      "Red de knuffel",
      "Verstop knuffels en laat het brandweerteam ze redden.",
      "Knuffels",
      "kleine knuffels set",
    ),
    a(
      "🚒",
      "Bezoek de kazerne",
      "Vraag bij de brandweerkazerne in de buurt of een bezoek mogelijk is.",
      "Even bellen",
      "brandweer kleurboek",
    ),
  ],
  "ridders-en-draken-feestje": [
    a(
      "🏇",
      "Riddertoernooi",
      "Steek met een zwembadnoedel een ballon van een stok of gooi ringen over een paal.",
      "Zwembadnoedels, ballonnen",
      "zwembadnoedel",
    ),
    a(
      "🛡️",
      "Schilden knutselen",
      "Laat iedereen een eigen wapen op een kartonnen schild tekenen en kleuren.",
      "Karton, stiften",
      "ridderschild knutselen",
    ),
    a(
      "🐉",
      "Versla de draak",
      "Gooi zachte ballen naar een getekende draak op een groot vel papier.",
      "Groot papier, zachte ballen",
      "zachte ballen kinderen",
    ),
    a(
      "⚔️",
      "Ridderslag",
      "Sluit af met een ridderslag met het zwaard en een medaille voor elke ridder.",
      "Zwaard, medailles",
      "medailles kinderen",
    ),
  ],
  "circus-feestje": [
    a(
      "🎪",
      "Circusvoorstelling",
      "Oefen in groepjes een act (jongleren, goochelen, clown) en geef aan het eind een voorstelling voor de ouders.",
      "Jongleerballen, goochelspullen",
      "jongleerballen",
    ),
    a(
      "🤸",
      "Koorddansen",
      "Leg een touw op de grond en loop eroverheen met een paraplu.",
      "Touw, kinderparaplu",
      "kinderparaplu",
    ),
    a(
      "🥫",
      "Kermisspelletjes",
      "Ringwerpen en blikken gooien, met een prijsje voor elke winnaar.",
      "Blikken, ringen, ballen",
      "blikgooien spel",
    ),
    a(
      "🍿",
      "Popcorn en kaartjes",
      "Maak popcorn en geef iedereen bij de deur een kaartje 'toegang circus'.",
      "Popcorn, popcornbakjes",
      "popcorn bakjes",
    ),
  ],
  "tovenaars-feestje": [
    a(
      "🧪",
      "Toverdrankjes mengen",
      "Meng limonade met kleurstof en een schepje bruispoeder. Laat de kinderen een naam voor hun drankje verzinnen.",
      "Proefbuisjes, kleurstof",
      "proefbuisjes plastic",
    ),
    a(
      "🪄",
      "Spreukenles",
      "Bedenk samen grappige spreuken en 'betover' de ouders.",
      "Toverstafjes",
      "toverstaf kind",
    ),
    a(
      "📜",
      "Zoek het toverboek",
      "Een speurtocht met raadsels als aanwijzing. Aan het eind ligt het toverboek met een verrassing.",
      "Papier, raadsels",
      "speurtocht kinderen",
    ),
    a(
      "✨",
      "Toverstaf versieren",
      "Versier een stokje met lint, glitter en kraaltjes.",
      "Stokjes, lint, glitter",
      "toverstaf knutselen",
    ),
  ],
  "disco-kinderfeestje": [
    a(
      "🧊",
      "Stopdans",
      "Als de muziek stopt, moet iedereen bevriezen. Wie beweegt, is af.",
      "Muziek",
      "bluetooth speaker kinderen",
    ),
    a(
      "🕺",
      "Dans-na-de-leider",
      "Om de beurt bedenkt iemand een move en de rest doet hem na.",
      "Muziek",
      "discolamp",
    ),
    a(
      "📸",
      "Fotohoek",
      "Maak een fotohoek met een foliegordijn en een paar gekke brillen.",
      "Foliegordijn, brillen",
      "foliegordijn",
    ),
    a(
      "🌟",
      "Glow-disco",
      "Doe de lichten uit en dans met glow sticks om je armen en nek.",
      "Glow sticks",
      "glow sticks",
    ),
  ],
  "wetenschap-feestje": [
    a(
      "🥤",
      "Mentos in cola",
      "Doe het buiten, met een veilige afstand. Spectaculair en onschuldig.",
      "Cola, Mentos",
      "mentos cola raket",
    ),
    a(
      "🌋",
      "Vulkaan",
      "Zuiveringszout met azijn en een druppel kleurstof in een flesje, omringd door zand of klei.",
      "Zuiveringszout, azijn, kleurstof",
      "vulkaan maken set",
    ),
    a(
      "🧫",
      "Slijm maken",
      "Ieder kind maakt zijn eigen kleur slijm en neemt het mee naar huis.",
      "Slijmset",
      "slijm maken set",
    ),
    a(
      "🎓",
      "Diploma jonge onderzoeker",
      "Geef iedereen aan het eind een diploma. Leuk met een foto in labjas.",
      "Diploma's, labjasjes",
      "laboratoriumjas kind",
    ),
  ],
  bakfeestje: [
    a(
      "🧁",
      "Cupcakes versieren",
      "Bak de cupcakes van tevoren; tijdens het feest gaat het om versieren en proeven.",
      "Cupcakes, glazuur, sprinkles",
      "sprinkles",
    ),
    a(
      "🏅",
      "Bakwedstrijd",
      "Iedereen presenteert zijn creatie aan een jury (de ouders). Elke taart wint iets.",
      "Medailles",
      "medailles kinderen",
    ),
    a(
      "🍪",
      "Koekjes uitsteken",
      "Rol deeg uit en steek koekjes in leuke vormen. Na het bakken versieren.",
      "Deeg, uitsteekvormpjes",
      "uitsteekvormen koekjes kinderen",
    ),
    a(
      "🥣",
      "Eigen sprinkle-bakje",
      "Leg per kind een bakje met sprinkles klaar, dat scheelt geknoei. Vraag vooraf naar allergieën.",
      "Bakjes, sprinkles",
      "sprinkles",
    ),
  ],
  "sportdag-feestje": [
    a(
      "🏃",
      "Zeskamp",
      "Zes onderdelen: zaklopen, eierlopen, blikgooien, touwtrekken, hindernisbaan en estafette. Houd de scores bij.",
      "Zakken, lepels, touw",
      "zaklopen zakken",
    ),
    a(
      "👕",
      "Gemengde teams",
      "Maak teams met verschillende leeftijden zodat het eerlijk blijft. Geef elk team een kleur.",
      "Hesjes",
      "sport hesjes kinderen",
    ),
    a(
      "🥇",
      "Prijsuitreiking",
      "Sluit af met een prijsuitreiking op een podium met medailles voor iedereen.",
      "Medailles",
      "medailles kinderen",
    ),
    a(
      "🪢",
      "Touwtrekken",
      "Twee teams, één touw en een lijn in het midden. Wie trekt de ander over de streep?",
      "Touwtrektouw",
      "touwtrektouw",
    ),
  ],
  "frozen-feestje": [
    a(
      "❄️",
      "Sneeuwballengevecht binnen",
      "Maak 'sneeuwballen' van verfrommeld wit papier of witte sokken.",
      "Wit papier of sokken",
      "sneeuwballen binnen speelgoed",
    ),
    a(
      "🧊",
      "Bevroren!",
      "Een stopdans: als de muziek stopt, bevriest iedereen. Wie beweegt is af.",
      "Muziek",
      "bluetooth speaker kinderen",
    ),
    a(
      "⛄",
      "Marshmallow-sneeuwpop",
      "Bouw een sneeuwpop van marshmallows en prikkers.",
      "Marshmallows, prikkers",
      "marshmallows",
    ),
    a(
      "💎",
      "IJskristallen zoeken",
      "Verstop doorzichtige kraaltjes in een bak met water en ijs.",
      "Glazen kraaltjes, bak",
      "decoratie steentjes transparant",
    ),
  ],
  "cars-feestje": [
    a(
      "🏁",
      "Racebaan op de vloer",
      "Bouw een racebaan van schilderstape op de vloer en laat de kinderen met autootjes racen.",
      "Schilderstape, autootjes",
      "autobaan tape vloer",
    ),
    a(
      "🛞",
      "Pitstop-spel",
      "Zo snel mogelijk 'banden' (hoepels) wisselen in teams.",
      "Hoepels",
      "hoepels kinderen",
    ),
    a(
      "🪪",
      "Rijbewijs maken",
      "Maak rijbewijzen met een foto en de naam van elke gast.",
      "Karton, foto's, plastic hoesjes",
      "lamineerhoesjes",
    ),
    a(
      "🛴",
      "Step-parcours",
      "Een loopfiets- of stepparcours in de tuin met een finishvlag.",
      "Pionnen, finishvlag",
      "finishvlag geblokt",
    ),
  ],
  "toy-story-feestje": [
    a(
      "🥫",
      "Blikgooien",
      "Blikgooien zoals op de kermis, met de jarige als 'sheriff' die de punten bijhoudt.",
      "Blikken, ballen",
      "blikgooien spel",
    ),
    a(
      "🐴",
      "Stokpaardjes-estafette",
      "Een estafette op stokpaardjes. Welk team is het eerst terug?",
      "Stokpaardjes",
      "stokpaard kind",
    ),
    a(
      "👽",
      "Red de aliens",
      "Verstop groene 'aliens' (groene ballonnen of knuffels) die gered moeten worden.",
      "Groene ballonnen",
      "groene ballonnen",
    ),
    a(
      "🧸",
      "Speelgoed-stopdans",
      "Als de muziek stopt, val je stil als speelgoed.",
      "Muziek",
      "bluetooth speaker kinderen",
    ),
  ],
  "mickey-minnie-feestje": [
    a(
      "🎀",
      "Muizenoortjes versieren",
      "Bij binnenkomst versiert iedereen een eigen haarband met oortjes.",
      "Haarbandjes, vilt, strikjes",
      "muizenoren haarband",
    ),
    a(
      "🧀",
      "Kaasjes zoeken",
      "Verstop gele kartonnen kaasjes in huis of tuin.",
      "Geel karton",
      "gekleurd karton a4",
    ),
    a(
      "🪑",
      "Stoelendans",
      "Speel stoelendans met vrolijke muziek.",
      "Stoelen, muziek",
      "bluetooth speaker kinderen",
    ),
    a(
      "🍪",
      "Muizenkoekjes maken",
      "Een rond koekje met twee kleine koekjes als oortjes, vastgeplakt met chocola.",
      "Koekjes, chocopasta",
      "uitsteekvormen rond",
    ),
  ],
  "stitch-feestje": [
    a(
      "⭕",
      "Hoelahoep-wedstrijd",
      "Wie houdt de hoepel het langst draaiende?",
      "Hoelahoepen",
      "hoelahoep kinderen",
    ),
    a(
      "🌴",
      "Limbo-dansen",
      "Dans onder een stok of touw door dat steeds lager gaat.",
      "Stok of touw",
      "limbo spel",
    ),
    a(
      "👾",
      "Eigen alien kleien",
      "Laat de kinderen hun eigen 'alien' tekenen of kleien.",
      "Klei",
      "klei kinderen",
    ),
    a(
      "🍍",
      "Tropische fruitspiesjes",
      "Rijg ananas, meloen en druiven aan een prikker.",
      "Prikkers, fruit",
      "fruitspiesjes prikkers",
    ),
  ],
  "leeuwenkoning-feestje": [
    a(
      "🦁",
      "Brulwedstrijd",
      "Wie brult het hardst als een echte leeuw?",
      "Niets nodig",
      "leeuwenmasker kind",
    ),
    a(
      "🔭",
      "Safari-speurtocht",
      "Verstop dierenknuffels in de tuin en laat de kinderen ze zoeken met een verrekijker.",
      "Knuffels, verrekijkers",
      "verrekijker kind",
    ),
    a(
      "🎭",
      "Dierenmaskers kleuren",
      "Bij binnenkomst kleurt iedereen een dierenmasker.",
      "Maskers, stiften",
      "dierenmaskers knutselen",
    ),
    a(
      "🪨",
      "Op de rots",
      "Til de jarige op zoals de leeuwenwelp op de rots (een stoel of krukje). Mooi moment voor een foto!",
      "Krukje",
      "opstapje kind",
    ),
  ],
  "spiderman-marvel-feestje": [
    a(
      "🕸️",
      "Web-parcours",
      "Span wol of touw kriskras door een gang en laat de kinderen erdoor kruipen zonder het web te raken.",
      "Wol of touw",
      "wol bollen",
    ),
    a(
      "🧦",
      "Webballen gooien",
      "Gooi 'webballen' (witte sokken) naar bekers of blikken met boeven erop.",
      "Witte sokken, bekers",
      "blikgooien spel",
    ),
    a(
      "🧸",
      "Red de knuffels",
      "Red de knuffels die vastzitten in een web van schilderstape op de muur.",
      "Schilderstape, knuffels",
      "schilderstape",
    ),
    a(
      "🦸",
      "Heldenmasker maken",
      "Ontwerp je eigen heldenmasker van vilt of karton.",
      "Vilt, elastiek, schaar",
      "vilt knutselen",
    ),
  ],
};
