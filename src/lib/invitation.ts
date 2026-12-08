/**
 * Uitnodigingsmaker: pure hulpfuncties (zonder browser), zodat ze te testen zijn.
 * Het tekenen op canvas gebeurt in src/components/invitation/InvitationMaker.tsx.
 */

export const SITE_URL = "https://www.defeestplanners.nl";
export const SITE_NAME = "DeFeestplanners.nl";

export interface InvitationData {
  /** Grote kop, bijv. "Lisa wordt 30!" */
  title: string;
  /** Kleine regel boven de kop, bijv. "Je bent uitgenodigd voor". */
  intro: string;
  /** Datum als JJJJ-MM-DD (uit <input type="date">). */
  date: string;
  /** Begintijd als UU:MM. */
  time: string;
  /** Eindtijd als UU:MM (optioneel). */
  endTime: string;
  location: string;
  /** Extra regel: dresscode, aanmelden, enz. */
  note: string;
  host: string;
  /** Id van een feeststijl uit src/data/styles.ts. */
  styleId: string;
  /** Slug van het feesttype (optioneel), voor de link terug naar de planner. */
  partyType: string;
  /** Link naar de wenslijst (optioneel); gaat mee in de deeltekst. */
  wishlistUrl?: string;
  /** Aanmeldlink (optioneel): gasten laten weten of ze komen. */
  rsvpUrl?: string;
  /** Id van de aanmeldlijst, zodat de maker kan zien wie er komen. */
  rsvpId?: string;
  /** Ontwerp van de kaart (zie DESIGNS in drawInvitation.ts). */
  design?: InvitationDesign;
  /** Dresscode, bijv. "Wit" of "Glitter & glamour" (optioneel). */
  dresscode?: string;
  /** Plaatje bovenaan de kaart (emoji), bijv. "🎂" (optioneel). */
  sticker?: string;
  /** Kort programma, bijv. "19.00 borrel · 20.00 diner" (optioneel). */
  program?: string;
  /** Soort kaart: uitnodiging (standaard) of bedankkaartje na het feest. */
  kind?: CardKind;
}

export type CardKind = "uitnodiging" | "bedankt";

export type InvitationDesign = "feest" | "foto" | "chic" | "goud" | "bloemen" | "ballonnen" | "sterren";

/** Plaatjes die je bovenaan je kaart kunt zetten. */
export const STICKERS = ["🎉", "🎂", "🥂", "🎈", "🍾", "💍", "👶", "🎄", "✨", "🪩", "🌸", "🧡", "🐣", "🎓", "🏡", "⚽"] as const;

/** "2026-12-24" → "donderdag 24 december 2026" (Nederlands, zonder tijdzone-verschuiving). */
export function formatDateNl(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return "";
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(d.getTime()) || d.getUTCDate() !== Number(m[3])) return "";
  return new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
}

/** "19:30" + "23:00" → "19.30 – 23.00 uur"; alleen begintijd → "vanaf 19.30 uur". */
export function formatTimeNl(start: string, end = ""): string {
  const t = (s: string) => (/^\d{1,2}:\d{2}$/.test(s.trim()) ? s.trim().replace(":", ".") : "");
  const a = t(start);
  const b = t(end);
  if (a && b) return `${a} – ${b} uur`;
  if (a) return `vanaf ${a} uur`;
  return "";
}

/** De regel met datum en tijd zoals die op de kaart komt. */
export function whenLine(data: Pick<InvitationData, "date" | "time" | "endTime">): string {
  return [formatDateNl(data.date), formatTimeNl(data.time, data.endTime)].filter(Boolean).join(" · ");
}

/** Link naar DeFeestplanners, met bron-parameter zodat we kunnen zien dat bezoekers via een uitnodiging komen. */
export function referralUrl(partyType = "", kind: CardKind = "uitnodiging"): string {
  const path = partyType ? `/feesten/${encodeURIComponent(partyType)}` : "/";
  return `${SITE_URL}${path}?utm_source=${kind === "bedankt" ? "bedankkaartje" : "uitnodiging"}&utm_medium=delen`;
}

