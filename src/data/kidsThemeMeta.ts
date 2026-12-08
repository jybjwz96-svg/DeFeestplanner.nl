/**
 * Extra gegevens per kinderfeest-thema (8 dec 2026): leeftijd, soort feest (voor de filters),
 * taart- en traktatie-ideeën, extra veelgestelde vragen, vergelijkbare thema's, een passende
 * uitnodigingsstijl en de verkleedpagina voor kinderen.
 * Leeftijden zijn een richtlijn op basis van het publiek van het thema, geen officieel advies.
 */
export type KidsTag = "thuis" | "buiten" | "actief" | "rustig" | "creatief";

export const KIDS_TAGS: { id: KidsTag; label: string }[] = [
  { id: "thuis", label: "Thuis" },
  { id: "buiten", label: "Buiten" },
  { id: "actief", label: "Actief" },
  { id: "rustig", label: "Rustig" },
  { id: "creatief", label: "Creatief" },
];

/** Leeftijdsgroepen voor de filters en de leeftijdspagina's (/kinderfeestjes/<slug>). */
export const AGE_BANDS: { slug: string; label: string; min: number; max: number }[] = [
  { slug: "2-3-jaar", label: "2-3 jaar", min: 2, max: 3 },
  { slug: "4-5-jaar", label: "4-5 jaar", min: 4, max: 5 },
  { slug: "6-7-jaar", label: "6-7 jaar", min: 6, max: 7 },
  { slug: "8-9-jaar", label: "8-9 jaar", min: 8, max: 9 },
  { slug: "10-12-jaar", label: "10-12 jaar", min: 10, max: 12 },
];

export interface KidsThemeMeta {
  age: [number, number];
  tags: KidsTag[];
  /** Twee makkelijke taart- of traktatie-ideeën. */
  cake: [string, string];
  /** Extra vragen (bovenop de vragen in het thema zelf). */
  faq?: { q: string; a: string }[];
  /** Vergelijkbare thema's (slugs). */
  related: string[];
  /** Feeststijl voor de uitnodigingsmaker (id uit src/data/styles.ts). */
  invite: string;
  /** Verkleedpagina voor kinderen (slug onder /verkleden/). */
  costumeKids?: string;
}

const m = (age: [number, number], tags: KidsTag[], cake: [string, string], related: string[], invite: string, costumeKids?: string, faq?: KidsThemeMeta["faq"]): KidsThemeMeta => ({ age, tags, cake, related, invite, costumeKids, faq });

