import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { MAX_PHOTOS_PER_PARTY, PHOTO_KEEP_DAYS } from "@/lib/photoRules";

export const metadata: Metadata = {
  title: "Gebruiksvoorwaarden",
  description: "De voorwaarden voor het gebruik van De Feestplanners, in gewone taal.",
  alternates: { canonical: "/voorwaarden" },
};

const SECTIONS: { title: string; text: React.ReactNode }[] = [
  { title: "Gratis te gebruiken", text: "De Feestplanners is gratis. Je hebt geen account nodig. Door de site te gebruiken ga je akkoord met deze voorwaarden." },
  {
    title: "Account (niet verplicht)",
    text: "Je kunt gratis een account maken door in te loggen met Google. Daarmee krijg je extra functies, zoals een persoonlijk dashboard, de fotomuur, een eigen feestpagina, herinneringen, een verlanglijstje, het feestarchief met feest herhalen, de verjaardagskalender met cadeau-geheugen, de feestassistent, statistieken en favorieten. Een account is voor mensen van 16 jaar en ouder; ben je jonger, vraag dan eerst je ouder of verzorger. Je bent zelf verantwoordelijk voor wat je in je account zet. Je kunt je account altijd zelf verwijderen. We mogen accounts opheffen die misbruikt worden of 2 jaar niet zijn gebruikt. De gratis functies kunnen veranderen; komt er ooit een betaalde versie, dan blijft wat nu gratis is niet ongemerkt achter een betaalmuur: we laten het je vooraf weten.",
  },
  {
    title: "Fotomuur",
    text: `Met de fotomuur kunnen gasten foto's sturen naar de organisator. Er passen max. ${MAX_PHOTOS_PER_PARTY} foto's op een fotomuur en foto's worden na ${PHOTO_KEEP_DAYS} dagen automatisch verwijderd. Download foto's die je wilt houden dus op tijd; daarna zijn ze echt weg. Stuur alleen foto's die je zelf hebt gemaakt en waarvan je denkt dat de mensen erop het goed vinden. Geen naaktfoto's, geweld, of foto's die iemand kwetsen. De organisator gaat zorgvuldig om met de foto's, zeker als er kinderen op staan, en deelt ze niet openbaar zonder toestemming. We mogen foto's die hier niet aan voldoen verwijderen. Wij zijn niet aansprakelijk voor foto's die gasten sturen of voor het verloren gaan van foto's.`,
  },
  {
    title: "Feestpagina",
    text: "Een feestpagina is zichtbaar voor iedereen met de link. Jij bepaalt wat erop staat en met wie je de link deelt. Zet er geen inhoud op die kwetsend of onwettig is of waar je geen rechten op hebt (zoals foto's van anderen zonder toestemming).",
  },
  {
    title: "Vrienden en chat",
    text: "Met je account kun je vrienden uitnodigen, samen een feest plannen en per feest chatten. Wees vriendelijk: geen kwetsende, onwettige of ongevraagde reclameberichten. Voeg alleen mensen toe die je kent. De organisator kan mede-planners altijd weghalen, en iedereen kan zelf stoppen met meeplannen.",
  },
  {
    title: "Nieuwsbrief",
    text: "De maandelijkse nieuwsbrief is vrijwillig. Je meldt je aan met een vinkje bij het inloggen of in je account, en je meldt je net zo makkelijk weer af. Zonder vinkje krijg je geen nieuwsbrief.",
  },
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
      <p className="mt-1 text-sm text-ink-muted">Laatst bijgewerkt: december 2026.</p>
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
