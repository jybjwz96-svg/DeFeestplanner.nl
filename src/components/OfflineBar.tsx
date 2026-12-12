"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

/** Kleine balk bovenin (onderin staan de meldingen) zolang er geen internet is, zodat niemand denkt dat de site kapot is. */
export function OfflineBar() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (!offline) return null;
  return (
    <div role="status" className="no-print fixed inset-x-3 top-20 z-[60] mx-auto flex max-w-md items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-lg">
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden />
      Je bent offline. Wijzigingen worden pas bewaard als je weer verbinding hebt.
    </div>
  );
}
