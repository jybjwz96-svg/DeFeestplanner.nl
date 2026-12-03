"use client";

import { Trash2 } from "lucide-react";

/** Verwijderknop met een extra vraag, zodat je niet per ongeluk iets weggooit. */
export function DeleteButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action="/api/beheer/verwijderen"
      method="post"
      onSubmit={(e) => {
        if (!window.confirm(`Planning "${name}" definitief verwijderen? Dit kan niet ongedaan worden gemaakt.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-ghost btn-sm text-danger" aria-label={`Verwijder ${name}`}>
        <Trash2 className="h-3.5 w-3.5" /> Verwijderen
      </button>
    </form>
  );
}
