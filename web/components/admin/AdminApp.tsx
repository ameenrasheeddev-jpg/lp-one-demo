"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import RoomCalendar, { CLOSE, hourLabel, OPEN } from "./RoomCalendar";

/* ---------- API ---------- */

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "lpone-admin-token";

export type Status = "new" | "contacted" | "tour_booked" | "confirmed" | "won" | "lost" | "spam";

export interface Lead {
  id: number;
  created_at: string;
  updated_at: string;
  type: string;
  ref: string | null;
  name: string;
  phone: string;
  email: string | null;
  company: string | null;
  space: string | null;
  visit_date: string | null;
  visit_time: string | null;
  start_hour: number | null;
  hours: number | null;
  people: string | null;
  message: string | null;
  page: string | null;
  status: Status;
  follow_up: string | null;
  quoted_price: string | null;
  owner_notes: string | null;
}

interface Stats {
  total: number;
  by_status: Record<Status, number>;
  new_this_week: number;
  follow_ups_due: number;
}

export const STATUSES: { id: Status; label: string }[] = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "tour_booked", label: "Tour booked" },
  { id: "confirmed", label: "Confirmed" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
  { id: "spam", label: "Spam" },
];
const LABEL = Object.fromEntries(STATUSES.map((s) => [s.id, s.label])) as Record<Status, string>;
const TYPES = ["Enquiry", "Day Pass", "Conference Room", "Free tour"];
const PAGE = 50;

export class AuthError extends Error {}

function readToken(): string {
  try { return sessionStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
}
function saveToken(t: string) {
  try { if (t) sessionStorage.setItem(TOKEN_KEY, t); else sessionStorage.removeItem(TOKEN_KEY); } catch { /* private mode */ }
}

export async function api<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(API + path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  });
  if (res.status === 401) throw new AuthError("Please log in again.");
  if (!res.ok) {
    let msg = `Something went wrong (${res.status}).`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") msg = body.detail;
    } catch { /* not JSON */ }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

/* ---------- helpers ---------- */

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
const waLink = (phone: string) => {
  let d = phone.replace(/\D/g, "");
  if (d.length === 10) d = "91" + d;
  return `https://wa.me/${d}`;
};
const rupees = (v: string | null) =>
  v == null ? "" : "₹" + Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 });

/* ---------- app ---------- */

export default function AdminApp() {
  const [token, setToken] = useState<string | null>(null); // null = not read yet

  useEffect(() => setToken(readToken()), []);

  const logout = useCallback(() => { saveToken(""); setToken(""); }, []);

  if (token === null) return <div className="admin admin--loading" />;
  if (!API) return <div className="admin"><p className="admin-alert">NEXT_PUBLIC_API_URL is not set, so the dashboard cannot reach the API.</p></div>;
  if (!token) return <Login onToken={(t) => { saveToken(t); setToken(t); }} />;
  return <Dashboard token={token} onLogout={logout} />;
}

