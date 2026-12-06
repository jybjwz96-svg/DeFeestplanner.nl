/**
 * Draaiboek voor de feestdag: wat gebeurt er hoe laat, en wie doet het.
 * Voorstel per soort feest; de bezoeker past begintijd en regels zelf aan.
 * Wordt in de browser bewaard (geen databasewijziging nodig) en is te delen via WhatsApp of te printen.
 */
export interface ScheduleRow {
  id: string;
  /** "HH:MM" */
  time: string;
  title: string;
  who: string;
  done: boolean;
}

type Tpl = { start: string; rows: [number, string][] };

/** Minuten na de begintijd (negatief = vóór de gasten komen). */
const AVOND: Tpl = {
  start: "20:00",
  rows: [
    [-120, "Boodschappen en ijs ophalen, drank koud zetten"],
    [-90, "Versieren en tafels klaarzetten"],
    [-30, "Muziek aan, hapjes klaarzetten, laatste check"],
    [0, "Gasten komen binnen, drankje aanbieden"],
    [45, "Hapjesronde"],
    [90, "Toost of speech"],
    [150, "Muziek harder, dansen of spelletje"],
    [240, "Laatste ronde en afsluiter"],
    [270, "Opruimen: vuilniszakken, glazen, statiegeld"],
  ],
};

const TEMPLATES: Record<string, Tpl> = {
  kinderfeest: {
    start: "14:00",
    rows: [
      [-60, "Versieren, ballonnen opblazen, spelletjes klaarleggen"],
      [-15, "Traktaties en drinken klaarzetten"],
      [0, "Kinderen komen binnen, cadeautjes uitpakken"],
      [30, "Eerste spel of knutselen"],
      [75, "Taart en limonade"],
      [105, "Tweede spel of speurtocht"],
      [150, "Uitdeelcadeautjes en ophalen"],
      [180, "Opruimen"],
    ],
  },
  verjaardagsfeest: {
    start: "15:00",
    rows: [
      [-90, "Taart ophalen, versieren, stoelen in de kring"],
      [-15, "Koffie en thee zetten"],
      [0, "Eerste gasten: koffie met taart"],
      [90, "Over op drankjes en hapjes"],
      [150, "Cadeautjes of toost op de jarige"],
      [180, "Avondeten of borrelplank"],
      [300, "Afsluiten en opruimen"],
    ],
  },
  kerstfeest: {
    start: "17:30",
    rows: [
      [-180, "Boodschappen klaarzetten, voorgerecht voorbereiden"],
      [-60, "Tafel dekken, kaarsen en kerstmuziek aan"],
      [0, "Gasten komen, aperitief"],
      [45, "Voorgerecht"],
      [105, "Hoofdgerecht"],
      [180, "Spelletje of cadeautjes"],
      [210, "Dessert en koffie"],
      [300, "Afruimen en afwas"],
    ],
  },
  bruiloft: {
    start: "14:00",
    rows: [
      [-240, "Visagie en kapper, bloemen ophalen"],
      [-60, "Locatie klaar, ringen en papieren bij de getuigen"],
      [0, "Ceremonie"],
      [45, "Toost, felicitaties en receptie"],
      [120, "Groepsfoto's"],
      [240, "Diner met speeches"],
      [390, "Openingsdans en feest"],
      [570, "Laatste nummer en vertrek"],
    ],
  },
  buurtfeest: {
    start: "15:00",
    rows: [
      [-180, "Partytent, tafels en stoelen opbouwen"],
      [-60, "Barbecue aansteken, drank koud zetten"],
      [0, "Welkom en spelletjes voor de kinderen"],
      [90, "Barbecue: eten is klaar"],
      [180, "Muziek, quiz of verloting"],
      [300, "Afbreken en opruimen met z'n allen"],
    ],
  },
  babyshower: {
    start: "14:00",
    rows: [
      [-90, "Versieren, ballonnenboog, high tea klaarzetten"],
      [0, "Gasten komen, welkomstdrankje"],
      [30, "Babyshowerspelletjes"],
      [75, "High tea of taart"],
      [120, "Cadeautjes uitpakken"],
      [180, "Afsluiten en opruimen"],
    ],
  },
  sinterklaas: {
    start: "19:00",
    rows: [
      [-60, "Pakjes verstoppen of in de zak, pepernoten in schaaltjes"],
      [0, "Iedereen binnen, chocolademelk"],
      [15, "Gedichten voorlezen en surprises uitpakken"],
      [150, "Spelletje met dobbelsteen of lootjes"],
      [180, "Opruimen"],
    ],
  },
};
TEMPLATES.zomerfeest = TEMPLATES.buurtfeest;
TEMPLATES.koningsdag = TEMPLATES.buurtfeest;
TEMPLATES.winterfeest = { ...AVOND, start: "19:00" };
TEMPLATES.tienerfeest = { ...AVOND, start: "19:30" };
TEMPLATES.genderreveal = TEMPLATES.babyshower;
TEMPLATES.communie = { ...TEMPLATES.verjaardagsfeest, start: "13:00" };
TEMPLATES.pasen = { ...TEMPLATES.kerstfeest, start: "11:00" };

