/**
 * Gidsen: praktische artikelen die mensen in Google zoeken, met een duidelijk stappenplan
 * en een link naar de planner. Geen prijzen.
 */
export interface Guide {
  slug: string;
  title: string;
  /** Korte titel voor kaarten en kruimelpad. */
  short: string;
  emoji: string;
  description: string;
  intro: string;
  steps: { title: string; text: string }[];
  faq: { q: string; a: string }[];
  cta: { href: string; label: string };
  related: { href: string; label: string }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "kinderfeestje-organiseren",
    title: "Kinderfeestje organiseren in 5 stappen",
    short: "Kinderfeestje organiseren",
    emoji: "🎈",
    description: "Een kinderfeestje organiseren zonder stress? Volg deze 5 stappen: thema, uitnodigingen, spelletjes, eten en traktaties. Met gratis checklist.",
    intro:
      "Een kinderfeestje hoeft niet ingewikkeld te zijn. Met een duidelijk plan weet je wat je wanneer moet regelen, en kun je op de dag zelf vooral genieten. Dit stappenplan werkt voor kinderen van 3 tot 12 jaar, thuis of op locatie.",
    steps: [
      { title: "Kies datum, tijd en aantal kinderen", text: "Een vuistregel: nodig ongeveer evenveel kinderen uit als de leeftijd van de jarige, plus één. Twee tot drie uur is lang genoeg; voor kleuters is anderhalf uur vaak al genoeg. Kies een tijd buiten het middagslaapje van de jongsten." },
      { title: "Bedenk een thema", text: "Een thema maakt alles makkelijker: uitnodiging, versiering, spelletjes en traktaties sluiten op elkaar aan. Populair zijn dino's, piraten, prinsessen, superhelden en ruimte. Laat de jarige meekiezen." },
      { title: "Verstuur de uitnodigingen", text: "Stuur ze twee tot drie weken van tevoren. Zet erop: begin- en eindtijd, adres, het thema (moeten ze verkleed komen?) en of ze iets mee moeten nemen. Vraag ook naar allergieën." },
      { title: "Plan spelletjes en een rustmoment", text: "Wissel drukke en rustige spelletjes af, bijvoorbeeld stoelendans, een speurtocht en daarna samen knutselen. Houd een paar reservespelletjes achter de hand en plan een moment om te eten en drinken." },
      { title: "Regel eten, drinken en de traktatie", text: "Houd het simpel: limonade, fruit, iets hartigs en natuurlijk taart. Denk aan bekertjes met namen, een vuilniszak binnen handbereik en een kleine traktatie of cadeautje voor als de kinderen naar huis gaan." },
    ],
    faq: [
      { q: "Hoeveel kinderen nodig je uit?", a: "Een bekende vuistregel is de leeftijd van de jarige plus één. Een kind van 6 nodigt dan zo'n 7 kinderen uit. Meer kan ook, maar zorg dan voor een extra volwassene." },
      { q: "Hoe lang duurt een kinderfeestje?", a: "Voor peuters en kleuters is anderhalf tot twee uur genoeg. Vanaf een jaar of 7 kun je twee tot drie uur aanhouden." },
      { q: "Hoeveel volwassenen heb je nodig?", a: "Reken op ongeveer één volwassene per vijf tot zes kinderen, bij jonge kinderen wat meer." },
    ],
    cta: { href: "/feesten/kinderfeest", label: "Maak je kinderfeest-checklist" },
    related: [
      { href: "/spelletjes", label: "Spelletjes" },
      { href: "/traktaties", label: "Traktaties" },
      { href: "/uitnodiging", label: "Uitnodiging maken" },
      { href: "/verkleden", label: "Verkleedideeën" },
    ],
  },
  {
    slug: "verjaardagsfeest-organiseren",
    title: "Verjaardagsfeest organiseren: zo pak je het aan",
    short: "Verjaardagsfeest organiseren",
    emoji: "🎂",
    description: "Een verjaardagsfeest organiseren voor volwassenen? Van gastenlijst en locatie tot hapjes, muziek en opruimen: het complete stappenplan.",
    intro: "Of je nu 30, 40 of 65 wordt: een verjaardagsfeest geef je niet elke dag. Met dit stappenplan zorg je dat alles op tijd geregeld is, zonder dat jij de hele avond in de keuken staat.",
    steps: [
      { title: "Maak een gastenlijst", text: "Het aantal gasten bepaalt bijna alles: de ruimte, de hoeveelheid eten en drinken en of je iets moet huren. Maak eerst de lijst, dan pas de rest." },
      { title: "Kies de plek", text: "Thuis is gezellig en goedkoop, maar past iedereen erin? Bij meer dan 30 gasten is een partytent in de tuin of een zaaltje vaak handiger. Reserveer op tijd." },
      { title: "Nodig uit", text: "Stuur de uitnodiging drie tot vier weken van tevoren, bij een groot feest of een bijzondere verjaardag eerder. Vraag om een reactie, dan weet je hoeveel mensen komen." },
      { title: "Regel eten, drinken en muziek", text: "Hapjes die je vooraf klaar kunt zetten zijn ideaal. Reken ruim met drinken en ijs. Maak een speellijst die rustig begint en later op de avond opbouwt." },
      { title: "Verdeel taken", text: "Vraag een paar vrienden om te helpen met opbouwen, de bar of opruimen. Zo kun jij ook genieten van je eigen feest." },
    ],
    faq: [
      { q: "Hoe ver van tevoren nodig je mensen uit?", a: "Drie tot vier weken is meestal goed. Voor een groot feest, zoals een 50e verjaardag, kun je beter zes weken aanhouden." },
      { q: "Hoeveel hapjes heb je per persoon nodig?", a: "Bij een borrel zonder maaltijd reken je op zo'n 8 tot 10 hapjes per persoon. De planner rekent het voor jou uit op basis van je aantal gasten." },
    ],
    cta: { href: "/feesten/verjaardagsfeest", label: "Maak je verjaardags-checklist" },
    related: [
      { href: "/hapjes", label: "Hapjes" },
      { href: "/locatie-huren", label: "Locatie huren" },
      { href: "/cocktails", label: "Cocktails en mocktails" },
      { href: "/gidsen/hoeveel-eten-en-drinken-per-persoon", label: "Hoeveel eten en drinken?" },
    ],
  },
  {
    slug: "hoeveel-eten-en-drinken-per-persoon",
    title: "Hoeveel eten en drinken per persoon voor een feest?",
    short: "Hoeveel eten en drinken per persoon?",
    emoji: "🥂",
    description: "Hoeveel drinken, hapjes, vlees en ijs heb je nodig per persoon? Handige vuistregels om te berekenen hoeveel je moet halen voor je feest.",
    intro: "Te weinig is vervelend, te veel is zonde. Met deze vuistregels kom je een heel eind. Ze gaan uit van een feest van ongeveer vier uur; reken bij een langer feest wat ruimer.",
    steps: [
      { title: "Drinken", text: "Reken op ongeveer één drankje per persoon per uur, en in het eerste uur twee. Bij een feest van vier uur is dat zo'n vijf drankjes per persoon. Zorg altijd voor genoeg water en alcoholvrije opties." },
      { title: "Hapjes bij een borrel", text: "Zonder maaltijd: 8 tot 10 hapjes per persoon. Is er ook een maaltijd, dan zijn 4 tot 5 hapjes vooraf genoeg." },
      { title: "Barbecue", text: "Reken op 200 tot 250 gram vlees of vega per volwassene en de helft voor kinderen. Daarnaast twee tot drie bijgerechten, zoals salades en stokbrood." },
      { title: "IJs en koeling", text: "Voor koelen en in de drankjes heb je ongeveer een halve kilo ijsblokjes per persoon nodig, op warme dagen meer." },
      { title: "Bekers, borden en servetten", text: "Mensen pakken vaak een nieuw glas. Reken op twee tot drie bekers per persoon, en twee servetten." },
    ],
    faq: [
      { q: "Hoeveel bier heb je nodig per persoon?", a: "Bij een feest van vier uur drinken bierdrinkers gemiddeld vier tot zes glazen. Een fust van 20 liter is ongeveer 80 glazen." },
      { q: "Hoeveel flessen wijn voor 20 personen?", a: "Uit een fles gaan zo'n vijf glazen. Drinkt de helft van de gasten wijn, gemiddeld drie glazen, dan heb je zes flessen nodig plus een paar reserve." },
    ],
    cta: { href: "/hoeveel-heb-ik-nodig", label: "Reken het uit voor jouw feest" },
    related: [
      { href: "/hapjes", label: "Hapjes" },
      { href: "/cocktails", label: "Cocktails en mocktails" },
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
    ],
  },
  {
    slug: "tuinfeest-organiseren",
    title: "Tuinfeest organiseren: tips voor een geslaagd feest buiten",
    short: "Tuinfeest organiseren",
    emoji: "🌿",
    description: "Een tuinfeest organiseren? Partytent, verlichting, barbecue, muziek en een plan B bij regen: alle tips voor een geslaagd feest buiten.",
    intro: "Een feest in de tuin is ontspannen en gezellig, zeker op een lange zomeravond. Het weer is de grote onbekende, dus een goede voorbereiding is extra belangrijk.",
    steps: [
      { title: "Zorg voor een plan B", text: "Huur of leen een partytent, of zorg dat iedereen binnen kan schuilen. Een partytent van 3 bij 6 meter biedt staand plaats aan zo'n 25 tot 30 mensen." },
      { title: "Denk aan licht", text: "Lichtsnoeren, lantaarns en kaarsjes in potjes maken de tuin 's avonds sfeervol. Test ze een dag van tevoren." },
      { title: "Regel de barbecue en koeling", text: "Zet drinken in koelboxen of een bak met ijs, zodat niemand steeds naar binnen hoeft. Heb je veel gasten, overweeg dan twee barbecues." },
      { title: "Laat de buren het weten", text: "Een briefje of een uitnodiging voorkomt gedoe over muziek. Spreek af hoe laat de muziek zachter gaat." },
      { title: "Vergeet de kleine dingen niet", text: "Muggenspray, zonnebrand, extra stoelen, een vuilnisbak met zakken en een plekje voor jassen en tassen." },
    ],
    faq: [
      { q: "Hoe groot moet de partytent zijn?", a: "Reken op ongeveer 0,6 vierkante meter per persoon staand en 1 vierkante meter per persoon zittend aan tafels." },
    ],
    cta: { href: "/feesten/zomerfeest", label: "Maak je tuinfeest-checklist" },
    related: [
      { href: "/locatie-huren", label: "Locatie huren" },
      { href: "/feestkalender/zomer", label: "Zomerfeest tips" },
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
    ],
  },
  {
    slug: "babyshower-organiseren",
    title: "Babyshower organiseren: stappenplan en spelletjes",
    short: "Babyshower organiseren",
    emoji: "🍼",
    description: "Een babyshower organiseren voor een vriendin of zus? Wanneer, wie nodig je uit, welke spelletjes en hoe maak je het een verrassing. Met checklist.",
    intro: "Een babyshower is een gezellig feestje voor de aanstaande moeder (en vader), meestal een paar weken voor de uitgerekende datum. Vaak organiseert een vriendin of zus het, soms als verrassing.",
    steps: [
      { title: "Kies het moment", text: "De meeste babyshowers zijn tussen 30 en 34 weken zwangerschap. Dan is de buik mooi zichtbaar en is de aanstaande moeder meestal nog fit genoeg." },
      { title: "Maak de gastenlijst", text: "Overleg (stiekem) met de partner wie er zeker bij moeten zijn. Een groep van 10 tot 20 mensen is gezellig." },
      { title: "Kies een thema en versiering", text: "Zachte kleuren, ballonnen en een mooie taart of luiertaart. Een thema is niet nodig, maar maakt het wel leuker." },
      { title: "Bedenk spelletjes", text: "Raad de buikomvang, babyfoto's raden of babyhapjes proeven met een blinddoek zijn altijd leuk." },
      { title: "Regel cadeaus met een wenslijst", text: "Een wenslijst voorkomt dat er drie dezelfde badjes komen. Gasten strepen af wat ze kopen." },
    ],
    faq: [
      { q: "Wie organiseert een babyshower?", a: "Meestal een goede vriendin, zus of (schoon)moeder. De aanstaande ouders organiseren het traditioneel niet zelf." },
    ],
    cta: { href: "/feesten/babyshower", label: "Maak je babyshower-checklist" },
    related: [
      { href: "/wenslijst", label: "Wenslijst maken" },
      { href: "/spelletjes", label: "Spelletjes" },
      { href: "/uitnodiging", label: "Uitnodiging maken" },
    ],
  },
  {
    slug: "vrijgezellenfeest-organiseren",
    title: "Vrijgezellenfeest organiseren: tips en stappenplan",
    short: "Vrijgezellenfeest organiseren",
    emoji: "🥳",
    description: "Een vrijgezellenfeest organiseren? Zo kies je de datum, het programma en de groep, en verdeel je de kosten eerlijk. Met handige checklist.",
    intro: "Als getuige of beste vriend(in) organiseer je het vrijgezellenfeest. Dat is een eer, maar ook best wat werk. Met dit plan houd je het overzicht.",
    steps: [
      { title: "Overleg met de partner", text: "Vraag wat de bruid of bruidegom leuk vindt en wat absoluut niet. Zo voorkom je een feest dat niet past." },
      { title: "Prik een datum", text: "Kies een weekend twee tot acht weken voor de bruiloft, niet het weekend ervoor. Gebruik een datumprikker in de groepsapp." },
      { title: "Stel het programma samen", text: "Een activiteit overdag, samen eten en een feestavond is een klassieker. Denk aan een workshop, escape room of een dagje uit." },
      { title: "Maak afspraken over kosten", text: "Spreek vooraf een bedrag per persoon af en houd de uitgaven bij, dan komt niemand voor verrassingen te staan." },
      { title: "Zorg voor leuke extra's", text: "Een verkleedthema, een fotoboekje of een quiz over het stel maken het persoonlijk." },
    ],
    faq: [
      { q: "Wanneer houd je een vrijgezellenfeest?", a: "Meestal twee tot acht weken voor de bruiloft. Het weekend direct ervoor is vaak te druk." },
    ],
    cta: { href: "/feesten/vrijgezellenfeest", label: "Maak je vrijgezellen-checklist" },
    related: [
      { href: "/spelletjes", label: "Spelletjes" },
      { href: "/verkleden", label: "Verkleedideeën" },
      { href: "/feesten/bruiloft", label: "Bruiloft" },
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug) ?? null;
