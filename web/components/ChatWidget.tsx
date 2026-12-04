"use client";

// Website chat assistant. Talks to POST /api/chat (FastAPI → Claude), which answers questions,
// checks the conference room and saves enquiries as leads in the owner dashboard.

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const STORE = "lpone-chat";
const MAX_TURNS = 40; // the API accepts up to 40 messages; older ones are dropped

type Turn = { role: "user" | "assistant"; content: string; saved?: boolean; error?: boolean };

const WELCOME = "Hi! I'm the LP One assistant. Ask me about workspaces, prices, timings or parking, or I can check the conference room for you.";
const SUGGESTIONS = [
  "Conference room price?",
  "Is the room free tomorrow?",
  "What does a virtual office include?",
  "Timings and parking",
];

// turn URLs, emails and phone numbers in a reply into links, without using innerHTML
const LINK_RE = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d ]{8,}\d)/g;
function Linkify({ text }: { text: string }) {
  const parts = text.split(LINK_RE);
  return (
    <>
      {parts.map((p, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
        if (p.startsWith("http")) return <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p.replace(/^https?:\/\//, "")}</a>;
        if (p.includes("@")) return <a key={i} href={`mailto:${p}`}>{p}</a>;
        const digits = p.replace(/\D/g, "");
        return digits.length >= 10 ? <a key={i} href={`tel:+${digits.length === 10 ? "91" + digits : digits}`}>{p}</a> : <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // keep the conversation while the visitor moves between pages (this tab only)
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
      if (saved && Array.isArray(saved.turns)) setTurns(saved.turns);
      if (saved?.open) setOpen(true);
    } catch { /* storage blocked */ }
  }, []);
  useEffect(() => {
    try { sessionStorage.setItem(STORE, JSON.stringify({ turns, open })); } catch { /* storage blocked */ }
  }, [turns, open]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, busy, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = useCallback(() => { setOpen(false); launcherRef.current?.focus({ preventScroll: true }); }, []);

  async function send(text: string) {
    const msg = text.trim().slice(0, 2000);
    if (!msg || busy) return;
    const next: Turn[] = [...turns.filter((t) => !t.error), { role: "user", content: msg }];
    setTurns(next);
    setDraft("");
    setBusy(true);
    try {
      // the API wants a strict user/assistant alternation that starts with the visitor
      let history = next.map(({ role, content }) => ({ role, content }));
      while (history.length > MAX_TURNS || (history.length && history[0].role !== "user")) history = history.slice(1);
      const res = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, page: location.pathname }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = typeof body.detail === "string" ? body.detail
          : "Sorry, something went wrong. Please call or WhatsApp us on +91 9567 0444 01.";
        setTurns([...next, { role: "assistant", content: detail, error: true }]);
      } else {
        setTurns([...next, { role: "assistant", content: body.reply, saved: body.saved }]);
        setDemo(!!body.demo);
      }
    } catch {
      setTurns([...next, { role: "assistant", content: "I couldn't connect. Please check your internet, or call +91 9567 0444 01.", error: true }]);
    } finally {
      setBusy(false);
      inputRef.current?.focus({ preventScroll: true });
    }
  }

  function restart() {
    setTurns([]);
    setDraft("");
    inputRef.current?.focus();
  }

  if (!API) return null;

  return (
    <>
      <button ref={launcherRef} className={"float-btn float-btn--chat" + (open ? " is-open" : "")} type="button"
        aria-label={open ? "Close chat assistant" : "Ask the LP One assistant"} aria-expanded={open} aria-controls="lpChat"
        onClick={() => (open ? close() : setOpen(true))}>
        <svg aria-hidden="true"><use href={open ? "#ic-close" : "#ic-sparkle"} /></svg>
        {!open && turns.length === 0 && <span className="float-btn__label">Ask us</span>}
      </button>

      {mounted && createPortal(<section id="lpChat" className="chat" role="dialog" aria-label="LP One assistant" hidden={!open}>
        <header className="chat__head">
          <span className="chat__avatar" aria-hidden="true"><svg><use href="#ic-sparkle" /></svg></span>
          <div className="chat__title">
            <strong>LP One assistant</strong>
            <small>{demo ? "Demo · instant answers" : "AI · answers instantly, any time"}</small>
          </div>
          {turns.length > 0 && <button type="button" className="chat__icon" onClick={restart} aria-label="Start a new chat" title="New chat">↺</button>}
          <button type="button" className="chat__icon" onClick={close} aria-label="Close chat">
            <svg aria-hidden="true"><use href="#ic-close" /></svg>
          </button>
        </header>

        <div className="chat__list" ref={listRef} aria-live="polite">
          <p className="chat__msg chat__msg--bot">{WELCOME}</p>
          {turns.length === 0 && (
            <div className="chat__chips">
              {SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}
            </div>
          )}
          {turns.map((t, i) => (
            <Fragment key={i}>
              <p className={"chat__msg " + (t.role === "user" ? "chat__msg--me" : "chat__msg--bot") + (t.error ? " is-error" : "")}>
                {t.role === "assistant" ? <Linkify text={t.content} /> : t.content}
              </p>
              {t.saved && <p className="chat__saved"><svg aria-hidden="true"><use href="#ic-check" /></svg> Your details were sent to the LP One team</p>}
            </Fragment>
          ))}
          {busy && <p className="chat__msg chat__msg--bot chat__typing" aria-label="Assistant is typing"><i /><i /><i /></p>}
        </div>

        <form className="chat__form" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
          <label htmlFor="lpChatInput" className="sr-only">Your message</label>
          <textarea id="lpChatInput" ref={inputRef} rows={1} maxLength={2000} placeholder="Type your question…"
            value={draft} onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(draft); } }} />
          <button type="submit" disabled={busy || !draft.trim()} aria-label="Send">
            <svg aria-hidden="true"><use href="#ic-arrow" /></svg>
          </button>
        </form>
        <p className="chat__note">{demo ? "Demo assistant with quick answers." : "AI assistant, it can make mistakes."} Bookings are confirmed by the LP One team.</p>
      </section>, document.body)}
    </>
  );
}
