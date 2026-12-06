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
  {
    slug: "feest-organiseren-checklist",
    title: "Feest organiseren: de complete checklist",
    short: "Feest organiseren",
    emoji: "📋",
    description: "Een feest organiseren zonder stress? Volg deze checklist van acht weken vooraf tot het opruimen, en maak er gratis je eigen planning van.",
    intro: "Elk feest begint met dezelfde vragen: wanneer, waar, met wie en wat heb je nodig? Met deze checklist zet je alles in de goede volgorde, zodat je op de dag zelf vooral kunt genieten.",
    steps: [
      { title: "Zes tot acht weken vooraf: de basis", text: "Kies de datum, maak een eerste gastenlijst en bepaal je budget. Kies dan de plek: thuis, in de tuin of in een zaaltje. Moet je iets huren of reserveren, zoals een zaal, partytent of catering? Doe dat nu." },
      { title: "Vier weken vooraf: uitnodigen", text: "Stuur de uitnodiging met datum, begin- en eindtijd, adres en eventueel een thema of dresscode. Vraag gasten zich aan te melden, dan weet je op tijd hoeveel mensen er komen." },
      { title: "Twee weken vooraf: eten, drinken en sfeer", text: "Bepaal wat je serveert en hoeveel je nodig hebt. Bestel de taart, maak een speellijst en verzamel versiering. Laat gasten eventueel zelf iets meenemen, zoals een salade of toetje." },
      { title: "De laatste week: boodschappen en taken", text: "Doe de houdbare boodschappen, regel genoeg ijs en koeling en verdeel taken: wie helpt met opbouwen, de bar en opruimen? Check het weerbericht als je buiten feest viert." },
      { title: "De dag zelf en daarna", text: "Begin op tijd met opbouwen en zet alles klaar voordat de eerste gasten komen. Houd vuilniszakken binnen handbereik. Na afloop: opruimen, gehuurde spullen terugbrengen en een bedankje sturen." },
    ],
    faq: [
      { q: "Hoe ver van tevoren begin je met een feest organiseren?", a: "Voor een gewoon verjaardagsfeest is vier weken genoeg. Voor een groot feest met een zaal of catering begin je liever twee tot drie maanden vooraf, omdat populaire locaties snel vol zitten." },
      { q: "Wat is het belangrijkste om als eerste te regelen?", a: "Eerst de datum en het aantal gasten. Daarna pas de plek, het eten en de rest, want het aantal gasten bepaalt bijna alles." },
    ],
    cta: { href: "/feesten", label: "Kies je feest en maak je checklist" },
    related: [
      { href: "/uitnodiging", label: "Uitnodiging maken" },
      { href: "/hoeveel-heb-ik-nodig", label: "Hoeveel heb ik nodig?" },
      { href: "/gidsen/budget-voor-een-feest", label: "Budget voor je feest" },
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
    ],
  },
  {
    slug: "budget-voor-een-feest",
    title: "Budget voor een feest: zo houd je het betaalbaar",
    short: "Budget voor je feest",
    emoji: "💰",
    description: "Zo maak je een budget voor je feest: verdeel je geld slim, weet waar het meeste aan opgaat en bespaar zonder dat het minder gezellig wordt.",
    intro: "Een feest hoeft niet duur te zijn. Wie vooraf een budget maakt en weet waar het geld naartoe gaat, voorkomt verrassingen en kan gericht besparen op wat minder belangrijk is.",
    steps: [
      { title: "Bepaal eerst je totaalbedrag", text: "Kies een bedrag dat je wilt uitgeven en deel het door het aantal gasten. Zo zie je direct of je plannen passen, of dat je het feest kleiner of eenvoudiger moet maken." },
      { title: "Verdeel het over de grote posten", text: "Bij de meeste feesten gaat ongeveer de helft naar eten en drinken. De rest gaat naar de locatie of huur, versiering en entertainment. Houd ook zo'n tien procent achter de hand voor onverwachte dingen." },
      { title: "Bespaar op eten en drinken", text: "Kies hapjes die je zelf maakt, koop drinken in grote verpakkingen en laat gasten iets meenemen, zoals een salade of het toetje. Reken met een goede vuistregel, zodat je niet veel te veel inkoopt." },
      { title: "Huur of leen wat je één keer gebruikt", text: "Een partytent, statafels, glazen of een extra koelkast hoef je niet te kopen. Vraag het eerst in je omgeving of huur het voor een dag. Zo hoef je het daarna ook niet op te bergen." },
      { title: "Houd je uitgaven bij", text: "Schrijf elke uitgave op zodra je iets koopt of boekt. Zo zie je meteen hoeveel er over is en kun je op tijd bijsturen." },
    ],
    faq: [
      { q: "Waar gaat het meeste geld naartoe bij een feest?", a: "Bij bijna elk feest zijn eten en drinken de grootste post, gevolgd door de locatie als je die huurt. Daar valt dus ook het meeste te besparen." },
      { q: "Hoe kun je goedkoop een feest geven?", a: "Vier het thuis of in de tuin, maak de hapjes zelf, laat gasten iets meenemen en leen spullen in plaats van ze te kopen. Een duidelijk thema maakt het feestelijk zonder dure versiering." },
    ],
    cta: { href: "/feesten", label: "Maak je checklist met budgetteller" },
    related: [
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
      { href: "/hoeveel-heb-ik-nodig", label: "Hoeveel heb ik nodig?" },
      { href: "/gidsen/hoeveel-eten-en-drinken-per-persoon", label: "Hoeveel eten en drinken?" },
      { href: "/hapjes", label: "Hapjes" },
    ],
  },
  {
    slug: "uitnodiging-versturen-tips",
    title: "Uitnodiging voor een feest: wanneer en wat zet je erop?",
    short: "Uitnodiging versturen",
    emoji: "✉️",
    description: "Wanneer verstuur je een uitnodiging voor je feest en wat moet erop staan? Met handige tips en een gratis uitnodiging die je via WhatsApp deelt.",
    intro: "Een goede uitnodiging voorkomt een hoop vragen in de groepsapp. Als alles erop staat en je op tijd bent, weet iedereen waar hij aan toe is en weet jij hoeveel mensen er komen.",
    steps: [
      { title: "Verstuur hem op tijd", text: "Voor een gewone verjaardag of kinderfeestje zijn twee tot vier weken genoeg. Voor een groot feest, een bruiloft of een feest in de vakantie stuur je eerst een save the date, zes weken tot een paar maanden vooraf." },
      { title: "Zet de basis erop", text: "Naam van het feest, datum, begin- en eindtijd en het adres. Bij een kinderfeestje ook de ophaaltijd. Gebruik je een zaal, vermeld dan ook waar je kunt parkeren." },
      { title: "Vertel wat gasten moeten weten", text: "Is er een thema of dresscode? Moeten ze iets meenemen? Wordt er gegeten? Hoe concreter je het maakt, hoe minder vragen je later krijgt." },
      { title: "Vraag om een reactie", text: "Vraag gasten zich voor een bepaalde datum aan te melden. Met een aanmeldlink zien jullie allebei wie er komt en hoeveel mensen er meekomen, en hoef jij niet zelf te turven." },
      { title: "Stuur een herinnering", text: "Een paar dagen voor het feest een kort berichtje met de tijd en het adres helpt vergeetachtige gasten. Zet het feest ook meteen in je eigen agenda." },
    ],
    faq: [
      { q: "Hoe ver van tevoren stuur je een uitnodiging?", a: "Twee tot vier weken voor een verjaardag of kinderfeestje. Voor een bruiloft, jubileum of groot feest stuur je eerst een save the date, twee tot zes maanden vooraf." },
      { q: "Kun je een uitnodiging via WhatsApp sturen?", a: "Ja, dat is tegenwoordig heel gewoon. Maak een mooie digitale uitnodiging en deel hem met een link, dan kunnen gasten zich ook meteen aanmelden." },
    ],
    cta: { href: "/uitnodiging", label: "Maak gratis je uitnodiging" },
    related: [
      { href: "/teksten", label: "Hulp bij teksten" },
      { href: "/wenslijst", label: "Wenslijst maken" },
      { href: "/bedankkaartje", label: "Bedankkaartje maken" },
    ],
  },
  {
    slug: "50-jaar-feest-organiseren",
    title: "50 jaar feest organiseren: Abraham of Sarah vieren",
    short: "Abraham of Sarah",
    emoji: "🎂",
    description: "Iemand wordt 50 en ziet Abraham of Sarah? Zo organiseer je een onvergetelijk feest, met tips voor de pop, een surprise en de gastenlijst.",
    intro: "Vijftig worden is een mijlpaal, en in Nederland hoort daar een Abraham of Sarah bij. Of het nu een verrassingsfeest wordt of een groot feest dat de jarige zelf geeft: met deze stappen zet je het goed neer.",
    steps: [
      { title: "Verrassing of niet?", text: "Overleg met de partner of goede vrienden of de jarige van een verrassing houdt. Een verrassingsfeest vraagt extra geheimhouding: maak een aparte groepsapp zonder de jarige en spreek een smoes af om hem of haar op de plek te krijgen." },
      { title: "Maak een ruime gastenlijst", text: "Bij een 50e komen familie, vrienden, buren en collega's vaak allemaal. Reken op meer mensen dan bij een gewone verjaardag en kies daarna de plek: thuis, in een tent in de tuin of in een zaal." },
      { title: "Regel de Abraham of Sarah", text: "Een pop in de voortuin of een groot bord bij de deur hoort erbij. Huur een pop of maak er samen met vrienden een. Zet hem 's ochtends vroeg neer, zodat de buren het ook zien." },
      { title: "Maak het persoonlijk", text: "Verzamel oude foto's voor een fotowand of diashow, vraag iemand voor een korte speech of een lied, en kies muziek uit de jaren dat de jarige jong was." },
      { title: "Eten, drinken en taart", text: "Bij een groot feest is een hapjesbuffet of een foodtruck makkelijker dan een diner. Bestel op tijd een taart met een 50 erop, en zorg voor genoeg alcoholvrije drankjes." },
    ],
    faq: [
      { q: "Wat is Abraham of Sarah zien?", a: "In Nederland zegt men dat iemand die 50 wordt Abraham (mannen) of Sarah (vrouwen) ziet. Vaak zetten familie en vrienden een grote pop in de voortuin als verrassing." },
      { q: "Hoe ver van tevoren nodig je mensen uit voor een 50e verjaardag?", a: "Zes weken is een goede termijn. Valt het feest in de zomer of rond de feestdagen, stuur dan nog eerder een save the date." },
    ],
    cta: { href: "/feesten/verjaardagsfeest", label: "Maak je checklist voor het 50 jaar feest" },
    related: [
      { href: "/teksten?soort=speech", label: "Hulp bij een speech" },
      { href: "/locatie-huren", label: "Locatie huren" },
      { href: "/uitnodiging", label: "Uitnodiging maken" },
      { href: "/gidsen/verjaardagsfeest-organiseren", label: "Verjaardag organiseren" },
    ],
  },
  {
    slug: "18-jaar-feest-organiseren",
    title: "18 jaar feest organiseren: tips voor een tienerfeest",
    short: "18 jaar of tienerfeest",
    emoji: "🎉",
    description: "Een feest voor je 18e verjaardag of een tienerfeest organiseren? Tips voor de locatie, muziek, drank, afspraken met ouders en veilig naar huis.",
    intro: "Een tienerfeest of een feest voor je 18e moet vooral gezellig zijn, maar ook goed geregeld. Met een paar duidelijke afspraken vooraf wordt het voor iedereen een avond om nooit te vergeten.",
    steps: [
      { title: "Kies de plek en de tijden", text: "Thuis, in een schuur, een zaaltje of een café met een eigen ruimte. Spreek een duidelijke begin- en eindtijd af, zeker als er ook jongere vrienden komen." },
      { title: "Maak afspraken over alcohol", text: "Onder de 18 geen alcohol: zorg voor lekkere mocktails en frisdrank. Wordt iemand 18, maak dan vooraf afspraken over wat er geschonken wordt en wie erop let. Een paar volwassenen op de achtergrond helpt." },
      { title: "Regel muziek en licht", text: "Een goede speaker of een vriend die wil draaien, wat discolicht en een speellijst met de favoriete nummers zorgen voor de sfeer. Laat de buren het van tevoren weten." },
      { title: "Iets te doen", text: "Een photobooth met verkleedspullen, een beerpong-tafel met fris of een karaoke-hoek houden de avond levendig, ook voor wie niet graag danst." },
      { title: "Veilig naar huis", text: "Spreek af hoe iedereen thuiskomt: ophalen door ouders, samen fietsen of met de laatste bus. Zet de eindtijd en het ophaaltijdstip ook in de uitnodiging." },
    ],
    faq: [
      { q: "Hoeveel vrienden nodig je uit voor een tienerfeest?", a: "Dat hangt vooral van de ruimte af. Thuis is 15 tot 25 man vaak het maximum; voor meer mensen is een zaaltje of schuur handiger." },
      { q: "Mag er alcohol geschonken worden op een 18e verjaardag?", a: "Aan gasten van 18 jaar en ouder wel, aan jongere gasten niet. Zorg daarom altijd voor lekkere alcoholvrije drankjes en spreek af wie erop let." },
    ],
    cta: { href: "/feesten/tienerfeest", label: "Maak je tienerfeest-checklist" },
    related: [
      { href: "/cocktails", label: "Mocktails" },
      { href: "/spelletjes", label: "Spelletjes" },
      { href: "/uitnodiging", label: "Uitnodiging maken" },
    ],
  },
  {
    slug: "eerste-verjaardag-vieren",
    title: "Eerste verjaardag vieren: tips voor het feest van je baby",
    short: "Eerste verjaardag",
    emoji: "🧁",
    description: "De eerste verjaardag van je kindje vieren? Tips voor de tijd, gasten, de taart en een rustig programma dat bij een éénjarige past.",
    intro: "Een eerste verjaardag is vooral een feest voor de ouders, opa's, oma's en vrienden. Je kindje vindt het al snel genoeg. Houd het daarom kort, gezellig en rond het ritme van de baby.",
    steps: [
      { title: "Plan rond het slaapje", text: "Kies een tijd na het middagslaapje, bijvoorbeeld van drie tot vijf. Een uitgeruste baby is een vrolijke baby, en twee uur is ruim genoeg." },
      { title: "Houd de groep klein", text: "Nodig vooral familie en goede vrienden uit. Te veel nieuwe gezichten en geluid kunnen een éénjarige overweldigen." },
      { title: "Een smashcake en foto's", text: "Een klein taartje waar je kindje met de handjes in mag is een leuk moment voor foto's. Zet er een kaarsje met een 1 op en leg een slab en doekjes klaar." },
      { title: "Veilige versiering", text: "Ballonnen en slingers zijn leuk, maar hang ze buiten bereik. Kies voor zachte kleuren of een thema en leg een speelkleed met wat speelgoed neer." },
      { title: "Hapjes voor groot en klein", text: "Koffie, thee en taart voor de volwassenen, en zachte stukjes fruit en soepstengels voor de kleintjes. Een wenslijst voorkomt dubbele cadeaus." },
    ],
    faq: [
      { q: "Hoe lang duurt een feestje voor een eerste verjaardag?", a: "Twee uur is meestal genoeg. Plan het na het middagslaapje, dan is je kindje uitgerust." },
      { q: "Wat geef je gasten te eten op een eerste verjaardag?", a: "Taart, koffie en thee, een paar hartige hapjes en wat gezonde tussendoortjes voor andere kleine kinderen. Meer is niet nodig." },
    ],
    cta: { href: "/feesten/kinderfeest", label: "Maak je checklist voor het feestje" },
    related: [
      { href: "/wenslijst", label: "Wenslijst maken" },
      { href: "/uitnodiging", label: "Uitnodiging maken" },
      { href: "/gidsen/kinderfeestje-organiseren", label: "Kinderfeestje organiseren" },
    ],
  },
  {
    slug: "housewarming-organiseren",
    title: "Housewarming organiseren: tips voor je nieuwe huis",
    short: "Housewarming",
    emoji: "🏡",
    description: "Een housewarming organiseren in je nieuwe huis? Zo pak je het aan: wanneer, voor wie, eten en drinken, en hoe je ruimte maakt als het klein is.",
    intro: "Na de verhuisdozen is het tijd om je nieuwe huis te laten zien. Een housewarming is ontspannen en hoeft niet groot te zijn: een paar hapjes, een drankje en een rondleiding zijn genoeg.",
    steps: [
      { title: "Kies het moment", text: "Wacht tot de belangrijkste dozen uitgepakt zijn, meestal een paar weken tot twee maanden na de verhuizing. Een middag of vroege avond in het weekend werkt het best." },
      { title: "Nodig in groepjes of met een inloop", text: "Is je huis klein, doe dan een inloopborrel met een begin- en eindtijd, of nodig familie, vrienden en buren op verschillende momenten uit. Vergeet de nieuwe buren niet." },
      { title: "Houd het eten eenvoudig", text: "Een borrelplank, hapjes die je vooraf klaarzet en een paar flessen wijn en fris zijn genoeg. Geen tafel? Statafels of een vrije aanrecht als buffet werken prima." },
      { title: "Een rondleiding en een leuk extraatje", text: "Iedereen wil het huis zien. Een gastenboek of een polaroidcamera is een leuke herinnering aan je eerste feest in het nieuwe huis." },
      { title: "Cadeaus en wensen", text: "Gasten vragen vaak wat je nog nodig hebt. Een wenslijst met spulletjes voor je nieuwe huis voorkomt drie keer dezelfde plant." },
    ],
    faq: [
      { q: "Wanneer geef je een housewarming?", a: "Meestal binnen een paar maanden na de verhuizing, als de meeste dozen uitgepakt zijn en je je thuis voelt." },
      { q: "Wat neem je mee naar een housewarming?", a: "Een plant, bloemen, een fles wijn of iets voor in huis. Heeft de gastheer of gastvrouw een wenslijst, kies dan iets daarvan." },
    ],
    cta: { href: "/feesten/housewarming", label: "Maak je housewarming-checklist" },
    related: [
      { href: "/wenslijst", label: "Wenslijst maken" },
      { href: "/hapjes", label: "Hapjes" },
      { href: "/uitnodiging", label: "Uitnodiging maken" },
    ],
  },
  {
    slug: "gender-reveal-organiseren",
    title: "Gender reveal organiseren: ideeën en tips",
    short: "Gender reveal",
    emoji: "🎈",
    description: "Een gender reveal party organiseren? Leuke en veilige ideeën om het geslacht van de baby te onthullen, plus tips voor spelletjes en versiering.",
    intro: "Wordt het een jongen of een meisje? Bij een gender reveal maak je van dat nieuws een feestelijk moment met familie en vrienden. Het hoeft niet groot of duur te zijn om bijzonder te zijn.",
    steps: [
      { title: "Laat iemand anders het geheim bewaren", text: "Wil je het zelf ook pas op het feest weten? Laat de uitslag in een gesloten envelop aan een vriendin of de bakker geven. Zij regelt de onthulling." },
      { title: "Kies een onthulling", text: "Populair zijn een taart die van binnen roze of blauw is, een doos met ballonnen, confettikanonnen of een piñata. Kies iets veiligs: vermijd vuurwerk en rookbommen." },
      { title: "Versier in beide kleuren", text: "Roze en blauw, of neutrale kleuren met goud. Laat gasten bij binnenkomst kiezen voor team jongen of team meisje met een sticker of een lintje." },
      { title: "Speel een paar spelletjes", text: "Gasten raden het geslacht, de geboortedatum of het gewicht. Ouderwetse tekentjes, zoals de ringtest, zorgen voor gelach." },
      { title: "Houd het moment vast", text: "Vraag iemand om te filmen tijdens de onthulling. Zo kun je het moment later nog eens terugkijken en delen met wie er niet bij kon zijn." },
    ],
    faq: [
      { q: "Wanneer houd je een gender reveal?", a: "Meestal na de 20-wekenecho, als het geslacht bekend is. Sommige ouders weten het al eerder via een bloedtest." },
      { q: "Wat is een veilige manier om het geslacht te onthullen?", a: "Een taart met gekleurde binnenkant, een doos met ballonnen of een confettikanon. Vuurwerk en rookbommen raden we af." },
    ],
    cta: { href: "/feesten/genderreveal", label: "Maak je gender reveal-checklist" },
    related: [
      { href: "/gidsen/babyshower-organiseren", label: "Babyshower organiseren" },
      { href: "/spelletjes", label: "Spelletjes" },
      { href: "/uitnodiging", label: "Uitnodiging maken" },
    ],
  },
  {
    slug: "afscheidsfeest-organiseren",
    title: "Afscheidsfeest of pensioenfeest organiseren",
    short: "Afscheid of pensioen",
    emoji: "👋",
    description: "Een afscheidsfeest voor een collega of een pensioenfeest organiseren? Tips voor de opzet, een persoonlijke speech, een cadeau en de uitnodiging.",
    intro: "Een afscheid of pensioen verdient een mooi moment. Of het nu een borrel op het werk is of een feest thuis: met een persoonlijke touch voelt de hoofdpersoon zich echt gewaardeerd.",
    steps: [
      { title: "Overleg de opzet", text: "Vraag (of peil voorzichtig) wat de hoofdpersoon fijn vindt: een borrel na het werk, een lunch, een feest met familie of een etentje. Niet iedereen houdt van veel aandacht." },
      { title: "Prik de datum en nodig uit", text: "Kies een moment vlak voor de laatste werkdag en nodig ook oud-collega's uit. Stuur de uitnodiging drie tot vier weken vooraf." },
      { title: "Verzamel herinneringen", text: "Vraag collega's om een foto, anekdote of korte boodschap. Bundel ze in een boekje, een diashow of een felicitatiemuur." },
      { title: "Een speech en een cadeau", text: "Vraag een leidinggevende of goede collega voor een korte speech. Haal geld op voor een gezamenlijk cadeau dat past bij de plannen voor de vrije tijd." },
      { title: "Hapjes en drankjes", text: "Een borrel met hapjes is meestal genoeg. Op het werk? Overleg met de kantine of bestel bij een cateraar." },
    ],
    faq: [
      { q: "Hoe lang moet een afscheidsspeech zijn?", a: "Twee tot vier minuten is genoeg. Vertel een paar persoonlijke herinneringen, bedank de hoofdpersoon en eindig met een toost." },
      { q: "Wat is een leuk pensioencadeau?", a: "Iets voor de nieuwe vrije tijd, zoals een dagje uit, een workshop of spullen voor een hobby. Een boekje met berichten van collega's wordt ook altijd gewaardeerd." },
    ],
    cta: { href: "/feesten/afscheidsfeest", label: "Maak je afscheidsfeest-checklist" },
    related: [
      { href: "/teksten?soort=speech", label: "Hulp bij een speech" },
      { href: "/hapjes", label: "Hapjes" },
      { href: "/uitnodiging", label: "Uitnodiging maken" },
    ],
  },
  {
    slug: "jubileumfeest-organiseren",
    title: "Jubileumfeest organiseren: 25, 40 of 50 jaar getrouwd",
    short: "Huwelijksjubileum",
    emoji: "💍",
    description: "Een huwelijksjubileum vieren, zoals 12,5, 25, 40 of 50 jaar getrouwd? Zo organiseer je een mooi jubileumfeest, met ideeën voor een persoonlijk programma.",
    intro: "Een koperen, zilveren, robijnen of gouden bruiloft is een prachtige reden voor een feest. Vaak organiseren de kinderen het voor hun ouders, als verrassing of in overleg.",
    steps: [
      { title: "Overleg wie het organiseert", text: "Organiseren de kinderen het, spreek dan af wie wat doet en maak een groepsapp. Vraag het jubilerende stel of ze een groot feest willen, of liever een diner met familie." },
      { title: "Kies de plek en de datum", text: "Een restaurant, zaal of feest thuis. Een datum dicht bij de trouwdag is mooi, maar een weekend erna kan ook. Reserveer een zaal ruim op tijd." },
      { title: "Gebruik het thema van het jubileum", text: "Zilver bij 25 jaar, robijnrood bij 40 en goud bij 50 jaar. Gebruik de kleur in de uitnodiging, versiering en taart." },
      { title: "Maak het persoonlijk", text: "Laat oude trouwfoto's zien, vraag kinderen of kleinkinderen om een speech, lied of quiz over het stel, en draai muziek van hun trouwdag." },
      { title: "Vraag naar cadeauwensen", text: "Na zoveel jaar hebben de meeste stellen alles al. Een wenslijst of een gezamenlijk cadeau, zoals een weekendje weg, voorkomt overbodige spullen." },
    ],
    faq: [
      { q: "Hoe heten de huwelijksjubilea?", a: "Bekende zijn 12,5 jaar koper, 25 jaar zilver, 40 jaar robijn, 50 jaar goud en 60 jaar diamant." },
      { q: "Wie organiseert een jubileumfeest?", a: "Vaak de kinderen, soms als verrassing. Het stel kan het ook zelf organiseren en familie en vrienden uitnodigen." },
    ],
    cta: { href: "/feesten/jubileumfeest", label: "Maak je jubileum-checklist" },
    related: [
      { href: "/teksten?soort=speech", label: "Hulp bij een speech" },
      { href: "/locatie-huren", label: "Locatie huren" },
      { href: "/bingo", label: "Feestbingo" },
    ],
  },
  {
    slug: "communiefeest-organiseren",
    title: "Communiefeest of lentefeest organiseren",
    short: "Communie of lentefeest",
    emoji: "🌷",
    description: "Een communiefeest of lentefeest organiseren voor je kind? Tips voor de planning, de gasten, de versiering en het eten op deze bijzondere dag.",
    intro: "De eerste communie of een lentefeest is een grote dag voor je kind. Na de viering is het tijd voor een feest met familie en vrienden: feestelijk, maar met ruimte voor de kinderen.",
    steps: [
      { title: "Begin op tijd", text: "De datum ligt vaak al vroeg vast via de kerk of school. Reserveer een zaal of restaurant meteen, want in het voorjaar zijn veel plekken snel vol." },
      { title: "Maak de gastenlijst", text: "Meestal familie, peetouders en een paar vrienden van je kind. Stuur de uitnodiging zes weken vooraf." },
      { title: "Kies kleuren en versiering", text: "Wit met pastel, groen of goud past bij het voorjaar. Bloemen, een mooie taart en een tafel met een foto van je kind maken het feestelijk." },
      { title: "Een programma voor de kinderen", text: "Na de viering willen kinderen spelen. Een springkussen, een knutseltafel of een paar spelletjes in de tuin zorgen dat de volwassenen ook rustig kunnen praten." },
      { title: "Eten en drinken", text: "Een brunch of lunch na de viering past goed. Denk aan een taart met de naam van je kind en genoeg drinken voor de kinderen." },
    ],
    faq: [
      { q: "Wanneer is de eerste communie?", a: "Meestal in het voorjaar, rond april of mei, als kinderen ongeveer zeven of acht jaar zijn. De parochie bepaalt de datum." },
      { q: "Wat is een lentefeest?", a: "Een niet-religieus feest voor kinderen van dezelfde leeftijd als de communie, vooral in België. Het draait om opgroeien en de lente." },
    ],
    cta: { href: "/feesten/communie", label: "Maak je communie-checklist" },
    related: [
      { href: "/uitnodiging", label: "Uitnodiging maken" },
      { href: "/spelletjes", label: "Spelletjes" },
      { href: "/wenslijst", label: "Wenslijst maken" },
    ],
  },
  {
    slug: "themafeest-organiseren",
    title: "Themafeest organiseren: ideeën voor een verkleedfeest",
    short: "Themafeest",
    emoji: "🎭",
    description: "Een themafeest of verkleedfeest organiseren? Populaire thema's zoals jaren 80, Hawaii en Gatsby, en tips voor versiering, muziek en eten.",
    intro: "Een thema maakt een feest meteen af: de uitnodiging, versiering, muziek en het eten sluiten op elkaar aan, en gasten hebben iets om naar uit te kijken.",
    steps: [
      { title: "Kies een thema dat iedereen kan volgen", text: "Jaren 80, disco, Hawaii, Gatsby, foute party of een kleur als dresscode zijn makkelijk, omdat gasten thuis vaak al iets hebben. Hoe moeilijker het thema, hoe minder mensen zich verkleden." },
      { title: "Zet het thema op de uitnodiging", text: "Vertel duidelijk dat verkleden de bedoeling is en geef een paar voorbeelden. Stuur de uitnodiging drie tot vier weken vooraf, dan heeft iedereen tijd om iets te regelen." },
      { title: "Versiering en muziek in stijl", text: "Een paar sterke dingen werken beter dan veel kleine: een fotowand, gekleurd licht en een speellijst met muziek uit de goede tijd of stijl." },
      { title: "Eten en drinken met een knipoog", text: "Cocktails in themakleuren, Hawaii-spiesjes of retro-hapjes uit de jaren 80. Kleine details maken het af." },
      { title: "Een prijs voor het beste kostuum", text: "Een verkiezing voor het beste kostuum moedigt gasten aan om hun best te doen. Zet een photobooth klaar met een paar extra verkleedspullen voor wie niets heeft." },
    ],
    faq: [
      { q: "Wat zijn leuke thema's voor een feest?", a: "Jaren 70, 80 of 90, disco, Hawaii, Gatsby, foute party, Hollywood, een kleur als dresscode of een film of serie die iedereen kent." },
      { q: "Wat doe je met gasten die niet verkleed komen?", a: "Leg een mand met hoedjes, brillen, kettingen en boa's klaar. Dan doet iedereen toch een beetje mee." },
    ],
    cta: { href: "/feesten/themafeest", label: "Maak je themafeest-checklist" },
    related: [
      { href: "/verkleden", label: "Verkleedideeën" },
      { href: "/cocktails", label: "Cocktails en mocktails" },
      { href: "/inspiratie", label: "Inspiratie" },
    ],
  },
  {
    slug: "bruiloft-organiseren",
    title: "Bruiloft organiseren: stappenplan voor jullie trouwdag",
    short: "Bruiloft",
    emoji: "💒",
    description: "Jullie bruiloft organiseren? Een overzichtelijk stappenplan van een jaar vooraf tot de grote dag: locatie, gasten, trouwambtenaar, eten en feest.",
    intro: "Een bruiloft organiseren lijkt een berg werk, maar in de goede volgorde valt het mee. Begin met de grote keuzes en werk dan stap voor stap naar de details.",
    steps: [
      { title: "Een jaar tot negen maanden vooraf", text: "Bepaal samen het budget, het aantal gasten en de stijl. Kies dan de datum en de locatie, want populaire trouwlocaties zitten soms een jaar vooruit vol. Meld je voorgenomen huwelijk op tijd bij de gemeente." },
      { title: "Zes maanden vooraf", text: "Boek de fotograaf, catering, muziek of dj en eventueel een ceremoniespreker of trouwambtenaar. Stuur een save the date en zoek de trouwkleding." },
      { title: "Drie maanden vooraf", text: "Verstuur de uitnodigingen met een aanmelddatum. Kies de ringen, de taart en de bloemen. Regel vervoer en eventueel overnachtingen voor gasten van ver." },
      { title: "De laatste maand", text: "Maak de tafelindeling, bevestig alle leveranciers en geef een contactpersoon voor de dag zelf door. Zo hoeven jullie op de dag niets meer te regelen." },
      { title: "De dag zelf en daarna", text: "Geniet ervan. Laat een ceremoniemeester het programma bewaken. Na de bruiloft stuur je een bedankkaartje naar de gasten." },
    ],
    faq: [
      { q: "Hoe ver van tevoren begin je met een bruiloft organiseren?", a: "De meeste stellen beginnen negen tot twaalf maanden vooraf. Zo heb je de meeste keuze in locaties en leveranciers." },
      { q: "Wanneer meld je een huwelijk aan bij de gemeente?", a: "De melding voorgenomen huwelijk doe je bij je gemeente, uiterlijk twee weken en maximaal een jaar voor de trouwdatum. Kijk op de website van je gemeente hoe het daar werkt." },
    ],
    cta: { href: "/feesten/bruiloft", label: "Maak je bruiloft-checklist" },
    related: [
      { href: "/gidsen/vrijgezellenfeest-organiseren", label: "Vrijgezellenfeest" },
      { href: "/teksten?soort=speech", label: "Hulp bij een speech" },
      { href: "/wenslijst", label: "Wenslijst maken" },
      { href: "/bedankkaartje", label: "Bedankkaartje maken" },
    ],
  },
  {
    slug: "buurtfeest-organiseren",
    title: "Buurtfeest organiseren: vergunning, kosten delen en tips",
    short: "Buurtfeest",
    emoji: "🏘️",
    description: "Een buurtfeest of straatfeest organiseren? Zo regel je een vergunning bij de gemeente, verdeel je taken en kosten, en maak je er een gezellige dag van.",
    intro: "Een buurtfeest brengt de straat bij elkaar. Met een kleine groep enthousiaste buren en een duidelijk plan is het makkelijker te regelen dan je denkt.",
    steps: [
      { title: "Begin met een kleine groep", text: "Zoek twee of drie buren die willen helpen en maak een groepsapp. Kies samen een datum, liefst met een reservedatum voor slecht weer." },
      { title: "Regel de vergunning op tijd", text: "Wil je de straat afsluiten of muziek draaien, dan heb je bij de meeste gemeenten een melding of evenementenvergunning nodig. Vraag die zes tot acht weken vooraf aan via de website van je gemeente." },
      { title: "Deel kosten en taken", text: "Vraag een kleine bijdrage per huishouden of laat iedereen iets meenemen voor een gezamenlijk buffet. Verdeel taken: opbouwen, barbecue, kinderspelletjes en opruimen." },
      { title: "Iets voor jong en oud", text: "Spelletjes en een springkussen voor de kinderen, een lange tafel om samen te eten en een plek in de schaduw voor oudere buren." },
      { title: "Ruim samen op", text: "Spreek vooraf af hoe laat het feest stopt en wie helpt opruimen. Zo blijft het voor iedereen een fijne herinnering." },
    ],
    faq: [
      { q: "Heb je een vergunning nodig voor een buurtfeest?", a: "Als je de straat afsluit, versterkte muziek draait of iets op de openbare weg zet meestal wel. Elke gemeente heeft eigen regels; kijk op de website van je gemeente." },
      { q: "Hoe verdeel je de kosten van een buurtfeest?", a: "Vraag een vaste bijdrage per huishouden of laat iedereen een gerecht meenemen. Sommige gemeenten en woningcorporaties geven subsidie voor buurtactiviteiten." },
    ],
    cta: { href: "/feesten/buurtfeest", label: "Maak je buurtfeest-checklist" },
    related: [
      { href: "/wie-neemt-wat-mee", label: "Wie neemt wat mee?" },
      { href: "/spelletjes", label: "Spelletjes" },
      { href: "/gidsen/tuinfeest-organiseren", label: "Tuinfeest organiseren" },
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug) ?? null;

/** De belangrijkste gids bij een feest (de eerste gids waarvan de knop naar dat feest gaat). */
export const guideForParty = (partySlug: string) => GUIDES.find((g) => g.cta.href === `/feesten/${partySlug}`) ?? null;

/** Datum waarop de gidsen voor het laatst zijn bijgewerkt (voor Google en de sitemap). */
export const GUIDES_UPDATED = "2026-12-06";
