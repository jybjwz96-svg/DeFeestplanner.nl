import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { Analytics } from "@/components/Analytics";
import { Logo } from "@/components/Logo";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz", "SOFT"] });

const SITE_DESCRIPTION =
  "Plan elk feest van begin tot eind: kies een standaardfeest of stel je eigen feest samen en krijg direct een interactieve checklist, takenlijst en tijdsplanning.";

/** Volledig webadres van de site; nodig voor voorbeeldplaatjes in WhatsApp en sociale media. */
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "DeFeestplanner.nl – Jouw feest. Onze planning.", template: "%s · DeFeestplanner.nl" },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: "DeFeestplanner.nl – Jouw feest. Onze planning.",
    description: SITE_DESCRIPTION,
    siteName: "DeFeestplanner.nl",
    locale: "nl_NL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#fcfaf6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#inhoud" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow">
          Naar de inhoud
        </a>
        <SiteHeader />
        <main id="inhoud" className="flex-1">
          {children}
        </main>
        <footer className="no-print mt-24 border-t border-sand-200 bg-sand-100/60">
          <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <Link href="/" aria-label="DeFeestplanner.nl – home" className="inline-block">
                <Logo />
              </Link>
              <p className="text-sm leading-relaxed text-ink-soft">Jouw persoonlijke digitale feestplanner. Van idee tot opruimen, alles op één plek.</p>
            </div>
            <FooterCol title="Plannen" links={[["/feesten", "Standaardfeesten"], ["/eigen-feest", "Eigen feest maken"], ["/welk-feest", "Welk feest past bij mij?"], ["/uitnodiging", "Uitnodiging maken"], ["/bedankkaartje", "Bedankkaartje maken"], ["/wenslijst", "Wenslijst maken"], ["/wie-neemt-wat-mee", "Wie neemt wat mee?"], ["/feestkalender", "Feestkalender"], ["/mijn-planning", "Mijn planning"]]} />
            <FooterCol title="Ontdekken" links={[["/gidsen", "Gidsen: zo organiseer je een feest"], ["/alles-voor-je-feest", "Alles voor je feest"], ["/lootjes", "Lootjes trekken"], ["/spelletjes", "Spelletjes"], ["/bingo", "Feestbingo"], ["/verkleden", "Verkleedideeën"], ["/teksten", "Hulp bij teksten"], ["/traktaties", "Traktaties"], ["/hapjes", "Hapjes"], ["/aanbiedingen", "Shoppen per feest"], ["/locatie-huren", "Locatie huren"], ["/cocktails", "Cocktails en mocktails"], ["/inspiratie", "Inspiratie"], ["/suggesties", "Suggesties met foto's"], ["/#hoe-werkt-het", "Hoe werkt het?"]]} />
            <div className="space-y-2 text-sm text-ink-soft">
              <p className="font-semibold text-ink">Productlinks</p>
              <p className="leading-relaxed">{AFFILIATE_DISCLAIMER}</p>
            </div>
          </div>
          <div className="border-t border-sand-200 py-5 text-center text-xs text-ink-muted">
            © {new Date().getFullYear()} DeFeestplanner.nl ·{" "}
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
            · Sfeerfoto&apos;s:{" "}
            <a href="https://unsplash.com/license" className="underline hover:text-accent" target="_blank" rel="noopener noreferrer">
              Unsplash
            </a>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="space-y-2 text-sm">
      <p className="font-semibold text-ink">{title}</p>
      <ul className="space-y-1.5">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-ink-soft hover:text-accent">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
