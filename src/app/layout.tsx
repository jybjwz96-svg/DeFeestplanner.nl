import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import Link from "@/components/SmartLink";
import { SiteHeader } from "@/components/SiteHeader";
import { InstallApp } from "@/components/InstallApp";
import { Analytics } from "@/components/Analytics";
import { NavProgress } from "@/components/NavProgress";
import { OfflineBar } from "@/components/OfflineBar";
import { ErrorReporter } from "@/components/ErrorReporter";
import { BottomNav } from "@/components/BottomNav";
import { SiteSearch } from "@/components/SiteSearch";
import { preconnect } from "react-dom";
import { Logo } from "@/components/Logo";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import "./globals.css";

// Sneller laden: de gewone tekst gebruikt het lettertype van de telefoon zelf (geen download),
// alleen de koppen hebben een eigen lettertype, zonder extra "opsz"-variant (kleiner bestand).
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

const SITE_DESCRIPTION =
  "Plan elk feest van begin tot eind: kies een standaardfeest of stel je eigen feest samen en krijg direct een interactieve checklist, takenlijst en tijdsplanning.";

/** Volledig webadres van de site; nodig voor voorbeeldplaatjes in WhatsApp en sociale media. */
import { PINTEREST_VERIFY, SITE_URL } from "@/lib/site";

const DAISYCON_VERIFY =
  "1a68333835213947d671d7e22cb761e9a8c669e874ef827d2904977171d7e22cb761e9a8c669e8f3f5127e1337847a20300508e9ff2baac252df8a09f6ac071a68333835213947d66e498072f3b0d7ad0674ef827d2a609024871a225bc24c6de";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Geen merknaam achter elke titel: Google kapte lange titels af en toont de sitenaam (WebSite-gegevens) al zelf.
  title: { default: "De Feestplanners – Jouw feest. Onze planning.", template: "%s" },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: "De Feestplanners – Jouw feest. Onze planning.",
    description: SITE_DESCRIPTION,
    siteName: "De Feestplanners",
    locale: "nl_NL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  // Naam onder het app-icoon als iemand de site op het beginscherm van een iPhone zet.
  appleWebApp: { title: "Feestplanners", capable: true, statusBarStyle: "default" },
  // Twee tags: de oude (netlify.app-property) en de nieuwe (www.defeestplanners.nl-property).
  verification: {
    google: ["KJjve9yEXsU5cLzWsO1sHS_jpNRvfZfjTlMZ7Os7-DU", "E5rti2V05QLsSz4c6t9chXxvBYfK0IpCDl2LgwrdAn0"],
    other: {
      // Daisycon: verificatie van de media "De feestplanners" (publisher 501514).
      "daisycon-site-verification": DAISYCON_VERIFY,
      // Pinterest: code om de website te claimen (Pinterest > Instellingen > Geclaimd). Komt uit site.ts.
      ...(PINTEREST_VERIFY ? { "p:domain_verify": PINTEREST_VERIFY } : {}),
    },
  },
};

