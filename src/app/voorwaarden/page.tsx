import type { Metadata } from "next";
import Link from "@/components/SmartLink";

export const metadata: Metadata = {
  title: "Gebruiksvoorwaarden",
  description: "De voorwaarden voor het gebruik van DeFeestplanners.nl, in gewone taal.",
  alternates: { canonical: "/voorwaarden" },
};

const SECTIONS: { title: string; text: React.ReactNode }[] = [
  { title: "Gratis te gebruiken", text: "DeFeestplanners.nl is gratis. Je hebt geen account nodig. Door de site te gebruiken ga je akkoord met deze voorwaarden." },
  {
    title: "Tips en berekeningen",
    text: "De checklists, aantallen en tips zijn bedoeld als hulp en zijn met zorg gemaakt. Het blijven schattingen: controleer zelf of het past bij jouw feest. We zijn niet aansprakelijk als je ergens te veel of te weinig van hebt.",
  },
  {
    title: "Teksten van de assistent",
    text: "De feestassistent en de teksthulp maken voorstellen met behulp van AI. Lees die altijd even na voordat je ze gebruikt; ze kunnen fouten bevatten.",
  },
  {
    title: "Links naar winkels en andere sites",
    text: "We linken naar webshops, Google Maps, Spotify en andere sites. Wat je daar koopt of afspreekt, regel je met die partij. Sommige links zijn affiliate-links: koop je iets, dan krijgen wij mogelijk een kleine vergoeding. Prijzen en beschikbaarheid zie je altijd bij de winkel zelf.",
  },
  {
    title: "Wat je deelt",
    text: "Iedereen met een deellink van je planning, wenslijst of meeneemlijst kan die bekijken, en met een helperlink ook aanpassen. Deel links dus alleen met mensen die je vertrouwt. Zet er geen gevoelige gegevens in.",
  },
  {
    title: "Netjes gebruiken",
    text: "Gebruik de site niet om anderen lastig te vallen of om spam, beledigende of onwettige inhoud te plaatsen. We mogen planningen en lijsten die hier niet aan voldoen verwijderen.",
  },
  {
    title: "Beschikbaarheid",
    text: "We doen ons best om de site goed te laten werken, maar kunnen niet beloven dat hij altijd beschikbaar is of dat opgeslagen gegevens altijd bewaard blijven. Bewaar belangrijke dingen dus ook zelf, bijvoorbeeld als PDF.",
  },
  {
    title: "Wijzigingen",
    text: (
      <>
        We kunnen deze voorwaarden aanpassen. De nieuwste versie staat altijd op deze pagina. Hoe we met je gegevens omgaan, lees je in de <Link href="/privacy" className="underline">privacyverklaring</Link>.
      </>
    ),
  },
];

export default function VoorwaardenPage() {
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Voorwaarden</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Gebruiksvoorwaarden</h1>
      <p className="mt-3 text-lg text-ink-soft">In gewone taal, zonder kleine lettertjes.</p>
      <div className="mt-8 space-y-8 leading-relaxed text-ink-soft">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-2xl font-semibold text-ink">{s.title}</h2>
            <p className="mt-2">{s.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
