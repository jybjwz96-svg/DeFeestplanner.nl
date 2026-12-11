import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import { FreeSearch } from "@/components/FreeSearch";
import { AFFILIATE_DISCLAIMER } from "@/lib/affiliate";

export const metadata: Metadata = {
  title: "Zelf zoeken bij bol en Amazon",
  description: "Zoek zelf elk artikel bij bol of Amazon: feestspullen, cadeaus of iets heel anders. Typ wat je zoekt en kies een winkel.",
  alternates: { canonical: "/zoeken" },
};

export default function ZoekenPage() {
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Zelf zoeken</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Zoek alles bij bol en Amazon</h1>
      <p className="mt-2 text-ink-soft">Feestspullen, een cadeau of iets heel anders: typ wat je zoekt en tik op een winkel.</p>

      <div className="mt-5">
        <FreeSearch />
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-sm">
        <Link href="/alles-voor-je-feest" className="chip">
          Alles voor je feest per categorie <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link href="/cadeau-ideeen" className="chip">
          Cadeau-ideeën <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <p className="mt-6 text-xs text-ink-muted">{AFFILIATE_DISCLAIMER}</p>
    </div>
  );
}
