import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Welke gegevens DeFeestplanners.nl bewaart, waarom, en hoe je ze weer verwijdert.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Kort gezegd",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Je hebt geen account nodig en we vragen nooit om je e-mailadres.</li>
        <li>We gebruiken geen cookies voor reclame of om je te volgen. We tellen alleen anoniem hoeveel bezoekers de site heeft.</li>
        <li>We bewaren alleen wat je zelf invult, en alleen als dat nodig is om de site te laten werken.</li>
        <li>We verkopen of delen je gegevens niet met anderen voor reclame.</li>
      </ul>
    ),
  },
  {
    title: "Wat blijft alleen op je eigen apparaat",
    body: (
      <>
        <p>
          Zolang je een feest plant zonder op &lsquo;opslaan&rsquo; te klikken, staat alles alleen in de opslag van je eigen browser (localStorage). Het gaat om je checklist, aantallen, stijl en datum, je
          woonplaats bij &lsquo;Locatie huren&rsquo; en je naam bij een wenslijst. Wij krijgen dat niet te zien. Wis je je browsergegevens, dan is het weg.
        </p>
        <p className="mt-2">
          Tik je bij &lsquo;Locatie huren&rsquo; op &lsquo;Zoek in mijn omgeving&rsquo;, dan vraagt je browser eerst om toestemming. Je locatie wordt dan alleen (afgerond) meegegeven aan Google Maps als je op een
          zoekknop tikt. Wij krijgen hem niet te zien en bewaren hem niet.
        </p>
        <p className="mt-2">Bij lootjes trekken staat wie wie heeft getrokken alleen in het linkje zelf. Dat deel van de link wordt nooit naar onze server gestuurd.</p>
      </>
    ),
  },
  {
    title: "Wat we bewaren als je een planning opslaat",
    body: (
      <>
        <p>
          Klik je op &lsquo;Maak er mijn planning van&rsquo;, dan bewaren we die planning in onze database (Supabase), zodat je hem terugvindt en kunt delen. Daarin staan de naam van het feest, de
          datum, het aantal gasten, de plek, de stijl, je artikelen en taken, en als je die invult: jouw naam als organisator en de namen van helpers bij taken.
        </p>
        <p className="mt-2">
          Maak je een wenslijst, dan bewaren we de cadeaus op de lijst en de naam die een gast invult bij het afstrepen. Iedereen met de link kan de lijst zien; deel hem dus alleen met je gasten.
        </p>
        <p className="mt-2">De beheerder van de site kan opgeslagen planningen inzien om de site te onderhouden en misbruik te voorkomen.</p>
      </>
    ),
  },
  {
    title: "Teksthulp en feestassistent",
    body: (
      <p>
        Gebruik je de teksthulp (bijvoorbeeld voor een Sinterklaasgedicht) of laat je de assistent een eigen feest samenstellen, dan sturen we de tekst die je intypt naar een AI-dienst (Google Gemini
        of Anthropic Claude) om een antwoord te maken. Zet er dus geen gevoelige gegevens in. We bewaren die tekst zelf niet.
      </p>
    ),
  },
  {
    title: "Bezoekers tellen",
    body: (
      <p>
        We tellen hoeveel mensen de site bezoeken en welke pagina&apos;s populair zijn, met GoatCounter. Dat werkt zonder cookies en zonder je te volgen over andere websites. We zien geen
        namen of IP-adressen, alleen totalen, zoals het aantal bezoeken per pagina, het soort apparaat en het land. We tellen ook hoe vaak er op een knop naar een webshop wordt geklikt (bijvoorbeeld &quot;ballonnen bij bol&quot;), zonder te weten wie dat was. Wat je zelf typt op je wenslijst of in je planning tellen we nooit. Zo weten we wat we kunnen verbeteren.
      </p>
    ),
  },
  {
    title: "Hosting en links naar winkels",
    body: (
      <>
        <p>De site draait bij Netlify. Zoals bij elke website verwerkt de hostingpartij technische gegevens zoals je IP-adres om de pagina te kunnen tonen en de site te beveiligen.</p>
        <p className="mt-2">
          Klik je op een link naar een webshop (zoals Bol.com of Amazon), Google Maps of Spotify, dan ga je naar hun site en gelden hun privacyregels en cookies. Sommige winkellinks zijn
          affiliate-links: koop je iets, dan krijgen wij mogelijk een kleine vergoeding. Je betaalt daar niets extra voor en wij krijgen geen gegevens over wat je koopt.
        </p>
      </>
    ),
  },
  {
    title: "Gegevens verwijderen",
    body: (
      <p>
        Een opgeslagen planning verwijder je zelf via je planning: open het tabblad &lsquo;Instellingen&rsquo; en kies onder &lsquo;Planning verwijderen&rsquo; voor &lsquo;Definitief verwijderen&rsquo;. Daarmee verdwijnen ook de artikelen, taken en
        deellinks. Gegevens die alleen in je browser staan, wis je door je browsergegevens voor deze site te verwijderen.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Privacy</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Zo gaan we met je gegevens om</h1>
      <div className="mt-8 space-y-8 leading-relaxed text-ink-soft">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-2xl font-semibold text-ink">{s.title}</h2>
            <div className="mt-2">{s.body}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