/** "🎁 Wenslijst: …" als er een geldige http(s)-link is ingevuld. */
export function wishlistLine(url: string | undefined): string {
  const v = (url ?? "").trim();
  return /^https?:\/\/\S+$/i.test(v) ? `🎁 Wenslijst: ${v}` : "";
}

/** "✅ Laat even weten of je komt: …" als er een aanmeldlink is. */
export function rsvpLine(url: string | undefined): string {
  const v = (url ?? "").trim();
  return /^https?:\/\/\S+$/i.test(v) ? `✅ Laat even weten of je komt: ${v}` : "";
}

/** Tekst die meegaat bij delen via WhatsApp, e-mail of de deelknop van de telefoon. */
export function shareText(data: InvitationData): string {
  const lines = [
    data.intro.trim(),
    data.title.trim() || "Feest!",
    "",
    whenLine(data) && `📅 ${whenLine(data)}`,
    data.location.trim() && `📍 ${data.location.trim()}`,
    data.program?.trim() && `🕖 ${data.program.trim()}`,
    data.dresscode?.trim() && `👗 Dresscode: ${data.dresscode.trim()}`,
    data.note.trim(),
    data.host.trim() && `Groetjes, ${data.host.trim()}`,
    rsvpLine(data.rsvpUrl),
    wishlistLine(data.wishlistUrl),
    "",
    `${data.kind === "bedankt" ? "Kaartje" : "Uitnodiging"} gemaakt met ${SITE_NAME}: ${referralUrl(data.partyType, data.kind)}`,
  ];
  return lines
    .filter((l): l is string => typeof l === "string")
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Bestandsnaam voor de download, bijv. "uitnodiging-lisa-wordt-30.png". */
export function fileName(title: string, kind: CardKind = "uitnodiging"): string {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  const base = kind === "bedankt" ? "bedankkaartje" : "uitnodiging";
  return `${base}${slug ? `-${slug}` : ""}.png`;
}

/**
 * Breekt tekst af in regels die passen binnen maxWidth. `measure` geeft de breedte
 * van een stuk tekst (in de browser: ctx.measureText). Te lange woorden worden afgekapt.
 */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number, maxLines = 3): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next) <= maxWidth || !line) {
      line = next;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length > 1 && measure(`${last}…`) > maxWidth) last = last.slice(0, -1).trimEnd();
    kept[maxLines - 1] = `${last}…`;
    return kept;
  }
  return lines;
}

