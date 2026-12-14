"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { CLICK_SHOPS, DAISYCON_CAMPAIGNS } from "@/lib/clickShops";

/**
 * Bezoekers tellen met GoatCounter: zonder cookies en zonder persoonsgegevens.
 * Niet op de beheerpagina. Links met een geheime code (planning, wenslijst, helperlink)
 * tellen we zonder die code, zodat die nooit bij GoatCounter terechtkomt.
 */
const ENDPOINT = "https://defeestplanner.goatcounter.com/count";

type GoatCounter = { count?: (o: { path: string; title?: string; referrer?: string; event?: boolean }) => void };

/** Webshops waarvan we klikken tellen: bol, Amazon en alle winkels uit onze winkellijst. */
const SHOPS = CLICK_SHOPS;

/**
 * Klik op een winkelknop omzetten naar een GoatCounter-gebeurtenis, bijv.
 * { path: "klik-bol/ballonnen", title: "Bol: ballonnen" }. null = geen winkellink.
 * label: vaste naam (data-klik) van de knop, uit onze eigen catalogus; secret: klik op een
 * pagina met geheime link: zonder label tellen we dan alleen de winkel, nooit wat er gezocht werd.
 */
export function shopClick(href: string, label?: string, secret = false): { path: string; title: string } | null {
  let u: URL;
  try {
    u = new URL(href);
  } catch {
    return null;
  }
  // Partnerlink van bol: de echte bol-link zit in ?url=
  if (u.hostname === "partner.bol.com" && u.searchParams.get("url")) {
    try {
      u = new URL(u.searchParams.get("url")!);
    } catch {
      return null;
    }
  }
  // Awin-partnerlink: de echte winkellink zit in ?ued=
  if (/(^|\.)awin1\.com$/.test(u.hostname) && u.searchParams.get("ued")) {
    try {
      u = new URL(u.searchParams.get("ued")!);
    } catch {
      return null;
    }
  }
  // Daisycon-partnerlink (lt45.net e.d.): de winkel volgt uit de campagne (si), de bestemming staat in ?dl=
  if (u.pathname === "/c/" && u.searchParams.get("si")) {
    const dl = u.searchParams.get("dl");
    const domain = DAISYCON_CAMPAIGNS[u.searchParams.get("si")!];
    try {
      if (dl) u = new URL(dl);
      else if (domain) u = new URL(`https://www.${domain}/`);
      else return null;
    } catch {
      return null;
    }
  }
  // Winkels zonder eigen zoekadres zoeken via Google: "site:hema.nl ballonnen"
  let googleTerm = "";
  if (/(^|\.)google\.[a-z.]+$/.test(u.hostname)) {
    const m = (u.searchParams.get("q") ?? "").match(/site:(\S+)\s*(.*)/);
    if (!m) return null;
    googleTerm = m[2];
    try {
      u = new URL(`https://${m[1].replace(/^https?:\/\//, "")}`);
    } catch {
      return null;
    }
  }
  const shop = SHOPS.find((s) => s.hosts.test(u.hostname));
  if (!shop) return null;
  let term = label?.trim() || googleTerm || u.searchParams.get("searchtext") || u.searchParams.get("k") || u.searchParams.get("q") || u.searchParams.get("query") || u.searchParams.get("searchTerms") || "";
  if (!term) {
    // Productpagina: bol.com/nl/nl/p/<naam>/<id>/ of amazon.nl/<naam>/dp/<id>
    const parts = u.pathname.split("/").filter(Boolean);
    const i = shop.id === "bol" ? parts.indexOf("p") : shop.id === "amazon" ? parts.indexOf("dp") : -1;
    const slug = shop.id === "bol" ? parts[i + 1] : parts[i - 1];
    term = i >= 0 && slug ? decodeURIComponent(slug).replace(/-/g, " ") : "overig";
  }
  if (secret && !label?.trim()) term = "wenslijst of planning";
  term = term.toLowerCase().replace(/\s+/g, " ").slice(0, 80);
  return { path: `klik-${shop.id}/${term.replace(/ /g, "-")}`, title: `${shop.name}: ${term}` };
}

/** Pagina's met een geheime code in het adres: die code sturen we nooit naar GoatCounter. */
const SECRET_PATH = /^\/(planning|samen|gedeeld|wenslijst|cadeaulijst|lootjes\/bekijk|feest|fotomuur|aanmelden|vriend)\/[^/]+/;

/** Herkomst alleen meesturen als die van een andere site komt (een eigen adres kan een geheime link zijn). */
function externalReferrer(): string {
  try {
    const r = document.referrer;
    return r && new URL(r).origin !== window.location.origin ? r : "";
  } catch {
    return "";
  }
}

/** Pad zoals we het tellen; null = niet tellen. */
export function countPath(pathname: string): string | null {
  if (pathname.startsWith("/beheer")) return null;
  const secret = pathname.match(SECRET_PATH);
  if (secret) return pathname.replace(SECRET_PATH, "/$1/[link]");
  return pathname;
}

export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    const path = countPath(pathname);
    if (!path) return;
    let tries = 0;
    // Wacht tot het script geladen is (het laadt na de pagina).
    const t = window.setInterval(() => {
      const gc = (window as unknown as { goatcounter?: GoatCounter }).goatcounter;
      if (gc?.count) {
        window.clearInterval(t);
        gc.count({ path, title: path === pathname ? document.title : "", referrer: externalReferrer() });
      } else if (++tries > 40) window.clearInterval(t);
    }, 250);
    return () => window.clearInterval(t);
  }, [pathname]);

  // Klikken op bol- en Amazon-knoppen tellen (zonder cookies, net als bezoeken).
  useEffect(() => {
    const path = countPath(pathname);
    if (!path) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const click = a.dataset.pin ? { path: `pinterest/${a.dataset.pin}`, title: `Pinterest: ${a.dataset.pin}` } : shopClick(a.href, a.dataset.klik, path !== pathname);
      const gc = (window as unknown as { goatcounter?: GoatCounter }).goatcounter;
      if (click && gc?.count) gc.count({ ...click, event: true });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);

  if (pathname.startsWith("/beheer")) return null;
  return <Script id="goatcounter" src="https://gc.zgo.at/count.js" strategy="afterInteractive" data-goatcounter={ENDPOINT} data-goatcounter-settings='{"no_onload":true}' />;
}