export const pad = (n: number) => String(n).padStart(2, "0");

/** "HH:MM" + minuten, rond de klok (23:30 + 60 = 00:30). */
export function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** Minuten tussen twee tijden, rekening houdend met na middernacht (max. 18 uur vooruit). */
export function minutesBetween(from: string, to: string): number {
  const [h1, m1] = from.split(":").map(Number);
  const [h2, m2] = to.split(":").map(Number);
  let d = h2 * 60 + m2 - (h1 * 60 + m1);
  if (d < -360) d += 1440;
  return d;
}

let n = 0;
export const newId = () => `r${Date.now().toString(36)}${(n++).toString(36)}`;

export function defaultSchedule(partySlug: string | null | undefined): { start: string; rows: ScheduleRow[] } {
  const tpl = (partySlug && TEMPLATES[partySlug]) || AVOND;
  return {
    start: tpl.start,
    rows: tpl.rows.map(([offset, title], i) => ({ id: `v${i}`, time: addMinutes(tpl.start, offset), title, who: "", done: false })),
  };
}

/** Op tijd sorteren; tijden vóór de begintijd (voorbereiding) eerst, na middernacht als laatste. */
export function sortRows(rows: ScheduleRow[], start: string): ScheduleRow[] {
  return [...rows].sort((a, b) => minutesBetween(start, a.time) - minutesBetween(start, b.time));
}

/** Alles verschuiven als de begintijd verandert. */
export function shiftStart(rows: ScheduleRow[], oldStart: string, newStart: string): ScheduleRow[] {
  const d = minutesBetween(oldStart, newStart);
  return rows.map((r) => ({ ...r, time: addMinutes(r.time, d) }));
}

export function scheduleText(title: string, rows: ScheduleRow[], start: string): string {
  return [`Draaiboek: ${title}`, "", ...sortRows(rows, start).map((r) => `${r.time}  ${r.title}${r.who ? ` (${r.who})` : ""}`)].join("\n");
}

export const isTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/** Wat iemand typt omzetten naar "HH:MM": "1615", "16.15", "16:15", "9" en "9u" werken allemaal. Anders null. */
export function parseTime(input: string): string | null {
  const t = input.trim().replace(/u(ur)?$/i, "").replace(/[.,h]/g, ":");
  let m = t.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) m = t.match(/^(\d{1,2})(\d{2})$/);
  const hm = m ? [Number(m[1]), Number(m[2])] : /^\d{1,2}$/.test(t) ? [Number(t), 0] : null;
  if (!hm || hm[0] > 23 || hm[1] > 59) return null;
  return `${pad(hm[0])}:${pad(hm[1])}`;
}