/** Standaardtekst per feesttype, zodat de kaart meteen gevuld is. */
export function defaultsFor(partyType: string, partyName = ""): Pick<InvitationData, "intro" | "title" | "note"> {
  const map: Record<string, Pick<InvitationData, "intro" | "title" | "note">> = {
    verjaardagsfeest: { intro: "Kom je ook?", title: "Ik word 30!", note: "Laat je even weten of je komt?" },
    kinderfeest: { intro: "Hoera, feest!", title: "Kom je naar mijn kinderfeest?", note: "Ophalen om 17.00 uur" },
    zomerfeest: { intro: "Je bent uitgenodigd voor ons", title: "Zomerfeest", note: "Neem je goede humeur mee!" },
    winterfeest: { intro: "Je bent uitgenodigd voor ons", title: "Winterfeest", note: "Warme sokken aanbevolen" },
    kerstfeest: { intro: "Vier je het met ons?", title: "Kerstfeest", note: "Laat je even weten of je komt?" },
    bruiloft: { intro: "Wij gaan trouwen!", title: "Sanne & Tim", note: "Graag een seintje vóór 1 mei" },
    babyshower: { intro: "Je bent uitgenodigd voor de", title: "Babyshower", note: "Laat je even weten of je komt?" },
    jubileumfeest: { intro: "Vier het met ons", title: "25 jaar!", note: "Laat je even weten of je komt?" },
    buurtfeest: { intro: "Beste buren,", title: "Buurtfeest", note: "Iedereen is welkom!" },
    themafeest: { intro: "Je bent uitgenodigd voor ons", title: "Verkleedfeest", note: "Kom verkleed!" },
    koningsdag: { intro: "Oranje boven!", title: "Koningsdag", note: "Kom in het oranje!" },
    voetbalfeest: { intro: "Kijk je mee?", title: "Oranje kijken", note: "Neem je oranje shirt mee!" },
    sinterklaas: { intro: "Sinterklaas komt eraan!", title: "Pakjesavond", note: "Vergeet je surprise en gedicht niet" },
    carnaval: { intro: "Alaaf!", title: "Carnavalsfeest", note: "Kom verkleed!" },
    pasen: { intro: "Vier je Pasen met ons?", title: "Paasbrunch", note: "Laat je even weten of je komt?" },
    genderreveal: { intro: "Roze of blauw?", title: "Gender reveal", note: "Kom je het samen met ons ontdekken?" },
    vrijgezellenfeest: { intro: "Sssst, het is een verrassing!", title: "Vrijgezellenfeest", note: "Niets verklappen!" },
    afscheidsfeest: { intro: "Kom je afscheid nemen?", title: "Afscheidsborrel", note: "Laat je even weten of je komt?" },
    housewarming: { intro: "We zijn verhuisd!", title: "Housewarming", note: "Kom ons nieuwe huis bekijken" },
    borrelavond: { intro: "Zin in een borrel?", title: "Borrelavond", note: "Laat je even weten of je komt?" },
    tienerfeest: { intro: "Kom je ook?", title: "Mijn feest!", note: "Ophalen om 23.00 uur" },
    communie: { intro: "Vier je het met ons?", title: "Mijn communiefeest", note: "Laat je even weten of je komt?" },
    "oud-en-nieuw": { intro: "Proost op het nieuwe jaar!", title: "Oud en Nieuw", note: "Samen aftellen naar middernacht" },
    valentijn: { intro: "Speciaal voor jou", title: "Valentijnsdiner", note: "Ik kijk ernaar uit" },
  };
  return map[partyType] ?? { intro: "Je bent uitgenodigd!", title: partyName || "Feest!", note: "Laat je even weten of je komt?" };
}

/** Standaardtekst voor een bedankkaartje na het feest. */
export function thankYouDefaults(partyType: string): Pick<InvitationData, "intro" | "title" | "note"> {
  const map: Record<string, Pick<InvitationData, "intro" | "title" | "note">> = {
    verjaardagsfeest: { intro: "Dank je wel!", title: "Wat een feest!", note: "Bedankt voor je komst en het mooie cadeau. Je hebt mijn verjaardag extra bijzonder gemaakt." },
    kinderfeest: { intro: "Dank je wel!", title: "Het was supergezellig!", note: "Bedankt dat je naar mijn feestje kwam en voor het leuke cadeau." },
    bruiloft: { intro: "Dank jullie wel", title: "Voor onze mooiste dag", note: "Fijn dat jullie erbij waren. Bedankt voor de lieve wensen en het mooie cadeau." },
    babyshower: { intro: "Dank je wel!", title: "Wat was het fijn", note: "Bedankt voor de gezellige babyshower en de lieve cadeautjes voor ons kleintje." },
    jubileumfeest: { intro: "Dank je wel!", title: "Wat een jubileum!", note: "Bedankt dat je dit met ons hebt gevierd. We hebben ervan genoten." },
    afscheidsfeest: { intro: "Dank jullie wel", title: "Voor een mooi afscheid", note: "Bedankt voor de fijne jaren, de lieve woorden en het gezellige afscheid." },
    housewarming: { intro: "Dank je wel!", title: "Welkom in ons huis", note: "Bedankt voor je komst en het leuke cadeau. Je bent altijd welkom!" },
    borrelavond: { intro: "Dank je wel!", title: "Wat een gezellige borrel", note: "Bedankt voor je komst. Op naar de volgende!" },
    communie: { intro: "Dank je wel!", title: "Voor mijn communiefeest", note: "Bedankt dat je erbij was en voor het mooie cadeau." },
  };
  return map[partyType] ?? { intro: "Dank je wel!", title: "Wat was het een feest!", note: "Bedankt dat je erbij was. Het was een onvergetelijke dag." };
}

/** Tekstideeën per feest: tik erop en ze staan op je kaart. Altijd aangevuld met algemene ideeën. */
export type InviteIdea = Pick<InvitationData, "intro" | "title" | "note"> & { dresscode?: string; sticker?: string };

