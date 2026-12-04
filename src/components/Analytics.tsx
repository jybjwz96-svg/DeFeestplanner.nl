"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Bezoekers tellen met GoatCounter: zonder cookies en zonder persoonsgegevens.
 * Niet op de beheerpagina. Links met een geheime code (planning, wenslijst, helperlink)
 * tellen we zonder die code, zodat die nooit bij GoatCounter terechtkomt.
 */
const ENDPOINT = "https://defeestplanner.goatcounter.com/count";

type GoatCounter = { count?: (o: { path: string; title?: string; referrer?: string }) => void };

/** Pad zoals we het tellen; null = niet tellen. */
export function countPath(pathname: string): string | null {
  if (pathname.startsWith("/beheer")) return null;
  const secret = pathname.match(/^\/(planning|samen|gedeeld|wenslijst|cadeaulijst|lootjes\/bekijk)\/[^/]+/);
  if (secret) return pathname.replace(/^\/(planning|samen|gedeeld|wenslijst|cadeaulijst)\/[^/]+/, "/$1/[link]");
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
        gc.count({ path, title: path === pathname ? document.title : "", referrer: document.referrer });
      } else if (++tries > 40) window.clearInterval(t);
    }, 250);
    return () => window.clearInterval(t);
  }, [pathname]);

  if (pathname.startsWith("/beheer")) return null;
  return <Script id="goatcounter" src="https://gc.zgo.at/count.js" strategy="afterInteractive" data-goatcounter={ENDPOINT} data-goatcounter-settings='{"no_onload":true}' />;
}
