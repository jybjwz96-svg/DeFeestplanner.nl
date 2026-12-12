"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";

/** Vriendschap accepteren via iemands uitnodigingslink. */
export function AcceptFriendButton({ token, name }: { token: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function accept() {
    setBusy(true);
    setErr("");
    const r = await fetch("/api/account/vrienden", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) }).catch(() => null);
    if (!r?.ok) {
      const d = r ? await r.json().catch(() => ({})) : {};
      setErr(d.error ?? "Dat lukte niet. Probeer het opnieuw.");
      setBusy(false);
      return;
    }
    router.push("/account/mensen?vriend=1#vrienden");
  }
  return (
    <div>
      <button type="button" onClick={accept} disabled={busy} className="btn btn-primary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Word vrienden met {name}
      </button>
      {err && <p className="mt-2 text-sm text-accent-dark">{err}</p>}
    </div>
  );
}
