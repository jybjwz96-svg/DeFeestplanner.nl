import { ApiError, handle, json, parseBody } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { MAX_PEOPLE, createPerson, listPeople } from "@/lib/db/account";
import { personSchema } from "@/lib/accountValidation";

export const GET = handle(async () => {
  const id = await requireAccountId();
  return json({ people: await listPeople(id) });
});

export const POST = handle(async (req: Request) => {
  const id = await requireAccountId();
  const p = await parseBody(req, personSchema);
  if ((await listPeople(id)).length >= MAX_PEOPLE) throw new ApiError(422, `Je kunt maximaal ${MAX_PEOPLE} mensen bewaren.`);
  return json({ person: await createPerson(id, p) }, 201);
});
