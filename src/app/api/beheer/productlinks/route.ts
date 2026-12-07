import { revalidatePath } from "next/cache";
import { goTo, isAdmin } from "@/lib/admin";
import { addProductLink, hideProductLink, listArticles, listProductLinks } from "@/lib/db/catalog";
import { parseProductLinkForm } from "@/lib/productLinkForm";

/** Productlinks beheren vanaf /beheer: toevoegen of verbergen (nooit wissen). */
export async function POST(req: Request) {
  if (!(await isAdmin())) return goTo("/beheer");
  const form = await req.formData().catch(() => null);
  if (!form) return goTo("/beheer?product=fout#productlinks");
  try {
    if (form.get("actie") === "verbergen") {
      const id = Number(form.get("id"));
      if (Number.isInteger(id) && id > 0) await hideProductLink(id);
      refresh();
      return goTo("/beheer?product=verborgen#productlinks");
    }
    const parsed = parseProductLinkForm(form, new Set((await listArticles()).map((a) => a.slug)));
    if (!parsed.ok) return goTo(`/beheer?product=${parsed.error}#productlinks`);
    // Geen dubbele links: dezelfde link bij hetzelfde artikel staat er al.
    const same = (u: string) => u.replace(/\/+$/, "").toLowerCase();
    if ((await listProductLinks()).some((l) => l.articleSlug === parsed.value.articleSlug && same(l.url) === same(parsed.value.url))) return goTo("/beheer?product=dubbel#productlinks");
    await addProductLink(parsed.value);
    refresh();
    return goTo("/beheer?product=toegevoegd#productlinks");
  } catch (e) {
    console.error("[beheer] productlink mislukt:", e instanceof Error ? e.message : e);
    return goTo("/beheer?product=fout#productlinks");
  }
}

/** Feestpagina's opnieuw opbouwen, zodat de wijziging meteen zichtbaar is (anders binnen 5 minuten). */
function refresh() {
  try {
    revalidatePath("/feesten/[slug]", "page");
  } catch {
    /* geen probleem: de pagina's vernieuwen zichzelf binnen 5 minuten */
  }
}
