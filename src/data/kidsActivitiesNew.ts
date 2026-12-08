import type { ThemeActivity } from "./themePlay";

/**
 * "Zelf doen: spelletjes en knutselen" voor de 24 nieuwe kinderfeest-thema's (8 dec 2026),
 * net als bij de bestaande thema's: uitleg, wat je nodig hebt en een zoekopdracht voor het materiaal.
 * Geen prijzen en geen verzonnen producten: "search" is alleen een zoekopdracht bij de winkel.
 */
const a = (emoji: string, name: string, how: string, needs: string, search: string): ThemeActivity => ({ emoji, name, how, needs, search });

export const NEW_THEME_ACTIVITIES: Record<string, ThemeActivity[]> = {
  "minecraft-feestje": [
    a("💎", "Diamanten zoeken", "Verstop nepedelstenen in een zandbak of een bak met rijst. De kinderen graven ze op met een schepje. Wie vindt de meeste?", "Nepedelstenen, zand of rijst, schepjes", "nep edelstenen kinderen"),
    a("🧱", "Bouwwedstrijd", "Geef elk kind evenveel bouwblokjes en tien minuten de tijd voor een huis of toren. De jarige kiest de winnaar.", "Bouwblokjes, een timer", "bouwstenen bulk kinderen"),
    a("📦", "Blokhoofd knutselen", "Bij binnenkomst maakt iedereen een blokhoofd van een kartonnen doos met groen papier en een zwarte stift.", "Kartonnen dozen, groen papier, stiften", "kartonnen dozen klein"),
    a("🟥", "Rode-steen-parcours", "Leg rode vellen papier als stapstenen door de kamer. Wie naast een vel stapt, moet opnieuw beginnen.", "Rode vellen karton, plakband", "gekleurd karton a4 rood"),
  ],
  "pokemon-feestje": [
    a("🔍", "Vang ze allemaal", "Verstop figuurtjes of plaatjes in huis of tuin. Elk kind krijgt een lijstje om af te strepen.", "Figuurtjes of plaatjes, lijstjes, potloden", "pokemon figuren set"),
    a("⚾", "Werp-wedstrijd", "Zet bekers met plaatjes op een rij en gooi ze om met een balletje, net als een vangbal.", "Plastic bekers, zachte balletjes", "werpballen set kinderen"),
    a("🏅", "Badges verdienen", "Bij elk spelletje krijg je een sticker of medaille. Aan het eind is iedereen kampioen.", "Stickers of medailles", "medailles kinderen"),
    a("✏️", "Eigen figuur bedenken", "Iedereen tekent een fantasiefiguur en bedenkt er een naam en een superkracht bij.", "Papier, kleurpotloden of stiften", "kleurpotloden set kinderen"),
  ],
  "k-pop-feestje": [
    a("💃", "Dansroutine leren", "Leer samen een korte dans van een filmpje en voer hem aan het eind op voor de ouders.", "Tv of tablet, speaker", "bluetooth speaker kinderen"),
    a("⏸️", "Stopdans", "Dansen op de nummers van de jarige. Wie beweegt als de muziek stopt, is af.", "Speaker met muziek", "discolamp kinderen"),
    a("🪄", "Lichtstaafje knutselen", "Maak een eigen lichtstaafje van een wc-rol, glitter en een klein zaklampje.", "Wc-rollen, glitter, mini-zaklampjes", "mini zaklampjes uitdeel"),
    a("🎤", "Eigen band", "Laat de kinderen een groepsnaam en logo bedenken en zing samen een nummer met de karaokemicrofoon.", "Papier, stiften, karaokemicrofoon", "karaoke microfoon kind bluetooth"),
  ],
  "paw-patrol-feestje": [
    a("🚧", "Reddingsparcours", "Kruipen, springen en balanceren om een knuffelhond te redden. Bij peuters is tien minuten genoeg.", "Kussens, hoepels, een knuffelhond", "pionnen hoepels kinderen"),
    a("🐾", "Pootjes volgen", "Leg papieren pootjes als spoor door huis of tuin naar een verstopte schat.", "Papieren pootjes, een kleine schat", "pootjes stickers vloer"),
    a("🛡️", "Badge kleuren", "Elk kind kleurt een eigen reddingsbadge en plakt hem op zijn shirt.", "Badges van karton, stiften, plakband", "buttons maken kinderen"),
    a("🫧", "Bellenblazen", "Een rustig spel tussendoor: wie blaast de grootste bel, en wie vangt de meeste?", "Bellenblaas", "bellenblaas uitdeel"),
  ],
  "super-mario-feestje": [
    a("🏁", "Parcours met drie levels", "Bouw een parcours dat per level iets moeilijker wordt. Na elk level krijg je een munt.", "Hoepels, pionnen, kussens", "pionnen hoepels kinderen"),
    a("🪙", "Muntenjacht", "Verstop chocolademunten in huis of tuin. Wie vindt er de meeste?", "Chocolademunten", "chocolademunten goud"),
    a("🍄", "Paddenstoel-tikkertje", "Wie getikt wordt, wordt 'groot' en mag alleen nog op handen en voeten verder.", "Niets, alleen ruimte", "pionnen sport"),
    a("🪣", "Schelpen gooien", "Gooi ballen in emmers vanaf een steeds grotere afstand.", "Ballen, emmers", "werpballen set kinderen"),
  ],
  "roblox-feestje": [
    a("🧗", "Obby bouwen", "Maak een hindernisbaan van kussens, stoelen en touw. Iedereen krijgt drie 'levens'.", "Kussens, stoelen, touw", "hindernisbaan kinderen"),
    a("🧍", "Avatar ontwerpen", "Teken je eigen personage op een blokpoppetje van papier.", "Uitgeprinte poppetjes, stiften", "stiften set kinderen"),
    a("🌋", "De vloer is lava", "Alleen op kussens en matten stappen. Wie de vloer raakt, begint opnieuw.", "Kussens, matten", "speelkussens kinderen"),
    a("⏱️", "Highscorelijst", "Houd bij elk spel de tijd bij en schrijf de snelste tijden op een groot vel papier.", "Stopwatch, groot vel papier", "stopwatch"),
  ],
  "harry-potter-feestje": [
    a("🎩", "Sorteerceremonie", "Bij binnenkomst trekt elk kind een kleur uit de hoed en hoort zo bij een team.", "Hoed, gekleurde briefjes", "sorteerhoed"),
    a("🧪", "Toverdrankjes maken", "Laat azijn, baking soda en een druppel kleurstof bruisen in glazen flesjes. Doe het samen.", "Flesjes, azijn, baking soda, kleurstof", "glazen flesjes kurk"),
    a("🧹", "Zwerkbal in de tuin", "Gooi een bal door hoepels aan een stok, op een bezem of zonder.", "Hoepels, stokken, een zachte bal", "hoepels kinderen"),
    a("✉️", "Brief van de toverschool", "Stuur de uitnodiging als brief met een lakzegel, of laat de kinderen zelf een brief verzegelen.", "Papier, enveloppen, lakzegel", "lakzegel set"),
  ],
  "glow-in-the-dark-feestje": [
    a("🔦", "Zaklampspeurtocht", "Verstop lichtgevende stickers in een donkere kamer en zoek ze met een zaklampje.", "Glow-stickers, zaklampjes", "glow in the dark sterren"),
    a("🎳", "Glow-bowling", "Zet flessen water met een lichtstaafje erin neer en gooi ze om met een bal.", "Lege flessen, lichtstaafjes, bal", "lichtstaafjes 100 stuks"),
    a("🕺", "Stopdans onder blacklight", "Dansen onder de blacklight. Wie beweegt als het licht aangaat, is af.", "Blacklight-lamp, muziek", "blacklight lamp"),
    a("💍", "Glow-ringwerpen", "Gooi lichtgevende ringen om een fles of pion in het donker.", "Glow-ringen, flessen", "glow ringwerpspel"),
  ],
  "bluey-feestje": [
    a("🌋", "De vloer is lava", "Leg kussens en matten neer en laat de kinderen van kussen naar kussen springen.", "Kussens, matten", "speelkussens kinderen"),
    a("🎈", "Ballon hooghouden", "Hoe lang lukt het om de ballon in de lucht te houden? Samen tellen maakt het spannend.", "Ballonnen", "ballonnen 100 stuks"),
    a("⏸️", "Stopdans", "Wie beweegt als de muziek stopt, gaat even zitten. Houd het kort bij peuters.", "Speaker met muziek", "bluetooth speaker kinderen"),
    a("🖍️", "Kleurplaten en stickers", "Een rustig hoekje met kleurboekjes en stickers voor tussendoor.", "Mini-kleurboekjes, stickers", "mini kleurboekjes uitdeel"),
  ],
  paardenfeestje: [
    a("🐴", "Stokpaardje knutselen", "Bij binnenkomst maakt iedereen een stokpaardje van een sok, vulling en een stok.", "Sokken, vulling, stokken, wol", "stokpaard maken knutselen"),
    a("🚧", "Springparcours", "Hindernisjes van bezemstelen op blikken. Wie springt foutloos?", "Stokpaardjes, hindernisjes", "hindernis stokpaard"),
    a("🎵", "Dressuurwedstrijd", "Rijd een rondje op muziek en laat de ouders punten geven.", "Muziek, scorebordjes", "rozetten paard"),
    a("🏅", "Rozetten uitreiken", "Aan het eind krijgt elke ruiter een rozet voor iets waar hij of zij goed in was.", "Rozetten", "rozet kind"),
  ],
  slijmfeestje: [
    a("🧪", "Slijm maken", "Dek de tafel af en maak samen slijm volgens de verpakking. Doe het samen en laat kinderen het niet eten.", "Slijm-maakset of lijm en activator", "slijm maken set"),
    a("✨", "Slijmwedstrijd", "Wie maakt het langste, het glitterigste en het gekste slijm?", "Glitter, kraaltjes, kleurstof", "glitter slijm"),
    a("🏷️", "Potjes versieren", "Iedereen versiert een potje met naam en stickers, dan raakt niets kwijt.", "Lege potjes, stickers, stift", "slijm potjes leeg"),
    a("🧽", "Schort aan", "Laat de kinderen een schort of oud shirt dragen, dan kan er gewoon geknoeid worden.", "Schorten", "schort kind"),
  ],
  "popster-karaoke-feestje": [
    a("🌟", "Rode loper", "Bij binnenkomst wordt elk kind aangekondigd en mag een pose maken voor de foto.", "Rode loper, telefoon", "rode loper feest"),
    a("🎤", "Karaoke in duo's", "Trek een nummer uit een hoed en zing het samen.", "Karaokemicrofoon, briefjes", "karaoke microfoon kind bluetooth"),
    a("🎬", "Videoclip opnemen", "Neem samen een eigen videoclip op en kijk hem aan het eind terug.", "Telefoon, props", "photobooth props"),
    a("🪩", "Discoshow", "Dim het licht, zet de discolamp aan en laat iedereen een eigen dansje doen.", "Discolamp, muziek", "discolamp kinderen"),
  ],
  "fortnite-feestje": [
    a("🏰", "Bouwbattle", "Welk team bouwt in tien minuten het sterkste fort van dozen en kussens?", "Kartonnen dozen, kussens", "verhuisdozen"),
    a("🎯", "Foam-blaster battle", "Speel met duidelijke regels en een veiligheidsbril, en mik niet op het hoofd.", "Foam-blasters, veiligheidsbrillen", "foam blaster pijltjes set"),
    a("🕺", "Danswedstrijd", "Wie doet de bekende overwinningsdansjes het best na?", "Speaker met muziek", "bluetooth speaker kinderen"),
    a("🔫", "Lasergame", "Speel in teams met een lasergame-set in huis of tuin.", "Lasergame-set", "lasergame set kinderen"),
  ],
  "sonic-feestje": [
    a("💍", "Ringen verzamelen", "Leg gouden ringen door de tuin. Wie verzamelt er de meeste in één minuut?", "Werpringen of donuts aan een touw", "werpringen set"),
    a("🏃", "Race-parcours", "Een parcours met pionnen: iedereen krijgt drie pogingen, de snelste tijd telt.", "Pionnen, stopwatch", "pionnen sport"),
    a("🦹", "Pak de ringen terug", "Een 'boef' in het midden probeert de ringen te tikken terwijl de anderen erlangs rennen.", "Ringen, een hesje voor de boef", "sporthesjes kinderen"),
    a("⏱️", "Snelste tijd", "Houd bij elk spel de tijd bij en hang een scorelijst op.", "Stopwatch, papier", "stopwatch"),
  ],
  "brawl-stars-feestje": [
    a("⚽", "Brawl Ball", "Voetbal drie tegen drie met kleine goaltjes in de tuin.", "Twee kleine goaltjes, bal", "pop up voetbaldoel"),
    a("💎", "Edelstenen pakken", "Verstop nepedelstenen. Het team dat er als eerste tien heeft, wint.", "Nepedelstenen, sporthesjes", "nep edelstenen kinderen"),
    a("⭐", "Sterrenkaart", "Bij elk spel verdienen teams sterren. Aan het eind is er een prijs.", "Groot vel papier, stickers", "sterren stickers"),
    a("🎯", "Blaster-battle", "Met foam-blasters in teams. Gebruik altijd een veiligheidsbril en mik niet op het hoofd.", "Foam-blasters, veiligheidsbrillen", "foam blaster pijltjes set"),
  ],
  "lego-feestje": [
    a("🃏", "Bouwopdrachten", "Trek een kaartje (hoogste toren, raarste dier, snelste auto) en bouw het in tien minuten.", "Losse bouwstenen, kaartjes", "lego losse stenen bulk"),
    a("🥷", "Ninja-parcours", "Onder touwen kruipen, over kussens springen en een 'ninjaster' (frisbee) gooien.", "Touw, kussens, frisbee", "hindernisbaan kinderen"),
    a("🙈", "Blinde bouwers", "Eén kind beschrijft een bouwwerk, de ander bouwt het na zonder te kijken.", "Twee gelijke setjes stenen", "lego klein setje"),
    a("🧺", "Bouwhoek met laken", "Leg een groot laken onder het bouwhoekje, dan ruim je alles in één keer op.", "Groot laken of speelkleed", "lego speelkleed opbergzak"),
  ],
  "encanto-feestje": [
    a("✨", "Gave-ceremonie", "Elk kind krijgt een 'gave' (super sterk, super snel, kan dieren horen) en doet er een opdracht mee.", "Kaartjes met gaven", "kaartjes blanco"),
    a("🦋", "Vlinders knutselen", "Knutsel vlinders van papier en wasknijpers voor op de muur.", "Gekleurd papier, wasknijpers, lijm", "vlinders knutselen kinderen"),
    a("🌼", "Bloempotje beschilderen", "Beschilder een bloempotje en zaai er bloemenzaadjes in, een cadeautje dat blijft groeien.", "Bloempotjes, verf, zaadjes", "bloempotjes beschilderen kinderen"),
    a("🎶", "Stopdans en meezingen", "Dansen en meezingen op de bekendste liedjes uit de film.", "Speaker met muziek", "bluetooth speaker kinderen"),
  ],
  "minions-feestje": [
    a("🍌", "Bananenrace", "Loop met een (opblaas)banaan tussen je knieën naar de finish.", "Opblaasbare bananen", "opblaasbare banaan"),
    a("👓", "Bril knutselen", "Maak een minion-bril van een wc-rol en een zilveren kartonnen ring.", "Wc-rollen, zilverkarton, elastiek", "zilver karton knutselen"),
    a("🎈", "Ballonnen stampen", "Bind een gele ballon om je enkel en probeer die van de anderen kapot te stappen.", "Gele ballonnen, touw", "gele ballonnen 50 stuks"),
    a("🪅", "Pinata", "Om de beurt slaan met een stok tot de pinata openbreekt.", "Pinata, stok, snoep", "pinata kinderfeest"),
  ],
  "wednesday-feestje": [
    a("🕵️", "Mysteriespeurtocht", "Verstop raadsels en geheime boodschappen in onzichtbare inkt door het huis.", "Onzichtbare-inktpennen, papier", "onzichtbare inkt pen"),
    a("🔐", "Escape-room in teams", "Speel een escape-room-spel in teams. Spannend, maar niet eng.", "Escape-room-spel voor kinderen", "escape room spel kinderen"),
    a("💃", "De dans", "Leer samen de bekende dans en neem hem op met een telefoon.", "Speaker, telefoon", "bluetooth speaker kinderen"),
    a("📓", "Geheim dagboek", "Iedereen versiert een zwart notitieboekje met zilver en stickers.", "Zwarte notitieboekjes, zilverstift", "zwarte notitieboekjes klein"),
  ],
  "dc-superhelden-feestje": [
    a("🏋️", "Heldentraining", "Een parcours met kruipen, springen en balanceren. Daarna krijgt iedereen een medaille.", "Pionnen, hoepels, medailles", "pionnen hoepels kinderen"),
    a("🦇", "Signaal zoeken", "Zoek in een donkere kamer met een zaklamp het signaal op de muur.", "Zaklamp met projectie", "zaklamp projector kinderen"),
    a("🧸", "Red de knuffels", "Verstop knuffels die de helden moeten bevrijden.", "Knuffels", "knuffel hond klein"),
    a("🎨", "Eigen heldenlogo", "Ontwerp je eigen logo op een cape of shirt.", "Capes, textielstiften", "cape kinderen versieren"),
  ],
  "politie-feestje": [
    a("🚔", "Boevenjacht", "Eén kind is de boef en verstopt zich, de agenten zoeken met walkietalkies.", "Walkietalkies", "walkie talkie kinderen"),
    a("🔍", "Vingerafdrukken nemen", "Neem vingerafdrukken met een stempelkussen en bekijk ze met een vergrootglas.", "Stempelkussen, vergrootglas, papier", "detective set kinderen"),
    a("🛴", "Rijbewijs halen", "Een fiets- of steppbaan met pionnen en stopborden. Wie slaagt, krijgt een eigen rijbewijsje.", "Pionnen, stopbordjes, rijbewijsjes", "pionnen sport"),
    a("🚨", "Afzetten en zoeken", "Zet een 'plaats delict' af met lint en laat de agenten aanwijzingen zoeken.", "Afzetlint, aanwijzingen", "afzetlint politie"),
  ],
  "survival-feestje": [
    a("🏕️", "Hutten bouwen", "Bouw in teams een hut met een zeil, touw en takken. Welk team heeft de stevigste?", "Zeil, touw, takken", "touw 20 meter"),
    a("🧭", "Kompastocht", "Volg met een kompas een route naar een verstopte schat.", "Kompas, routekaartje", "kompas kinderen"),
    a("🙈", "Smaakproef", "Raad met een blinddoek wat je eet. Houd het lekker en kindvriendelijk.", "Blinddoeken, hapjes", "blinddoek set"),
    a("🔥", "Eilandraad", "Sluit af in een kring met marshmallows in plaats van stemmen.", "Marshmallows", "marshmallows groot"),
  ],
  beautyfeestje: [
    a("💅", "Drie beautystations", "Nagels, gezichtsmasker en kapsalon. De kinderen draaien om de tien minuten door.", "Afpelbare nagellak, maskers, haarclips", "kinder nagellak afpelbaar"),
    a("🥒", "Even ontspannen", "Komkommerschijfjes op de ogen en een rustig muziekje.", "Komkommer, handdoeken", "spa haarband kinderen"),
    a("🌈", "Haarkrijt", "Iedereen krijgt een gekleurde lok met haarkrijt.", "Haarkrijt, kam", "haarkrijt kinderen"),
    a("👠", "Catwalk en fotohoek", "Sluit af met een catwalk en een foto bij de fotohoek.", "Lichtsnoer, telefoon", "lichtsnoer"),
  ],
  knutselfeestje: [
    a("📿", "Armbandjes rijgen", "Rijg armbandjes met letterkralen. Elk kind maakt er ook één met de naam van de jarige.", "Letterkralen, elastisch draad", "kralen set letters kinderen"),
    a("👜", "Tasje beschilderen", "Beschilder een katoenen tasje met textielstiften. Meteen een tasje voor het knutselwerk.", "Katoenen tasjes, textielstiften", "katoenen tasjes beschilderen"),
    a("🔑", "Sleutelhanger maken", "Maak een sleutelhanger van kralen en een ring.", "Sleutelhanger-ringen, kralen", "sleutelhanger ringen knutselen"),
    a("🖍️", "Tekentafel", "Leg papier over de tafel en laat iedereen er tussendoor op tekenen.", "Papierrol, stiften", "papierrol tafel tekenen"),
  ],
};
