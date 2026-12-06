import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { Mail } from "lucide-react";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { CONTACT_EMAIL, SITE_NAME, SOCIAL, abs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact en social media",
  description: "Volg DeFeestplanners.nl op Instagram en TikTok, of mail ons op info@defeestplanners.nl met je vraag, tip of idee.",
  alternates: { canonical: "/contact" },
};

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);
const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
    <path d="M16.6 3c.4 2.2 1.8 3.7 4 4v3.1c-1.5 0-2.9-.4-4-1.2v6.3c0 3.6-2.9 6.3-6.3 6.3S4 18.8 4 15.2s2.9-6.3 6.3-6.3c.3 0 .7 0 1 .1v3.2a3.2 3.2 0 1 0 2.2 3V3h3.1Z" />
  </svg>
);

export default function ContactPage() {
  const channels = [
    { name: "Instagram", icon: <InstagramIcon />, handle: SOCIAL.instagram, href: SOCIAL.instagram ? `https://www.instagram.com/${SOCIAL.instagram}/` : null },
    { name: "TikTok", icon: <TikTokIcon />, handle: SOCIAL.tiktok, href: SOCIAL.tiktok ? `https://www.tiktok.com/@${SOCIAL.tiktok}` : null },
  ];
  const sameAs = channels.flatMap((c) => (c.href ? [c.href] : []));
  return (
    <div className="container-page max-w-2xl pt-8 pb-12 sm:pt-12">
      <JsonLd
        data={[
          breadcrumbLd([["Contact", "/contact"]]),
          { "@context": "https://schema.org", "@type": "ContactPage", url: abs("/contact"), about: { "@type": "Organization", name: SITE_NAME, url: abs("/"), email: CONTACT_EMAIL, ...(sameAs.length ? { sameAs } : {}) } },
        ]}
      />
      <p className="eyebrow">Contact en social media</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Volg ons of stuur een bericht</h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-soft">Feestideeën en tips zie je op onze socials. Vraag, tip of idee? Mail ons gerust.</p>

      <ul className="mt-6 grid gap-3">
        {channels.map((c) => {
          const inner = (
            <>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">{c.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{c.name}</span>
                <span className="block truncate text-sm text-ink-soft">{c.handle ? `@${c.handle}` : "Binnenkort te volgen"}</span>
              </span>
              {!c.href && <span className="shrink-0 rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-ink-muted">Coming soon</span>}
            </>
          );
          return (
            <li key={c.name}>
              {c.href ? (
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5">
                  {inner}
                </a>
              ) : (
                <div className="card flex items-center gap-4 p-4 opacity-80">{inner}</div>
              )}
            </li>
          );
        })}
        <li>
          <a href={`mailto:${CONTACT_EMAIL}`} className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
              <Mail className="h-6 w-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">E-mail</span>
              <span className="block truncate text-sm text-ink-soft">{CONTACT_EMAIL}</span>
            </span>
          </a>
        </li>
      </ul>

      <p className="mt-8 text-sm text-ink-soft">
        Hulp nodig bij het plannen? Kijk bij de{" "}
        <Link href="/gidsen" className="underline hover:text-accent">
          gidsen
        </Link>{" "}
        of begin meteen met{" "}
        <Link href="/feesten" className="underline hover:text-accent">
          je eigen checklist
        </Link>
        .
      </p>
    </div>
  );
}
