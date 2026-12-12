import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAccountId } from "@/lib/auth";
import { listWishes } from "@/lib/db/accountExtra";
import { loadAccountPlans } from "@/lib/accountData";
import { AccountHeader } from "@/components/account/AccountNav";
import { WishesManager } from "@/components/account/WishesManager";

export const metadata: Metadata = { title: "Mijn verlanglijstje", robots: { index: false } };

export default async function VerlanglijstPage() {
  const id = await getAccountId();
  if (!id) redirect("/inloggen?terug=/account/verlanglijst");
  const [wishes, { plans }] = await Promise.all([listWishes(id).catch(() => []), loadAccountPlans(id)]);
  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <AccountHeader title="Mijn verlanglijstje" intro="Producten die je wilt kopen voor je feesten. Bewaar ze met het hartje bij een product, deel ze in per feest en vink af wat je al hebt gekocht." />
      <div className="mt-6">
        <WishesManager initial={wishes} plans={plans.map((p) => ({ id: p.plan.id, name: p.plan.name }))} />
      </div>
    </div>
  );
}
