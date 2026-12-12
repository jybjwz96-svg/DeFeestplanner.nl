"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Send, Trash2 } from "lucide-react";
import type { ChatMessage } from "@/lib/db/social";

export interface ChatPerson {
  id: string;
  name: string;
  avatar: string;
}

const time = (iso: string) => new Date(iso).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });
const day = (iso: string) => new Date(iso).toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Amsterdam" });

/**
 * Chat per feest voor de organisator en mede-planners. Nieuwe berichten komen vanzelf binnen
 * zolang de pagina open staat (elke paar seconden; bij stilte minder vaak), zonder extra diensten of kosten.
 */
export function ChatRoom({ planId, me, people, initial }: { planId: string; me: string; people: ChatPerson[]; initial: ChatMessage[] }) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef(initial.at(-1)?.createdAt ?? "");
  const who = new Map(people.map((p) => [p.id, p]));

  const scrollDown = () => requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }));

  const quietSince = useRef(0);
  const poll = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    const q = lastRef.current ? `?na=${encodeURIComponent(lastRef.current)}` : "";
    const r = await fetch(`/api/plans/${planId}/chat${q}`, { cache: "no-store" }).catch(() => null);
    if (!r?.ok) return;
    const d = (await r.json()) as { messages: ChatMessage[] };
    if (!d.messages.length) return;
    quietSince.current = Date.now();
    setMessages((m) => {
      const seen = new Set(m.map((x) => x.id));
      const add = d.messages.filter((x) => !seen.has(x.id));
      return add.length ? [...m, ...add] : m;
    });
    lastRef.current = d.messages.at(-1)!.createdAt;
    scrollDown();
  }, [planId]);

  useEffect(() => {
    scrollDown();
    quietSince.current = Date.now();
    // Elke 6 seconden kijken; is het al 2 minuten stil, dan elke 20 seconden (scheelt serververzoeken).
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(async () => {
        await poll();
        loop();
      }, Date.now() - quietSince.current > 120_000 ? 20_000 : 6_000);
    };
    loop();
    const onVis = () => {
      if (document.visibilityState === "visible") {
        quietSince.current = Date.now();
        poll();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [poll]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    setErr("");
    const r = await fetch(`/api/plans/${planId}/chat`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: t }) }).catch(() => null);
    setBusy(false);
    if (!r?.ok) {
      const d = r ? await r.json().catch(() => ({})) : {};
      setErr(d.error ?? "Versturen lukte niet. Probeer het opnieuw.");
      return;
    }
    const { message } = (await r.json()) as { message: ChatMessage };
    setMessages((m) => (m.some((x) => x.id === message.id) ? m : [...m, message]));
    if (message.createdAt > lastRef.current) lastRef.current = message.createdAt;
    setText("");
    quietSince.current = Date.now();
    scrollDown();
  }

  async function remove(m: ChatMessage) {
    setMessages((l) => l.filter((x) => x.id !== m.id));
    const r = await fetch(`/api/plans/${planId}/chat/${m.id}`, { method: "DELETE" }).catch(() => null);
    if (!r?.ok) setMessages((l) => [...l, m].sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
  }

  return (
    <section className="card flex flex-col overflow-hidden" aria-label="Chat">
      <div ref={listRef} className="h-[55vh] min-h-72 space-y-2 overflow-y-auto bg-sand-50 p-3 sm:p-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="grid h-full place-items-center text-center">
            <div>
              <p className="text-3xl" aria-hidden>
                💬
              </p>
              <p className="mt-2 font-semibold">Nog geen berichten</p>
              <p className="text-sm text-ink-soft">Begin het gesprek, bijvoorbeeld over wie wat regelt.</p>
            </div>
          </div>
        )}
        {messages.map((m, i) => {
          const mine = m.accountId === me;
          const p = who.get(m.accountId);
          const newDay = i === 0 || day(messages[i - 1].createdAt) !== day(m.createdAt);
          const sameAuthor = !newDay && i > 0 && messages[i - 1].accountId === m.accountId;
          return (
            <div key={m.id}>
              {newDay && <p className="my-2 text-center text-xs font-semibold text-ink-muted">{day(m.createdAt)}</p>}
              <div className={`group flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                {!mine && (
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-base shadow-sm ${sameAuthor ? "invisible" : ""}`} aria-hidden>
                    {p?.avatar || "🙂"}
                  </span>
                )}
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${mine ? "rounded-br-md bg-accent text-white" : "rounded-bl-md bg-white text-ink"}`}>
                  {!mine && !sameAuthor && <p className="text-xs font-semibold text-accent">{p?.name ?? "Oud lid"}</p>}
                  <p className="whitespace-pre-wrap break-words">{m.text}</p>
                  <p className={`mt-0.5 text-right text-[10px] ${mine ? "text-white/75" : "text-ink-muted"}`}>{time(m.createdAt)}</p>
                </div>
                {mine && (
                  <button type="button" onClick={() => remove(m)} className="rounded-full p-1.5 text-ink-muted opacity-60 hover:bg-danger-soft hover:text-danger group-hover:opacity-100" aria-label="Bericht verwijderen">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={send} className="flex items-end gap-2 border-t border-sand-200 bg-white p-2.5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(min-width: 640px)").matches) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          rows={1}
          maxLength={1000}
          placeholder="Typ een bericht…"
          aria-label="Bericht"
          className="input max-h-32 min-h-11 flex-1 resize-none"
        />
        <button type="submit" disabled={busy || !text.trim()} className="btn btn-primary h-11 w-11 shrink-0 p-0" aria-label="Versturen">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </form>
      {err && <p className="px-3 pb-2 text-sm text-accent-dark">{err}</p>}
    </section>
  );
}
