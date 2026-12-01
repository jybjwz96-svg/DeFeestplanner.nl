import { assistantSchema } from "@/lib/validation";
import { handle, json, parseBody } from "@/lib/api";
import { runAssistant } from "@/lib/assistant";
import { listArticles, listCategories, listPartyTypes } from "@/lib/db/catalog";

/** Zet een vrije omschrijving om in een feestvoorstel (AI of regel-gebaseerd). */
export const POST = handle(async (req: Request) => {
  const { description } = await parseBody(req, assistantSchema);
  const result = await runAssistant(description, { articles: (await listArticles()), categories: (await listCategories()), parties: (await listPartyTypes()) });
  return json(result);
});
