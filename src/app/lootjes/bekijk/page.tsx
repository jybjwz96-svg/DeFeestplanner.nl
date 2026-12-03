import type { Metadata } from "next";
import { LootjeView } from "@/components/ideas/LootjeView";

export const metadata: Metadata = {
  title: "Jouw lootje",
  description: "Bekijk wie jij hebt getrokken.",
  robots: { index: false },
};

export default function LootjeBekijkPage() {
  return (
    <div className="container-page max-w-2xl pt-8 pb-12 sm:pt-12">
      <LootjeView />
    </div>
  );
}