function Login({ onToken }: { onToken: (t: string) => void }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api<{ token: string }>("/api/admin/login", "", { method: "POST", body: JSON.stringify({ password }) });
      onToken(r.token);
    } catch (err) {
      setError(err instanceof AuthError ? "Wrong password." : (err as Error).message || "Could not reach the API.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin admin--login">
      <form className="admin-login" onSubmit={submit}>
        <img src="/assets/img/lpone-logo-dark.png" alt="LP One" width={120} height={40} />
        <h1>Leads dashboard</h1>
        <label htmlFor="pw">Owner password</label>
        <input id="pw" type="password" autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} required autoFocus />
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button className="admin-btn admin-btn--primary" disabled={busy || !password}>{busy ? "Checking…" : "Log in"}</button>
      </form>
    </div>
  );
}

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [status, setStatus] = useState<Status | "" | "due">("");
  const [type, setType] = useState("");
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState<"leads" | "calendar">("leads");

  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (status === "due") p.set("due", "true");
    else if (status) p.set("status", status);
    if (type) p.set("type", type);
    if (search) p.set("q", search);
    return p;
  }, [status, type, search]);

  const fail = useCallback((err: unknown) => {
    if (err instanceof AuthError) onLogout();
    else setError((err as Error).message || "Could not reach the API.");
  }, [onLogout]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const p = new URLSearchParams(query);
      p.set("limit", String(PAGE));
      p.set("offset", String(offset));
      const [page, s] = await Promise.all([
        api<{ items: Lead[]; total: number }>(`/api/admin/leads?${p}`, token),
        api<Stats>("/api/admin/stats", token),
      ]);
      setLeads(page.items);
      setTotal(page.total);
      setStats(s);
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }, [query, offset, token, fail]);

  useEffect(() => { load(); }, [load]);

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => { setOffset(0); setSearch(q.trim()); }, 350);
    return () => clearTimeout(t);
  }, [q]);

  function pick(s: typeof status) { setStatus(s); setOffset(0); setOpenId(null); }

  function onSaved(updated: Lead) {
    setLeads((list) => list.map((l) => (l.id === updated.id ? updated : l)));
    api<Stats>("/api/admin/stats", token).then(setStats).catch(fail);
  }

  async function exportCsv() {
    try {
      const p = new URLSearchParams(query);
      p.delete("due");
      const res = await fetch(`${API}/api/admin/leads/export.csv?${p}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401) throw new AuthError();
      if (!res.ok) throw new Error("Export failed.");
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `lpone-leads-${today()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      fail(err);
    }
  }

  const tabs: { id: typeof status; label: string; count?: number }[] = [
    { id: "", label: "All", count: stats?.total },
    { id: "due", label: "Follow-ups due", count: stats?.follow_ups_due },
    ...STATUSES.map((s) => ({ id: s.id, label: s.label, count: stats?.by_status[s.id] })),
  ];

  return (
    <div className="admin">
      <header className="admin-top">
        <a href="/" className="admin-brand"><img src="/assets/img/lpone-logo-dark.png" alt="LP One" width={96} height={32} /></a>
        <nav className="admin-views" aria-label="Dashboard view">
          <button className={"admin-view" + (view === "leads" ? " is-active" : "")} aria-pressed={view === "leads"} onClick={() => { setView("leads"); load(); }}>Leads</button>
          <button className={"admin-view" + (view === "calendar" ? " is-active" : "")} aria-pressed={view === "calendar"} onClick={() => setView("calendar")}>Room calendar</button>
        </nav>
        <div className="admin-top__actions">
          {view === "leads" && <button className="admin-btn" onClick={load} disabled={loading}>Refresh</button>}
          {view === "leads" && <button className="admin-btn" onClick={exportCsv}>Export CSV</button>}
          <button className="admin-btn admin-btn--ghost" onClick={onLogout}>Log out</button>
        </div>
      </header>

      {error && view === "calendar" && <p className="admin-alert" role="alert">{error}</p>}
      {view === "calendar" ? <RoomCalendar token={token} onError={fail} /> : <>
      <section className="admin-stats" aria-label="Summary">
        <Stat label="New, not contacted" value={stats?.by_status.new} tone="new" />
        <Stat label="Follow-ups due" value={stats?.follow_ups_due} tone="due" />
        <Stat label="This week" value={stats?.new_this_week} />
        <Stat label="Won" value={stats?.by_status.won} tone="won" />
      </section>

      <nav className="admin-tabs" aria-label="Filter by status">
        {tabs.map((t) => (
          <button key={t.id || "all"} className={"admin-tab" + (status === t.id ? " is-active" : "")}
            aria-pressed={status === t.id} onClick={() => pick(t.id)}>
            {t.label}{t.count != null && <span>{t.count}</span>}
          </button>
        ))}
      </nav>

      <div className="admin-filters">
        <input type="search" placeholder="Search name, phone, email, company or ref" value={q}
          onChange={(e) => setQ(e.target.value)} aria-label="Search leads" />
        <select value={type} onChange={(e) => { setType(e.target.value); setOffset(0); }} aria-label="Request type">
          <option value="">All requests</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      {error && <p className="admin-alert" role="alert">{error}</p>}

      <ul className={"admin-list" + (loading ? " is-loading" : "")}>
        {!loading && leads.length === 0 && <li className="admin-empty">No leads here yet.</li>}
        {leads.map((lead) => (
          <LeadRow key={lead.id} lead={lead} token={token} open={openId === lead.id}
            onToggle={() => setOpenId(openId === lead.id ? null : lead.id)} onSaved={onSaved} onError={fail} />
        ))}
      </ul>

      {total > PAGE && (
        <div className="admin-pager">
          <button className="admin-btn" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>Previous</button>
          <span>{offset + 1}–{Math.min(offset + PAGE, total)} of {total}</span>
          <button className="admin-btn" disabled={offset + PAGE >= total} onClick={() => setOffset(offset + PAGE)}>Next</button>
        </div>
      )}
      </>}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value?: number; tone?: string }) {
  return (
    <div className={"admin-stat" + (tone ? ` admin-stat--${tone}` : "")}>
      <strong>{value ?? "–"}</strong>
      <span>{label}</span>
    </div>
  );
}

function LeadRow({ lead, token, open, onToggle, onSaved, onError }: {
  lead: Lead; token: string; open: boolean; onToggle: () => void;
  onSaved: (l: Lead) => void; onError: (e: unknown) => void;
}) {
  const overdue = lead.follow_up && lead.follow_up <= today() && !["won", "lost", "spam"].includes(lead.status);
  return (
    <li className={"admin-lead" + (open ? " is-open" : "")}>
      <button className="admin-lead__row" onClick={onToggle} aria-expanded={open}>
        <span className={`admin-pill admin-pill--${lead.status}`}>{LABEL[lead.status]}</span>
        <span className="admin-lead__who">
          <strong>{lead.name}</strong>
          <small>{lead.type}{lead.space && !lead.space.startsWith(lead.type) ? ` · ${lead.space}` : ""}</small>
        </span>
        <span className="admin-lead__when">
          {lead.visit_date && <small>Visit {fmtDate(lead.visit_date)}</small>}
          {lead.follow_up && <small className={overdue ? "is-due" : ""}>Follow up {fmtDate(lead.follow_up)}</small>}
        </span>
        <span className="admin-lead__price">{rupees(lead.quoted_price)}</span>
        <time dateTime={lead.created_at}>{fmtDateTime(lead.created_at)}</time>
      </button>
      {open && <LeadDetail lead={lead} token={token} onSaved={onSaved} onError={onError} />}
    </li>
  );
}

export function LeadDetail({ lead, token, onSaved, onError }: {
  lead: Lead; token: string; onSaved: (l: Lead) => void; onError: (e: unknown) => void;
}) {
  const [status, setStatus] = useState<Status>(lead.status);
  const [followUp, setFollowUp] = useState(lead.follow_up || "");
  const [price, setPrice] = useState(lead.quoted_price ? String(Number(lead.quoted_price)) : "");
  const [notes, setNotes] = useState(lead.owner_notes || "");
  const isRoom = lead.type === "Conference Room";
  const [day, setDay] = useState(lead.visit_date || "");
  const [start, setStart] = useState(lead.start_hour ?? 10);
  const [hours, setHours] = useState(lead.hours ?? 1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setStatus(lead.status); setFollowUp(lead.follow_up || ""); setNotes(lead.owner_notes || "");
    setPrice(lead.quoted_price ? String(Number(lead.quoted_price)) : "");
    setDay(lead.visit_date || ""); setStart(lead.start_hour ?? 10); setHours(lead.hours ?? 1);
  }, [lead]);

  const slotDirty = isRoom && (day !== (lead.visit_date || "") || start !== (lead.start_hour ?? 10) || hours !== (lead.hours ?? 1));
  const dirty = slotDirty || status !== lead.status || followUp !== (lead.follow_up || "") ||
    price !== (lead.quoted_price ? String(Number(lead.quoted_price)) : "") || notes !== (lead.owner_notes || "");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setMsg("");
    try {
      const updated = await api<Lead>(`/api/admin/leads/${lead.id}`, token, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          follow_up: followUp || null,
          quoted_price: price.trim() === "" ? null : price.trim(),
          owner_notes: notes.trim() || null,
          ...(slotDirty && day ? { visit_date: day, start_hour: start, hours: Math.min(hours, CLOSE - start) } : {}),
        }),
      });
      onSaved(updated);
      setSaved(true);
    } catch (err) {
      if (err instanceof AuthError) onError(err);
      else setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const facts: [string, React.ReactNode][] = [
    ["Phone", <a key="p" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>{lead.phone}</a>],
    ["Email", lead.email ? <a key="e" href={`mailto:${lead.email}`}>{lead.email}</a> : null],
    ["Company", lead.company],
    ["Space", lead.space],
    ["Date", lead.visit_date ? `${fmtDate(lead.visit_date)}${lead.visit_time ? ` · ${lead.visit_time}` : ""}` : null],
    ["People", lead.people],
    ["Ref", lead.ref],
    ["Received", fmtDateTime(lead.created_at)],
    ["Page", lead.page],
  ];

  return (
    <div className="admin-detail">
      <div className="admin-detail__info">
        <dl>
          {facts.filter(([, v]) => v).map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
        </dl>
        {lead.message && <blockquote>{lead.message}</blockquote>}
        <div className="admin-detail__quick">
          <a className="admin-btn" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>Call</a>
          <a className="admin-btn" href={waLink(lead.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          {lead.email && <a className="admin-btn" href={`mailto:${lead.email}`}>Email</a>}
        </div>
      </div>

      <form className="admin-detail__edit" onSubmit={save}>
        {isRoom && (
          <fieldset className="admin-detail__slot">
            <legend>Room booking</legend>
            <label>Date<input type="date" value={day} onChange={(e) => setDay(e.target.value)} /></label>
            <label>Start
              <select value={start} onChange={(e) => setStart(Number(e.target.value))}>
                {Array.from({ length: CLOSE - OPEN }, (_, i) => OPEN + i).map((h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
              </select>
            </label>
            <label>Hours
              <select value={Math.min(hours, CLOSE - start)} onChange={(e) => setHours(Number(e.target.value))}>
                {Array.from({ length: CLOSE - start }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} (until {hourLabel(start + n)})</option>)}
              </select>
            </label>
          </fieldset>
        )}
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        <label>Follow up on
          <input type="date" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
        </label>
        <label>Quoted price (₹)
          <input type="number" min="0" step="1" inputMode="decimal" placeholder="Not quoted yet"
            value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="admin-detail__notes">Notes
          <textarea rows={3} maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)}
            placeholder="What was discussed, next step…" />
        </label>
        <div className="admin-detail__save">
          <button className="admin-btn admin-btn--primary" disabled={saving || !dirty}>{saving ? "Saving…" : "Save"}</button>
          {saved && !dirty && <span role="status">Saved</span>}
          {msg && <span className="admin-error" role="alert">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
