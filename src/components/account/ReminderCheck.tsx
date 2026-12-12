"use client";

import { useState } from "react";
import type { Reminder } from "@/lib/db/accountExtra";

/** Afvinkrondje voor een herinnering (bewaart meteen). */
export function ReminderCheck({ reminder, onChange }: { reminder: Reminder; onChange?: (r: Reminder) => void }) {
  const [done, setDone] = useState(reminder.done);
  async function toggle() {
    const next = !done;
    setDone(next);
    const { id, ...rest } = reminder;
    const r = await fetch(`/api/account/herinneringen/${id}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...rest, done: next }) }).catch(() => null);
    if (!r?.ok) setDone(!next);
    else onChange?.({ ...reminder, done: next });
  }
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={done ? `${reminder.title}: gedaan` : `${reminder.title}: afvinken`}
      onClick={toggle}
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition ${done ? "border-sage bg-sage text-white" : "border-sand-300 bg-white hover:border-sage"}`}
    >
      {done && (
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}