export const viewport: Viewport = { themeColor: "#fcfaf6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Alvast verbinding maken met de fotoserver, zodat de grote kopfoto sneller binnen is.
  preconnect("https://images.unsplash.com");
  return (
    <html lang="nl" className={fraunces.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#inhoud" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow">
          Naar de inhoud
        </a>
        <SiteHeader />
        <main id="inhoud" className="flex-1">
          {children}
        </main>
        <footer className="no-print mt-16 border-t border-sand-200 bg-sand-100/60 sm:mt-24">
          <div className="container-page grid gap-0 py-8 sm:grid-cols-2 sm:gap-10 sm:py-12 lg:grid-cols-4">
            <div className="space-y-3 pb-3 sm:pb-0">
              <Link href="/" aria-label="De Feestplanners – home" className="inline-block">
                <Logo />
              </Link>
              <p className="text-sm leading-relaxed text-ink-soft">Jouw persoonlijke digitale feestplanner. Van idee tot opruimen, alles op één plek.</p>
              <InstallApp />
            </div>
            <FooterCol title="Plannen" links={[["/feesten", "Standaardfeesten"], ["/eigen-feest", "Eigen feest maken"], ["/welk-feest", "Welk feest past bij mij?"], ["/uitnodiging", "Uitnodiging maken"], ["/bedankkaartje", "Bedankkaartje maken"], ["/wenslijst", "Wenslijst maken"], ["/wie-neemt-wat-mee", "Wie neemt wat mee?"], ["/hoeveel-heb-ik-nodig", "Hoeveel heb ik nodig?"], ["/feestkalender", "Feestkalender"], ["/mijn-planning", "Mijn planning"], ["/account", "Mijn account"]]} />
            <FooterCol title="Ontdekken" links={[["/gidsen", "Gidsen: zo organiseer je een feest"], ["/gidsen/feest-organiseren-checklist", "Checklist feest organiseren"], ["/gidsen/budget-voor-een-feest", "Budget voor je feest"], ["/alles-voor-je-feest", "Alles voor je feest"], ["/zoeken", "Zelf zoeken bij bol en Amazon"], ["/lootjes", "Lootjes trekken"], ["/spelletjes", "Spelletjes"], ["/bingo", "Feestbingo"], ["/verkleden", "Verkleedideeën"], ["/teksten", "Hulp bij teksten"], ["/traktaties", "Traktaties"], ["/hapjes", "Hapjes"], ["/aanbiedingen", "Shoppen per feest"], ["/locatie-huren", "Locatie en uitjes"], ["/kinderfeestjes", "Kinderfeestjes"], ["/kinderfeest-thema", "Kinderfeest-thema's"], ["/cadeau-ideeen", "Cadeau-ideeën"], ["/feestdagen-thuis", "Feestdagen thuis vieren"], ["/cocktails", "Cocktails en mocktails"], ["/inspiratie", "Inspiratie"], ["/suggesties", "Suggesties met foto's"], ["/#hoe-werkt-het", "Hoe werkt het?"]]} />
            <div className="space-y-2 pt-4 text-xs text-ink-soft sm:pt-0 sm:text-sm">
              <p className="font-semibold text-ink">Productlinks</p>
              <p className="leading-relaxed">{AFFILIATE_DISCLAIMER}</p>
            </div>
          </div>
          <div className="border-t border-sand-200 py-5 text-center text-xs text-ink-muted">
            © {new Date().getFullYear()} De Feestplanners ·{" "}
            <Link href="/over-ons" className="underline hover:text-accent">
              Over ons
            </Link>{" "}
            ·{" "}
            <Link href="/privacy" className="underline hover:text-accent">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="/voorwaarden" className="underline hover:text-accent">
              Voorwaarden
            </Link>{" "}
            ·{" "}
            <Link href="/contact" className="underline hover:text-accent">
              Contact &amp; social media
            </Link>{" "}
            · Sfeerfoto&apos;s:{" "}
            <a href="https://unsplash.com/license" className="underline hover:text-accent" target="_blank" rel="noopener noreferrer">
              Unsplash
            </a>
          </div>
        </footer>
        <NavProgress />
        <OfflineBar />
        <ErrorReporter />
        <SiteSearch />
        <BottomNav />
        {/* Ruimte voor de vaste balk onderin (alleen telefoon/tablet) */}
        <div className="h-[calc(3.5rem+env(safe-area-inset-bottom))] lg:hidden" aria-hidden />
        <Analytics />
      </body>
    </html>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  const list = (
    <ul className="space-y-1.5">
      {links.map(([href, label]) => (
        <li key={href}>
          <Link href={href} className="text-ink-soft hover:text-accent">
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="text-sm">
      {/* Telefoon: inklapbaar, zodat je niet langs tientallen links hoeft te scrollen */}
      <details className="group border-b border-sand-200 py-3 sm:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink">
          {title}
          <span className="text-ink-muted transition group-open:rotate-45" aria-hidden>
            +
          </span>
        </summary>
        <div className="pt-3">{list}</div>
      </details>
      <div className="hidden space-y-2 sm:block">
        <p className="font-semibold text-ink">{title}</p>
        {list}
      </div>
    </div>
  );
}
