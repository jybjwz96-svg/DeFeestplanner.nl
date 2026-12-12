import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { PHOTO_KEEP_DAYS, MAX_PHOTOS_PER_PARTY } from "@/lib/photoRules";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Welke gegevens De Feestplanners bewaart, waarom, en hoe je ze weer verwijdert.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Kort gezegd",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Je hebt geen account nodig. Een account is vrijwillig; alleen als je inlogt met Google krijgen we je naam en e-mailadres.</li>
        <li>We gebruiken geen cookies voor reclame of om je te volgen. Alleen functionele cookies die nodig zijn om je planning en (als je inlogt) je account te laten werken. We tellen anoniem hoeveel bezoekers de site heeft.</li>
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
    title: "Als je inlogt (account, niet verplicht)",
    body: (
      <>
        <p>
          Je kunt vrijwillig inloggen met je Google-account. Google stuurt ons dan alleen je voornaam (of naam), je e-mailadres en een vaste code waarmee we je account herkennen. We krijgen nooit je
          wachtwoord en geen toegang tot je mail, agenda of andere Google-gegevens.
        </p>
        <p className="mt-2">
          Bij je account bewaren we wat je zelf invult: je planningen en lijsten, &lsquo;Mijn mensen&rsquo; (namen, verjaardagen, cadeau-ideeën en notities zoals maten), je favorieten, je
          herinneringen, je verlanglijstje en je terugblik op een feest. Dit is alleen voor jou zichtbaar. Vul bij Mijn mensen alleen in wat nodig is en geen gevoelige gegevens over anderen.
        </p>
        <p className="mt-2">
          Waarom: om de extra functies van je account te kunnen leveren (grondslag: uitvoering van de overeenkomst, artikel 6 lid 1 sub b AVG). Hoe lang: tot je je account verwijdert. Een account
          dat 2 jaar niet is gebruikt, mogen we opruimen.
        </p>
        <p className="mt-2">
          Inloggen werkt met twee functionele cookies: een ondertekende inlogcookie (90 dagen geldig) en een cookie die alleen &lsquo;ingelogd&rsquo; aangeeft. Daarvoor is geen toestemming nodig,
          omdat ze nodig zijn om de site te laten werken.
        </p>
      </>
    ),
  },
  {
    title: "Fotomuur",
    body: (
      <>
        <p>
          Met een account kun je een fotomuur maken. Gasten met de link of QR-code kunnen foto&apos;s sturen, zonder account. Bij een foto bewaren we de foto zelf, het tijdstip en (als de gast die invult)
          een voornaam. De browser verkleint de foto vooraf en haalt daarbij locatie- en cameragegevens (EXIF) eruit.
        </p>
        <p className="mt-2">
          De foto&apos;s zijn <strong>niet openbaar</strong>: alleen de ingelogde organisator ziet ze, via tijdelijke links die na een uur verlopen. Gasten zien elkaars foto&apos;s niet. Foto&apos;s
          worden na {PHOTO_KEEP_DAYS} dagen automatisch verwijderd; er passen max. {MAX_PHOTOS_PER_PARTY} foto&apos;s op een fotomuur. De organisator kan foto&apos;s ook eerder zelf verwijderen.
        </p>
        <p className="mt-2">
          De organisator is zelf verantwoordelijk voor wat er met de foto&apos;s gebeurt na het downloaden. Staan er kinderen of andere mensen op, ga daar dan zorgvuldig mee om en deel ze niet zonder
          toestemming. Sta je op een foto en wil je dat die weg gaat? Vraag het de organisator, of neem contact met ons op.
        </p>
      </>
    ),
  },
  {
    title: "Feestpagina",
    body: (
      <p>
        Maak je met je account een feestpagina, dan kan iedereen met de link die pagina zien: de titel, omslagfoto, datum, tijd, locatie, omschrijving, het programma en de praktische informatie die
        jij invult. De pagina staat niet in Google. Deel de link alleen met je gasten en zet er geen gegevens op die niet iedereen mag zien. Je kunt de pagina altijd verbergen of verwijderen; de
        omslagfoto verdwijnt dan ook.
      </p>
    ),
  },
  {
    title: "Profiel, vrienden en chat",
    body: (
      <>
        <p>
          In <strong>Mijn profiel</strong> kun je vrijwillig een naam, plaatje, woonplaats, verjaardag, favoriete feest en een korte tekst over jezelf invullen. Alleen je vrienden op De
          Feestplanners zien je profiel. Je naam en plaatje zien ze altijd; je verjaardag (dag en maand) en woonplaats alleen als je dat aanvinkt. Je e-mailadres en geboortejaar zien ze nooit.
        </p>
        <p>
          <strong>Vrienden</strong> word je via een persoonlijke uitnodigingslink: pas als de ander op de knop tikt, zijn jullie vrienden. Je kunt een vriend altijd weer weghalen en een nieuwe link
          maken; de oude werkt dan niet meer.
        </p>
        <p>
          Bij <strong>samen plannen</strong> ziet een vriend die je aan een feest toevoegt de planning van dat feest en kan hij of zij meehelpen en meechatten. De berichten in de chat van een feest
          zijn alleen te zien voor de organisator en de mede-planners. Je kunt je eigen berichten altijd verwijderen. Verwijder je het feest of je account, dan verdwijnen ook de berichten en het
          profiel (grondslag: uitvoering van de dienst die je zelf gebruikt).
        </p>
      </>
    ),
  },
  {
    title: "Nieuwsbrief",
    body: (
      <p>
        Bij het inloggen en in je account kun je vrijwillig een vinkje zetten voor onze maandelijkse nieuwsbrief met feestideeën en tips. Dat staat standaard uit. Zet je het aan, dan bewaren we je
        e-mailadres en de datum van je aanmelding (grondslag: toestemming). Je kunt je op elk moment afmelden in je account of via de afmeldlink in de nieuwsbrief. We gebruiken je adres alleen voor
        de nieuwsbrief en delen het met niemand, behalve met de dienst die de nieuwsbrief verstuurt.
      </p>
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
    title: "Foutmeldingen",
    body: (
      <p>
        Gaat er op de site iets mis, dan slaan we automatisch een korte foutmelding op: wat er misging, op welke pagina (zonder de rest van het webadres) en het soort browser, zoals
        &quot;Safari op iPhone&quot;. Geen IP-adres, geen namen en niets van wat je zelf typt. Dat blijft bij ons (niet bij een ander bedrijf) en wordt na 30 dagen gewist. Zo kunnen we fouten snel oplossen.
      </p>
    ),
  },
  {
    title: "Hosting en links naar winkels",
    body: (
      <>
        <p>De site draait bij Netlify. Zoals bij elke website verwerkt de hostingpartij technische gegevens zoals je IP-adres om de pagina te kunnen tonen en de site te beveiligen.</p>
        <p className="mt-2">
          Accounts, planningen en foto&apos;s staan bij Supabase, onze databasedienst. Inloggen gaat via Google. Met beide partijen gelden afspraken over de verwerking van gegevens.
        </p>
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
        Een opgeslagen planning verwijder je zelf via je planning: open het tabblad &lsquo;Instellingen&rsquo; en kies onder &lsquo;Planning verwijderen&rsquo; voor &lsquo;Definitief verwijderen&rsquo;. Daarmee verdwijnen ook de artikelen, taken,
        deellinks en foto&apos;s van de fotomuur. Je account verwijder je zelf onder Mijn account &gt; Account verwijderen: dan verdwijnen direct je account, Mijn mensen, favorieten en alle foto&apos;s.
        Gegevens die alleen in je browser staan, wis je door je browsergegevens voor deze site te verwijderen.
      </p>
    ),
  },
  {
    title: "Je rechten",
    body: (
      <p>
        Je mag altijd vragen welke gegevens we van je hebben, ze laten aanpassen of verwijderen, of bezwaar maken. Veel kun je zelf doen in je account. Lukt het niet, of heb je een vraag? Neem dan
        contact met ons op via de{" "}
        <Link href="/contact" className="underline">
          contactpagina
        </Link>
        . We reageren binnen een maand. Ben je het niet met ons eens, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Privacy</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Zo gaan we met je gegevens om</h1>
      <p className="mt-3 text-sm text-ink-muted">Laatst bijgewerkt: december 2026.</p>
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