export const KIDS_THEME_META: Record<string, KidsThemeMeta> = {
  // Bestaande thema's
  "dino-feestje": m([3, 8], ["thuis", "buiten", "actief"], ["Groene taart met dinofiguurtjes en 'aarde' van verkruimelde koekjes", "Dino-eieren: gevulde eieren of mozzarella-bolletjes in een nestje"], ["jungle-safari-feestje", "wetenschap-feestje", "boerderij-feestje"], "avontuur", "dierenpak-kind", [
    { q: "Hoe maak je een makkelijke dinotaart?", a: "Bak een ronde cake, bedek hem met groen glazuur en strooi er verkruimelde chocoladekoekjes overheen als aarde. Zet er schone speelgoeddino's op." },
    { q: "Wat zijn leuke dinospelletjes binnen?", a: "Dino-eieren uitbroeden in warm water, een dino-memory en 'loop als een dino': de anderen raden welke dino je bent." },
  ]),
  "eenhoorn-feestje": m([3, 8], ["thuis", "rustig", "creatief"], ["Witte taart met een gouden hoorn van fondant en pastelkleurige 'manen'", "Regenboog-fruitspiesjes van aardbei, mandarijn, kiwi en druif"], ["prinsessenfeestje", "zeemeermin-feestje", "paardenfeestje"], "pastel", "prinsessenjurk-kind", [
    { q: "Voor welke leeftijd is een eenhoornfeestje?", a: "Vooral voor kinderen van 3 tot 8 jaar." },
    { q: "Welke kleuren passen bij een eenhoornfeest?", a: "Pastelroze, lila, mint en lichtblauw, met een beetje goud of glitter." },
  ]),
  piratenfeestje: m([4, 10], ["thuis", "buiten", "actief"], ["Schatkisttaart: een rechthoekige cake vol chocolademunten", "Piratenschepen van een halve meloen met een zeiltje van een prikker"], ["ridders-en-draken-feestje", "zeemeermin-feestje", "survival-feestje"], "avontuur", "piratenpak-kind", [
    { q: "Voor welke leeftijd is een piratenfeestje?", a: "Vooral voor kinderen van 4 tot 10 jaar." },
    { q: "Wat eet je op een piratenfeestje?", a: "Vissticks of 'haaienvinnen' (tortillachips), meloenschepen en een schatkisttaart vol chocolademunten." },
  ]),
  prinsessenfeestje: m([3, 8], ["thuis", "rustig", "creatief"], ["Kasteeltaart met ijshoorntjes als torens", "Kroontjes-koekjes met suikerparels"], ["eenhoorn-feestje", "frozen-feestje", "beautyfeestje"], "sprookje", "prinsessenjurk-kind", [
    { q: "Voor welke leeftijd is een prinsessenfeestje?", a: "Vooral voor kinderen van 3 tot 8 jaar. Ook jongens zijn welkom als prins of ridder." },
    { q: "Kun je Disney-prinsessen gebruiken?", a: "Ja, laat iedereen verkleden als hun favoriete prinses. Bij het Frozen-feestje vind je ideeën voor Elsa en Anna." },
  ]),
  superheldenfeestje: m([4, 10], ["thuis", "buiten", "actief"], ["Taart met een zelfgemaakt heldenlogo van fondant", "Heldenspiesjes: druiven en kaas in de kleuren rood, blauw en geel"], ["spiderman-marvel-feestje", "dc-superhelden-feestje", "politie-feestje"], "kleurrijk", "superheldenkostuum-kind", [
    { q: "Voor welke leeftijd is een superheldenfeestje?", a: "Vooral voor kinderen van 4 tot 10 jaar." },
    { q: "Hoe maak je zelf capes?", a: "Knip een rechthoek uit vilt of een oud T-shirt en plak er een zelfbedacht logo op. Het bandje kan met klittenband, zodat de cape veilig loslaat." },
  ]),
  "ruimte-feestje": m([4, 10], ["thuis", "rustig", "creatief"], ["Planeettaart met donkerblauw glazuur en zilveren sterretjes", "Raketten van fruit: een banaan met aardbeien en mandarijnpartjes"], ["wetenschap-feestje", "glow-in-the-dark-feestje", "toy-story-feestje"], "avontuur", "beroepen-verkleedkleding-kind", [
    { q: "Hoe maak je een raket van karton?", a: "Neem een grote doos of een paar wc-rollen, plak er een punt van karton op en beschilder hem. Met aluminiumfolie en stickers wordt het een echte raket." },
    { q: "Wat doe je op een ruimtefeestje?", a: "Raketten bouwen van karton, een sterrenhemel maken met glow-in-the-dark-sterren en een astronautentraining." },
  ]),
  "zeemeermin-feestje": m([3, 8], ["thuis", "rustig", "creatief"], ["Oceaantaart met blauw glazuur en schelpjes van chocolade", "Blauwe gelatinepudding met gummy-visjes"], ["eenhoorn-feestje", "prinsessenfeestje", "piratenfeestje"], "pastel", "prinsessenjurk-kind", [
    { q: "Voor welke leeftijd is een zeemeerminfeestje?", a: "Vooral voor kinderen van 3 tot 8 jaar." },
    { q: "Kan een zeemeerminfeestje in het zwembad?", a: "Ja, een zwembadfeest of een badje in de tuin past perfect. Zorg altijd voor toezicht bij het water." },
  ]),
  "voetbal-kinderfeestje": m([5, 12], ["buiten", "actief"], ["Voetbalveldtaart met groen glazuur en witte lijnen", "Voetbal-cupcakes met zwart-wit fondant"], ["sportdag-feestje", "brawl-stars-feestje", "survival-feestje"], "kleurrijk", undefined, [
    { q: "Voor welke leeftijd is een voetbalfeestje?", a: "Van ongeveer 5 tot 12 jaar. Voor jonge kinderen houd je de wedstrijden kort." },
    { q: "Hoe organiseer je een voetbaltoernooi voor kinderen?", a: "Maak kleine teams van drie of vier, speel korte wedstrijden van vijf minuten en laat iedereen een keer keepen. Een penaltyschieting is een mooie afsluiter." },
  ]),
  "jungle-safari-feestje": m([3, 8], ["thuis", "buiten", "actief"], ["Jungletaart met groene bladeren van fondant en dierenfiguurtjes", "Apenbroodjes: bananen met chocolade en spikkels"], ["dino-feestje", "leeuwenkoning-feestje", "boerderij-feestje"], "tropical", "dierenpak-kind", [
    { q: "Hoe maak je een verrekijker voor een safari?", a: "Plak twee wc-rollen aan elkaar, beschilder ze en maak er een touwtje aan. Elk kind heeft zo een eigen verrekijker voor de safaritocht." },
    { q: "Wat doe je op een safarifeest?", a: "Een safaritocht met verrekijkers, dierengeluiden raden en dieren zoeken die in huis of tuin verstopt zijn." },
  ]),
  "boerderij-feestje": m([2, 6], ["buiten", "actief", "rustig"], ["Taart met een omheining van koekjesstokjes en dierenfiguurtjes", "Wortel-traktatie: mandarijnen met een blaadje als wortel"], ["jungle-safari-feestje", "paardenfeestje", "dino-feestje"], "landelijk", "dierenpak-kind", [
    { q: "Wat doe je op een boerderijfeestje thuis?", a: "Dierengeluiden raden, plastic eitjes zoeken, 'koe melken' met een handschoen vol water en een knuffelboerderij bouwen." },
    { q: "Kun je een boerderijfeest op een kinderboerderij vieren?", a: "Ja, veel kinderboerderijen hebben een kinderfeestprogramma. Vraag naar de mogelijkheden en het aantal kinderen." },
  ]),
  "brandweer-feestje": m([3, 8], ["buiten", "actief"], ["Brandweerautotaart van een rechthoekige cake met rood glazuur", "Vuurvlam-traktatie: oranje en gele fruitspiesjes"], ["politie-feestje", "superheldenfeestje", "cars-feestje"], "kleurrijk", "politie-brandweer-kostuum-kind", [
    { q: "Wat zijn leuke brandweerspelletjes?", a: "Blussen met waterpistolen op blikken, een emmer-estafette en een reddingsparcours voor knuffels." },
    { q: "Kun je een brandweerkazerne bezoeken?", a: "Sommige kazernes hebben open dagen of ontvangen schoolgroepen. Vraag het na bij de kazerne in de buurt; een kinderfeest is niet altijd mogelijk." },
  ]),
  "ridders-en-draken-feestje": m([4, 9], ["thuis", "buiten", "actief"], ["Kasteeltaart met torens van ijshoorntjes", "Drakeneieren: gekleurde gekookte eieren of chocolade-eitjes"], ["piratenfeestje", "tovenaars-feestje", "prinsessenfeestje"], "sprookje", "heksen-tovenaars-kostuum-kind", [
    { q: "Hoe maak je een schild van karton?", a: "Knip een schild uit een doos, plak een handvat van tape aan de achterkant en laat de kinderen het beschilderen met een eigen wapen." },
    { q: "Wat zijn leuke riddersspellen?", a: "Een steekspel met zachte schuimstokken, ringsteken, een draak verslaan (pinata) en een schild versieren." },
  ]),
  "circus-feestje": m([3, 8], ["thuis", "buiten", "actief", "creatief"], ["Circustenttaart met rood-witte strepen", "Popcorn in rood-witte zakjes"], ["disco-kinderfeestje", "sportdag-feestje", "knutselfeestje"], "kleurrijk", "carnavalskostuum-kind", [
    { q: "Hoe maak je een clownsschmink?", a: "Een witte basis met een sponsje, een rode neus en grote wenkbrauwen. Met schminkstiften lukt het ook zonder ervaring." },
    { q: "Wat doe je op een circusfeestje?", a: "Jongleren met doekjes, koorddansen over een touw op de grond, schminken als clown en een voorstelling voor de ouders." },
  ]),
  "tovenaars-feestje": m([5, 10], ["thuis", "rustig", "creatief"], ["Taart met een heksenhoed van een ijshoorntje", "Toverdrankjes: limonade met een bruisend snoepje"], ["harry-potter-feestje", "ridders-en-draken-feestje", "wetenschap-feestje"], "sprookje", "heksen-tovenaars-kostuum-kind", [
    { q: "Welke goocheltruc kunnen kinderen leren?", a: "De verdwijnende munt, een kaarttruc met een vooraf gekozen kaart of een toverstaf die aan je hand 'vastplakt'. Oefen ze samen kort van tevoren." },
    { q: "Wat doe je op een heksen- en tovenaarsfeest?", a: "Toverstaven versieren, toverdrankjes maken, een goocheltruc leren en een spreuk bedenken." },
  ]),
  "disco-kinderfeestje": m([5, 12], ["thuis", "actief"], ["Discobaltaart met zilveren suikerparels", "Glitter-cupcakes met eetbare glitter"], ["popster-karaoke-feestje", "k-pop-feestje", "glow-in-the-dark-feestje"], "disco", "schmink-en-accessoires-kind", [
    { q: "Welke muziek draai je op een kinderdisco?", a: "Nummers die de kinderen kennen en kunnen meezingen, afgewisseld met dansspelletjes zoals stopdans en de limbo. Maak de playlist samen met de jarige." },
    { q: "Wat heb je nodig voor een kinderdisco?", a: "Een discolamp of discobal, een speaker met een playlist, glitteraccessoires en een paar dansspelletjes zoals stopdans." },
  ]),
  "wetenschap-feestje": m([6, 12], ["thuis", "creatief"], ["Taart met een 'vulkaan' van chocolade en rode suikerspinsel-lava", "Proefbuisjes gevuld met snoepjes"], ["slijmfeestje", "ruimte-feestje", "dino-feestje"], "modern", "beroepen-verkleedkleding-kind", [
    { q: "Wat heb je nodig voor proefjes?", a: "Baking soda, azijn, kleurstof, afwasmiddel, bekertjes, schorten en veiligheidsbrillen. Een proefjesdoos voor kinderen heeft alles bij elkaar." },
    { q: "Welke proefjes zijn veilig voor een kinderfeest?", a: "Een vulkaan van baking soda en azijn, kleurrijke melkproef met afwasmiddel en slijm maken. Altijd onder toezicht en niets opeten." },
  ]),
  bakfeestje: m([5, 12], ["thuis", "rustig", "creatief"], ["Cupcakes die de kinderen zelf versieren", "Koekjes in de vorm van het leeftijdscijfer"], ["knutselfeestje", "beautyfeestje", "prinsessenfeestje"], "pastel", "beroepen-verkleedkleding-kind", [
    { q: "Wat bak je met kinderen op een feestje?", a: "Cupcakes, koekjes of pizzaatjes: iets wat snel klaar is en wat ze zelf mogen versieren." },
    { q: "Hoe organiseer je een bakfeest thuis?", a: "Bak de cupcakes of koekjes van tevoren en laat de kinderen ze versieren. Zo heb je geen wachttijd voor de oven." },
  ]),
  "sportdag-feestje": m([5, 12], ["buiten", "actief"], ["Taart met een medaille van chocoladefondant", "Gezonde sportdrankjes: water met fruit in flesjes"], ["voetbal-kinderfeestje", "survival-feestje", "sonic-feestje"], "kleurrijk", undefined, [
    { q: "Hoe zorg je dat iedereen wint op een sportdag?", a: "Werk met teams en een stempelkaart in plaats van een winnaar per spel. Aan het eind krijgt iedereen een medaille." },
    { q: "Welke onderdelen passen bij een sportdag?", a: "Zaklopen, eierlopen, touwtrekken, een estafette en sjoelen. Met een medaille voor iedereen." },
  ]),
  "frozen-feestje": m([3, 8], ["thuis", "rustig", "creatief"], ["Ijsblauwe taart met sneeuwvlokken van fondant", "Sneeuwballen: kokosballetjes of witte chocoladesnoepjes"], ["prinsessenfeestje", "eenhoorn-feestje", "encanto-feestje"], "winterwonderland", "prinsessenjurk-kind", [{ q: "Wat doe je op een Frozen-feestje?", a: "Sneeuwballen gooien met witte sokken, een ijsprinsessendans, sneeuwvlokken knutselen en 'bevriezen' bij stopdans." }]),
  "cars-feestje": m([3, 8], ["thuis", "buiten", "actief"], ["Racebaantaart met speelgoedautootjes", "Verkeerslicht-traktatie: rode, gele en groene druiven op een prikker"], ["brandweer-feestje", "toy-story-feestje", "super-mario-feestje"], "kleurrijk", undefined, [{ q: "Voor welke leeftijd is een Cars-feestje?", a: "Vooral voor kinderen van 3 tot 8 jaar." }, { q: "Hoe maak je een racebaan thuis?", a: "Plak met schilderstape een weg op de vloer, of teken hem met stoepkrijt buiten. Met pionnen en een vlag heb je meteen een finish." }]),
  "toy-story-feestje": m([3, 8], ["thuis", "actief"], ["Taart met een sheriffster van fondant", "Wolkjes-cupcakes met blauw en wit glazuur"], ["cars-feestje", "ruimte-feestje", "mickey-minnie-feestje"], "avontuur", undefined, [{ q: "Wat doe je op een Toy Story-feestje?", a: "Een sheriffster verdienen bij een parcours, ringwerpen, knuffels redden en verkleden als cowboy of astronaut." }, { q: "Wat eet je op een Toy Story-feestje?", a: "Wolkjes-cupcakes, 'buitenaardse' groene druiven en een taart met een sheriffster." }]),
  "mickey-minnie-feestje": m([2, 6], ["thuis", "rustig"], ["Taart met twee ronde 'oren' van chocoladekoekjes", "Stippen-cupcakes in rood en wit"], ["toy-story-feestje", "bluey-feestje", "paw-patrol-feestje"], "kleurrijk", "dierenpak-kind", [{ q: "Voor welke leeftijd is een Mickey- en Minnie-feestje?", a: "Vooral voor peuters en kleuters van 2 tot 6 jaar." }, { q: "Welke kleuren passen bij Mickey en Minnie?", a: "Rood, zwart en wit voor Mickey; roze, rood en wit met stippen voor Minnie." }]),
  "stitch-feestje": m([4, 10], ["thuis", "buiten", "actief"], ["Blauwe taart met tropische bloemen", "Tropische fruitspiesjes met ananas en mango"], ["jungle-safari-feestje", "zeemeermin-feestje", "encanto-feestje"], "tropical", undefined, [{ q: "Wat doe je op een Stitch-feestje?", a: "Een Hawaii-dans met bloemenkransen, een waterspelletje in de tuin en een speurtocht naar 'buitenaardse' schatten." }, { q: "Wat eet je op een Stitch-feestje?", a: "Tropisch fruit zoals ananas en mango, blauwe cupcakes en limonade met een parapluutje." }]),
  "leeuwenkoning-feestje": m([3, 8], ["thuis", "buiten", "actief"], ["Taart met een leeuwenmanen-rand van oranje glazuur", "Savannetraktatie: dierenkoekjes in een zakje"], ["jungle-safari-feestje", "dino-feestje", "boerderij-feestje"], "tropical", "dierenpak-kind", [{ q: "Voor welke leeftijd is een Leeuwenkoning-feestje?", a: "Vooral voor kinderen van 3 tot 8 jaar." }, { q: "Wat doe je op een Leeuwenkoning-feestje?", a: "Dierengeluiden raden, een savanne-speurtocht, leeuwenmanen knutselen van papier en meezingen op de liedjes." }]),
  "spiderman-marvel-feestje": m([4, 10], ["thuis", "buiten", "actief"], ["Rode taart met een spinnenweb van zwart glazuur", "Web-cupcakes met een web van witte chocolade"], ["superheldenfeestje", "dc-superhelden-feestje", "politie-feestje"], "kleurrijk", "superheldenkostuum-kind", [{ q: "Wat doe je op een Spider-Man-feestje?", a: "Een web-parcours van wol, 'webballen' gooien, knuffels redden en een heldenmasker knutselen." }, { q: "Hoe maak je een spinnenwebtaart?", a: "Bedek een ronde taart met rood glazuur en spuit er een web van zwart of wit glazuur op. Trek met een prikker lijnen van het midden naar buiten." }]),

  // Nieuwe thema's
  "minecraft-feestje": m([6, 12], ["thuis", "buiten", "actief", "creatief"], ["Grasbloktaart: vierkante cake met groen en bruin glazuur", "Pixel-snoepjes: blokjes kaas, meloen en brownie op een prikker"], ["roblox-feestje", "lego-feestje", "super-mario-feestje"], "avontuur", "carnavalskostuum-kind"),
  "pokemon-feestje": m([5, 12], ["thuis", "buiten", "actief"], ["Rood-witte taart met een zwarte streep en een witte knop", "Gele cupcakes met bliksemschichtjes van fondant"], ["super-mario-feestje", "minecraft-feestje", "sonic-feestje"], "kleurrijk", "carnavalskostuum-kind"),
  "k-pop-feestje": m([6, 12], ["thuis", "actief"], ["Roze-paarse drip-taart met glitter", "Popster-cupcakes met een sterretje erop"], ["popster-karaoke-feestje", "disco-kinderfeestje", "glow-in-the-dark-feestje"], "neon", "schmink-en-accessoires-kind"),
  "paw-patrol-feestje": m([2, 6], ["thuis", "buiten", "actief"], ["Taart met een pootje van chocolade", "Hondenbotkoekjes"], ["bluey-feestje", "brandweer-feestje", "politie-feestje"], "kleurrijk", "dierenpak-kind"),
  "super-mario-feestje": m([5, 10], ["thuis", "buiten", "actief"], ["Rode paddenstoeltaart met witte stippen", "Vraagtekenblok-koekjes met geel glazuur"], ["sonic-feestje", "pokemon-feestje", "minecraft-feestje"], "kleurrijk", "carnavalskostuum-kind"),
  "roblox-feestje": m([7, 12], ["thuis", "buiten", "actief"], ["Vierkante taart met een avatar-gezichtje", "Blokjescupcakes"], ["minecraft-feestje", "fortnite-feestje", "lego-feestje"], "neon"),
  "harry-potter-feestje": m([8, 12], ["thuis", "rustig", "creatief"], ["Taart in de vier huiskleuren", "Toverstaafjes: soepstengels in chocolade met spikkels"], ["tovenaars-feestje", "wednesday-feestje", "wetenschap-feestje"], "sprookje", "heksen-tovenaars-kostuum-kind"),
  "glow-in-the-dark-feestje": m([6, 12], ["thuis", "actief"], ["Neon-taart met fel glazuur", "Lichtgevende drankjes met een led-ijsblokje"], ["disco-kinderfeestje", "k-pop-feestje", "ruimte-feestje"], "neon", "schmink-en-accessoires-kind"),
  "bluey-feestje": m([2, 6], ["thuis", "actief"], ["Lichtblauwe taart met oranje oren", "Fruitbakje met blauwe bessen en mandarijn"], ["paw-patrol-feestje", "mickey-minnie-feestje", "boerderij-feestje"], "kleurrijk", "dierenpak-kind"),
  paardenfeestje: m([5, 10], ["buiten", "actief", "creatief"], ["Taart met een hoefijzer van fondant", "Hoefijzerkoekjes en appelpartjes"], ["eenhoorn-feestje", "boerderij-feestje", "prinsessenfeestje"], "landelijk", "dierenpak-kind"),
  slijmfeestje: m([6, 12], ["thuis", "creatief"], ["Drip-taart met groene 'slijm' van glazuur", "Groene gelatinepudding in bekertjes"], ["wetenschap-feestje", "knutselfeestje", "glow-in-the-dark-feestje"], "neon"),
  "popster-karaoke-feestje": m([6, 12], ["thuis", "actief"], ["Taart met een microfoontopper en glitter", "Sterrencupcakes met zilveren parels"], ["k-pop-feestje", "disco-kinderfeestje", "beautyfeestje"], "disco", "schmink-en-accessoires-kind"),
  "fortnite-feestje": m([12, 12], ["buiten", "actief"], ["Paarse taart met een lama van fondant", "Energierepen en fruit in 'loot'-zakjes"], ["roblox-feestje", "brawl-stars-feestje", "survival-feestje"], "neon"),
  "sonic-feestje": m([6, 10], ["buiten", "actief"], ["Blauwe taart met gouden ringen van donuts", "Mini-donuts als gouden ringen"], ["super-mario-feestje", "pokemon-feestje", "sportdag-feestje"], "kleurrijk"),
  "brawl-stars-feestje": m([8, 12], ["buiten", "actief"], ["Gele taart met een ster van fondant", "Sterrenkoekjes"], ["fortnite-feestje", "voetbal-kinderfeestje", "roblox-feestje"], "neon"),
  "lego-feestje": m([5, 10], ["thuis", "rustig", "creatief"], ["Bouwsteentaart: rechthoekige cake met rondjes van snoep", "Chocolade in bouwsteenvormpjes"], ["minecraft-feestje", "knutselfeestje", "ridders-en-draken-feestje"], "kleurrijk"),
  "encanto-feestje": m([4, 9], ["thuis", "buiten", "creatief"], ["Bloementaart met eetbare bloemen of fondant", "Arepa-hapjes: kleine maïsbroodjes met kaas"], ["frozen-feestje", "stitch-feestje", "prinsessenfeestje"], "kleurrijk", "prinsessenjurk-kind"),
  "minions-feestje": m([4, 9], ["thuis", "actief"], ["Gele taart met een bril van fondant", "Bananen met chocolade en spikkels"], ["super-mario-feestje", "toy-story-feestje", "circus-feestje"], "kleurrijk", "carnavalskostuum-kind"),
  "wednesday-feestje": m([9, 12], ["thuis", "rustig"], ["Zwart-witte taart met een kanten rand", "Zwarte cupcakes met wit glazuur"], ["harry-potter-feestje", "tovenaars-feestje", "disco-kinderfeestje"], "zwart-wit", "halloweenkostuum-kind"),
  "dc-superhelden-feestje": m([4, 10], ["thuis", "buiten", "actief"], ["Zwart-gele taart met een vleermuis van fondant", "Heldenspiesjes in rood en blauw"], ["superheldenfeestje", "spiderman-marvel-feestje", "politie-feestje"], "kleurrijk", "superheldenkostuum-kind"),
  "politie-feestje": m([4, 9], ["thuis", "buiten", "actief"], ["Taart met een politiester van fondant", "Donuts, de bekende agenten-traktatie"], ["brandweer-feestje", "superheldenfeestje", "survival-feestje"], "kleurrijk", "politie-brandweer-kostuum-kind"),
  "survival-feestje": m([8, 12], ["buiten", "actief"], ["Taart met een kampvuur van chocoladestokjes", "Marshmallows roosteren of broodjes aan een stok"], ["piratenfeestje", "sportdag-feestje", "fortnite-feestje"], "avontuur"),
  beautyfeestje: m([6, 12], ["thuis", "rustig", "creatief"], ["Roze taart met suikerparels", "Fruitmocktails met een rietje en een parapluutje"], ["knutselfeestje", "popster-karaoke-feestje", "prinsessenfeestje"], "pastel", "schmink-en-accessoires-kind"),
  knutselfeestje: m([4, 10], ["thuis", "rustig", "creatief"], ["Taart die de kinderen zelf versieren met spikkels en snoep", "Regenboogwafels met fruit"], ["slijmfeestje", "bakfeestje", "lego-feestje"], "kleurrijk"),
};

export function kidsMeta(slug: string): KidsThemeMeta | undefined {
  return KIDS_THEME_META[slug];
}

/** Valt het thema binnen de leeftijdsgroep? */
export function fitsAge(meta: KidsThemeMeta, band: { min: number; max: number }) {
  return meta.age[0] <= band.max && meta.age[1] >= band.min;
}

/** Leeftijdsgroep(en) bij een thema, voor de links naar de leeftijdspagina's. */
export function bandsFor(meta: KidsThemeMeta) {
  return AGE_BANDS.filter((b) => fitsAge(meta, b));
}

export function ageLabel(meta: KidsThemeMeta) {
  return meta.age[0] === meta.age[1] ? `${meta.age[0]}+ jaar` : `${meta.age[0]}-${meta.age[1]} jaar`;
}
