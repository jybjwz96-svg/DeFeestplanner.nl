import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { GameBrowser } from "@/components/ideas/GameBrowser";

export const metadata: Metadata = {
  title: "Feestspelletjes voor kinderen en volwassenen",
  description: "Leuke spelletjes voor kinderfeestjes, verjaardagen, Koningsdag, Sinterklaas en meer. Met uitleg en wat je nodig hebt.",
  alternates: { canonical: "/spelletjes" },
};

export default function SpelletjesPage() {
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Ideeën</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Spelletjes en activiteiten</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Van koekhappen tot pubquiz: spelletjes die altijd werken, met korte uitleg en wat je nodig hebt. Kies voor wie en waar, en je ziet wat past.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/bingo" className="btn btn-secondary btn-sm">
          🎲 Feestbingo om te printen
        </Link>
        <Link href="/lootjes" className="btn btn-secondary btn-sm">
          🎁 Lootjes trekken
        </Link>
      </div>
      <div className="mt-8">
        <GameBrowser />
      </div>
      <Link href="/feesten" className="btn btn-secondary mt-10">
        Plan je feest
      </Link>
    </div>
  );
}
