import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import { PARTY_TYPES } from "@/data/partyTypes";
import { STYLES, unsplash } from "@/data/styles";
import { PARTY_IDEAS } from "@/lib/partyFinder";

export const metadata: Metadata = {
  title: "Feestsuggesties met foto's",
  description: "Kijk rond voor ideeën: per feest en thema een paar sfeerfoto's, met één klik naar de planner.",
  alternates: { canonical: "/suggesties" },
};

type Photo = { src: string; alt: string; caption: string; href: string };

/** Sfeerfoto's per feest of idee: eigen foto eerst, daarna foto's uit de passende stijlen (zo min mogelijk dubbel). */
function photosFor(styles: string[], used: Set<string>, first?: { src: string; alt: string }, max = 3): Photo[] {
  const out: Photo[] = first ? [{ ...first, caption: "", href: "" }] : [];
  const candidates = styles.flatMap((id) => {
    const s = STYLES.find((x) => x.id === id);
    return s ? s.photos.map((p) => ({ p, s })) : [];
  });
  // Eerst één foto per stijl, daarna pas een tweede foto van dezelfde stijl.
  const ordered = [...candidates.filter((c, i) => candidates.findIndex((d) => d.s.id === c.s.id) === i), ...candidates];
  // Eerste ronde: alleen foto's die nog nergens op de pagina staan; tweede ronde: aanvullen.
  for (const fresh of [true, false]) {
    for (const { p, s } of ordered) {
      if (out.length >= max) break;
      if ((fresh && used.has(p.id)) || out.some((o) => o.src.includes(p.id))) continue;
      used.add(p.id);
      out.push({ src: unsplash(p.id, 700, 520), alt: p.alt, caption: s.name, href: `/inspiratie#${s.id}` });
    }
  }
  return out;
}

/** Per onderdeel eerst zes kaarten; de rest klapt open (minder scrollen op de telefoon). */
const SHOW = 6;

export default function SuggestiesPage() {
  const used = new Set<string>();
  const parties = PARTY_TYPES.map((p) => ({
    id: p.slug,
    name: p.name,
    tagline: p.tagline,
    href: `/feesten/${p.slug}`,
    cta: "Plan dit feest",
    photos: photosFor(p.styles, used, p.imageUrl ? { src: p.imageUrl.replace("w=1600", "w=700"), alt: p.name } : undefined),
  }));
  const ideas = PARTY_IDEAS.map((i) => ({
    id: i.id,
    name: `${i.emoji} ${i.name}`,
    tagline: i.tagline,
    href: `/eigen-feest?idee=${encodeURIComponent(i.prompt.replace("{gasten}", "20"))}&stijl=${i.styles[0] ?? ""}`,
    cta: "Maak hier een lijst voor",
    photos: photosFor(i.styles, used, undefined, 2),
  }));

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Suggesties</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Kijk rond en laat je inspireren</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Per feest en thema een paar sfeerfoto&apos;s. Zie je iets leuks? Met één klik heb je er een complete planning voor.
      </p>

      <nav className="no-print mt-6 flex flex-wrap gap-2" aria-label="Kies een onderdeel">
        <a href="#feesten" className="rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink-soft hover:border-accent hover:text-accent">
          🎉 Feesten
        </a>
        <a href="#ideeen" className="rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink-soft hover:border-accent hover:text-accent">
          💡 Feestideeën en thema&apos;s
        </a>
      </nav>

      {[
        { id: "feesten", title: "Feesten", list: parties },
        { id: "ideeen", title: "Feestideeën en thema's", list: ideas },
      ].map((block) => (
        <section key={block.id} id={block.id} className="mt-12 scroll-mt-24">
          <h2 className="text-3xl font-semibold">{block.title}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {block.list.slice(0, SHOW).map((x) => (
              <article key={x.id} className="card overflow-hidden">
                <div className={`grid gap-1 ${x.photos.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                  {x.photos.map((p) => (
                    <figure key={p.src} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.src} alt={p.alt} className="h-36 w-full object-cover sm:h-44" loading="lazy" />
                      {p.caption && (
                        <figcaption className="absolute bottom-1 left-1 rounded-full bg-black/50 px-2 py-0.5 text-[11px] text-white">
                          <Link href={p.href}>{p.caption}</Link>
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
                <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="font-display text-xl font-semibold">{x.name}</h3>
                    <p className="mt-1 text-sm text-ink-soft">{x.tagline}</p>
                  </div>
                  <Link href={x.href} className="btn btn-secondary btn-sm shrink-0 self-start sm:self-auto">
                    {x.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          {block.list.length > SHOW && (
            <details className="group mt-6">
              <summary className="btn btn-secondary cursor-pointer list-none group-open:hidden">Toon alle {block.list.length} {block.id === "feesten" ? "feesten" : "ideeën"}</summary>
              <div className="grid gap-6 md:grid-cols-2">
                {block.list.slice(SHOW).map((x) => (
                  <article key={x.id} className="card overflow-hidden">
                    <div className={`grid gap-1 ${x.photos.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                      {x.photos.map((p) => (
                        <figure key={p.src} className="relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.src} alt={p.alt} className="h-36 w-full object-cover sm:h-44" loading="lazy" />
                          {p.caption && (
                            <figcaption className="absolute bottom-1 left-1 rounded-full bg-black/50 px-2 py-0.5 text-[11px] text-white">
                              <Link href={p.href}>{p.caption}</Link>
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                    <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h3 className="font-display text-xl font-semibold">{x.name}</h3>
                        <p className="mt-1 text-sm text-ink-soft">{x.tagline}</p>
                      </div>
                      <Link href={x.href} className="btn btn-secondary btn-sm shrink-0 self-start sm:self-auto">
                        {x.cta} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </details>
          )}
        </section>
      ))}
    </div>
  );
}
