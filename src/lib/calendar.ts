/**
 * "Zet in je agenda": een .ics-bestand (werkt met de agenda op iPhone, Android en Outlook)
 * en een link voor Google Agenda. Tijden zijn Nederlandse tijd (Europe/Amsterdam).
 */
export interface CalendarEvent {
  title: string;
  date: string; // JJJJ-MM-DD
  time?: string; // UU:MM
  end?: string; // UU:MM
  url?: string;
  uid?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const compactDate = (d: string) => d.replace(/-/g, "");
const compactTime = (t: string) => `${t.replace(":", "")}00`;

function nextDay(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** Eindtijd: opgegeven, anders 4 uur na de begintijd. Loopt het over middernacht, dan de volgende dag. */
function endOf(e: CalendarEvent): { date: string; time: string } {
  const [h, m] = (e.time ?? "00:00").split(":").map(Number);
  let end = e.end && /^\d{2}:\d{2}$/.test(e.end) ? e.end : `${pad((h + 4) % 24)}:${pad(m)}`;
  const crosses = end <= (e.time ?? "") || (!e.end && h + 4 >= 24);
  if (end === "24:00") end = "00:00";
  return { date: crosses ? nextDay(e.date) : e.date, time: end };
}

const escapeIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export function icsFile(e: CalendarEvent, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const timed = !!e.time && /^\d{2}:\d{2}$/.test(e.time);
  const end = timed ? endOf(e) : null;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DeFeestplanners.nl//Feest//NL",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.uid ?? `${compactDate(e.date)}-${Math.random().toString(36).slice(2)}`}@defeestplanners.nl`,
    `DTSTAMP:${stamp}`,
    timed ? `DTSTART;TZID=Europe/Amsterdam:${compactDate(e.date)}T${compactTime(e.time!)}` : `DTSTART;VALUE=DATE:${compactDate(e.date)}`,
    timed ? `DTEND;TZID=Europe/Amsterdam:${compactDate(end!.date)}T${compactTime(end!.time)}` : `DTEND;VALUE=DATE:${compactDate(nextDay(e.date))}`,
    `SUMMARY:${escapeIcs(e.title || "Feest")}`,
    e.url ? `DESCRIPTION:${escapeIcs(`Laat weten of je komt: ${e.url}`)}` : "",
    e.url ? `URL:${e.url}` : "",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(`Morgen: ${e.title || "feest"}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  return `${lines.join("\r\n")}\r\n`;
}

export function googleCalendarUrl(e: CalendarEvent): string {
  const timed = !!e.time && /^\d{2}:\d{2}$/.test(e.time);
  const end = timed ? endOf(e) : null;
  const dates = timed
    ? `${compactDate(e.date)}T${compactTime(e.time!)}/${compactDate(end!.date)}T${compactTime(end!.time)}`
    : `${compactDate(e.date)}/${compactDate(nextDay(e.date))}`;
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.title || "Feest", dates, ctz: "Europe/Amsterdam" });
  if (e.url) q.set("details", `Laat weten of je komt: ${e.url}`);
  return `https://calendar.google.com/calendar/render?${q}`;
}
