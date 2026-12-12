"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Smartphone } from "lucide-react";
import Link from "@/components/SmartLink";
import { errorText } from "@/lib/errorText";

/** Leest de persoonlijke sleutel uit het #-deel van de link (dat komt nooit in logboeken) en koppelt dit apparaat. */
export function DeviceConnect() {
  const router = useRouter();
  const [state, setState] = useState<"bezig" | "fout">("bezig");
  const [msg, setMsg] = useState("");
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const key = window.location.hash.replace("#", "").trim();
    history.replaceState(null, "", "/overzetten");
    if (!/^[a-f0-9-]{36}$/.test(key)) {
      setState("fout");
      setMsg("Deze link is niet compleet. Kopieer hem nog eens helemaal.");
      return;
    }
    fetch("/api/eigenaar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Dat lukte niet.");
        router.replace("/mijn-planning?gekoppeld=1");
      })
      .catch((e) => {
        setState("fout");
        setMsg(errorText(e, "Dat lukte niet."));
      });
  }, [router]);

  return (
    <div className="card p-8 text-center">
      <Smartphone className="mx-auto h-8 w-8 text-accent" />
      {state === "bezig" ? (
        <p className="mt-4 flex items-center justify-center gap-2 text-ink-soft">
          <Loader2 className="h-4 w-4 animate-spin" /> Je planning wordt op dit apparaat gezet...
        </p>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold">Dat lukte niet</h1>
          <p className="mt-2 text-ink-soft">{msg}</p>
          <Link href="/mijn-planning" className="btn btn-primary mt-6">
            Naar mijn planningen
          </Link>
        </>
      )}
    </div>
  );
}