const GENERAL_IDEAS: InviteIdea[] = [
  { intro: "Save the date", title: "Het wordt een feest!", note: "Meer info volgt", sticker: "✨" },
  { intro: "Zet het in je agenda", title: "Feestje!", note: "Laat je even weten of je komt?", sticker: "🎉" },
  { intro: "Je bent van harte welkom", title: "Borrel & bites", note: "Neem je goede humeur mee", sticker: "🥂" },
];

const IDEAS: Record<string, InviteIdea[]> = {
  verjaardagsfeest: [
    { intro: "Kom je ook?", title: "Ik word 30!", note: "Cadeautip: jouw aanwezigheid", sticker: "🎂" },
    { intro: "Een jaartje ouder, een jaartje wijzer", title: "Verjaardagsborrel", note: "Taart is er genoeg!", sticker: "🥂" },
    { intro: "Sssst, niets zeggen!", title: "Surpriseparty", note: "Wees er om 19.30 uur, de jarige komt om 20.00 uur", sticker: "🤫" },
    { intro: "Het is tijd voor", title: "Een groot feest!", note: "Dansschoenen aan", dresscode: "Glitter & glamour", sticker: "🪩" },
  ],
  kinderfeest: [
    { intro: "Hoera, ik word 6!", title: "Kom je naar mijn feestje?", note: "Ophalen om 17.00 uur", sticker: "🎈" },
    { intro: "Ahoy!", title: "Piratenfeest", note: "Kom verkleed als piraat", sticker: "🏴‍☠️" },
    { intro: "Brul mee!", title: "Dinofeest", note: "Neem je avontuurlijke kleren mee", sticker: "🦖" },
    { intro: "Er was eens...", title: "Prinsessenfeest", note: "Kroontjes zijn welkom", sticker: "👑" },
  ],
  bruiloft: [
    { intro: "Wij gaan trouwen!", title: "Sanne & Tim", note: "Graag een seintje vóór 1 mei", sticker: "💍" },
    { intro: "Save the date", title: "Sanne & Tim", note: "Uitnodiging volgt", sticker: "🤍" },
    { intro: "Vier je de liefde met ons?", title: "Ons trouwfeest", note: "Feest tot in de late uurtjes", dresscode: "Feestelijk", sticker: "🥂" },
  ],
  babyshower: [
    { intro: "Er komt een kleintje aan!", title: "Babyshower", note: "Laat je even weten of je komt?", sticker: "👶" },
    { intro: "Oh baby!", title: "High tea voor de baby", note: "Thee, taart en cadeautjes", sticker: "🍼" },
  ],
  genderreveal: [
    { intro: "Roze of blauw?", title: "Gender reveal", note: "Kom je het samen met ons ontdekken?", sticker: "🎈" },
    { intro: "He or she?", title: "Wat wordt het?", note: "Doe je gok bij binnenkomst", sticker: "💗" },
  ],
  kerstfeest: [
    { intro: "Vier je het met ons?", title: "Kerstdiner", note: "Laat je even weten of je komt?", sticker: "🎄" },
    { intro: "Ho ho ho!", title: "Foute kersttrui-feest", note: "De lelijkste trui wint een prijs", dresscode: "Foute kersttrui", sticker: "🎅" },
    { intro: "Gezellig samen", title: "Kerstborrel", note: "Glühwein staat klaar", sticker: "✨" },
  ],
  "oud-en-nieuw": [
    { intro: "Proost op het nieuwe jaar!", title: "Oud en Nieuw", note: "Samen aftellen naar middernacht", sticker: "🥂" },
    { intro: "Knallend het jaar uit", title: "Oudejaarsfeest", note: "Oliebollen staan klaar", dresscode: "Glitter & goud", sticker: "🍾" },
    { intro: "3, 2, 1...", title: "Happy New Year!", note: "Neem je beste voornemens mee", sticker: "🎆" },
  ],
  valentijn: [
    { intro: "Speciaal voor jou", title: "Valentijnsdiner", note: "Ik kijk ernaar uit", sticker: "❤️" },
    { intro: "Will you be my Valentine?", title: "Een avondje samen", note: "Ik heb iets leuks bedacht", sticker: "🌹" },
  ],
  jubileumfeest: [
    { intro: "Vier het met ons", title: "25 jaar getrouwd!", note: "Laat je even weten of je komt?", sticker: "🥂" },
    { intro: "Wat vliegt de tijd", title: "40 jaar samen", note: "Een feest om nooit te vergeten", dresscode: "Feestelijk", sticker: "💛" },
  ],
  borrelavond: [
    { intro: "Zin in een borrel?", title: "Borrelavond", note: "Laat je even weten of je komt?", sticker: "🥂" },
    { intro: "Proost!", title: "Vrijdagmiddagborrel", note: "Inloop vanaf 17.00 uur", sticker: "🍻" },
  ],
  housewarming: [
    { intro: "We zijn verhuisd!", title: "Housewarming", note: "Kom ons nieuwe huis bekijken", sticker: "🏡" },
    { intro: "Nieuw adres, zelfde gezelligheid", title: "Kom je borrelen?", note: "Neem gerust je sloffen mee", sticker: "🔑" },
  ],
  vrijgezellenfeest: [
    { intro: "Sssst, het is een verrassing!", title: "Vrijgezellenfeest", note: "Niets verklappen!", sticker: "🤫" },
    { intro: "Laatste avond in vrijheid", title: "Feest voor Sanne", note: "Programma volgt in de groepsapp", sticker: "👰" },
  ],
  afscheidsfeest: [
    { intro: "Kom je afscheid nemen?", title: "Afscheidsborrel", note: "Laat je even weten of je komt?", sticker: "👋" },
    { intro: "Na 40 jaar trouwe dienst", title: "Pensioenfeest", note: "Eindelijk tijd voor hobby's!", sticker: "🎉" },
  ],
  sinterklaas: [{ intro: "Sinterklaas komt eraan!", title: "Pakjesavond", note: "Vergeet je surprise en gedicht niet", sticker: "🎁" }],
  carnaval: [{ intro: "Alaaf!", title: "Carnavalsfeest", note: "Kom verkleed!", dresscode: "Verkleed", sticker: "🎭" }],
  pasen: [{ intro: "Vier je Pasen met ons?", title: "Paasbrunch", note: "Eieren zoeken om 11.00 uur", sticker: "🐣" }],
  koningsdag: [{ intro: "Oranje boven!", title: "Koningsdag", note: "Kom in het oranje!", dresscode: "Oranje", sticker: "👑" }],
  voetbalfeest: [{ intro: "Kijk je mee?", title: "Oranje kijken", note: "Neem je oranje shirt mee!", dresscode: "Oranje", sticker: "⚽" }],
  zomerfeest: [
    { intro: "Je bent uitgenodigd voor ons", title: "Zomerfeest", note: "Neem je goede humeur mee!", sticker: "☀️" },
    { intro: "Het is weer tijd voor", title: "BBQ in de tuin", note: "Wij zorgen voor de hapjes", sticker: "🍉" },
  ],
  winterfeest: [{ intro: "Kom je opwarmen?", title: "Winterfeest", note: "Warme sokken aanbevolen", sticker: "❄️" }],
  communie: [{ intro: "Vier je het met ons?", title: "Mijn communiefeest", note: "Laat je even weten of je komt?", sticker: "🕊️" }],
  tienerfeest: [{ intro: "Kom je ook?", title: "Mijn feest!", note: "Ophalen om 23.00 uur", sticker: "🪩" }],
  themafeest: [{ intro: "Je bent uitgenodigd voor ons", title: "Verkleedfeest", note: "Kom verkleed!", dresscode: "Verkleed", sticker: "🎭" }],
  buurtfeest: [{ intro: "Beste buren,", title: "Buurtfeest", note: "Iedereen is welkom!", sticker: "🏡" }],
};

/** Tekstideeën voor dit feest, met de algemene ideeën erachter. */
export function inviteIdeas(partyType: string): InviteIdea[] {
  return [...(IDEAS[partyType] ?? []), ...GENERAL_IDEAS];
}
