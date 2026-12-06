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
  /** Ontwerp van de kaart: "feest" (standaard), "foto" of "chic". */
  design?: "feest" | "foto" | "chic";
  /** Soort kaart: uitnodiging (standaard) of bedankkaartje na het feest. */
  kind?: CardKind;
}

export type CardKind = "uitnodiging" | "bedankt";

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
    tienerfeest: { intro: "Kom je ook?", title: "Mijn feest!", note: "Ophalen om 23.00 uur" },
    communie: { intro: "Vier je het met ons?", title: "Mijn communiefeest", note: "Laat je even weten of je komt?" },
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
    communie: { intro: "Dank je wel!", title: "Voor mijn communiefeest", note: "Bedankt dat je erbij was en voor het mooie cadeau." },
  };
  return map[partyType] ?? { intro: "Dank je wel!", title: "Wat was het een feest!", note: "Bedankt dat je erbij was. Het was een onvergetelijke dag." };
}
