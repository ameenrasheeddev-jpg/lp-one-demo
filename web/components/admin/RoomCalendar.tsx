"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, AuthError, LeadDetail, STATUSES, type Lead, type Status } from "./AdminApp";

export const OPEN = 9;
export const CLOSE = 18;
export const PRICE_PER_HOUR = 300;
const HOURS = Array.from({ length: CLOSE - OPEN }, (_, i) => OPEN + i);
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; // closed on Sundays

const pad = (n: number) => String(n).padStart(2, "0");
const isoOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
const PENDING: Status[] = ["new", "contacted", "tour_booked"];

function mondayOf(d: Date) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}
function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export default function RoomCalendar({ token, onError }: { token: string; onError: (e: unknown) => void }) {
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [bookings, setBookings] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<number | null>(null);
  const [adding, setAdding] = useState<{ date: string; start: number } | null>(null);

  const days = useMemo(() => DAY_NAMES.map((_, i) => addDays(weekStart, i)), [weekStart]);
  const todayIso = isoOf(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setBookings(await api<Lead[]>(`/api/admin/calendar?start=${isoOf(weekStart)}&days=7`, token));
    } catch (err) {
      onError(err);
    } finally {
      setLoading(false);
    }
  }, [weekStart, token, onError]);

  useEffect(() => { load(); }, [load]);

  const open = bookings.find((b) => b.id === openId) || null;
  const hoursBooked = bookings.reduce((n, b) => n + (b.hours || 0), 0);
  const revenue = bookings.reduce((n, b) => n + Number(b.quoted_price || 0), 0);
  const range = `${days[0].toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${days[5].toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`;

  function move(weeks: number) {
    setOpenId(null);
    setAdding(null);
    setWeekStart((w) => (weeks === 0 ? mondayOf(new Date()) : addDays(w, 7 * weeks)));
  }

  return (
    <section className="cal" aria-label="Conference room calendar">
      <div className="cal-bar">
        <div className="cal-nav">
          <button className="admin-btn" onClick={() => move(-1)} aria-label="Previous week">‹</button>
          <button className="admin-btn" onClick={() => move(0)}>This week</button>
          <button className="admin-btn" onClick={() => move(1)} aria-label="Next week">›</button>
          <strong>{range}</strong>
        </div>
        <p className="cal-sum">
          {bookings.length} booking{bookings.length === 1 ? "" : "s"} · {hoursBooked} h · ₹{revenue.toLocaleString("en-IN")}
        </p>
        <button className="admin-btn admin-btn--primary" onClick={() => { setOpenId(null); setAdding({ date: isoOf(days.find((d) => isoOf(d) >= todayIso) || days[0]), start: 10 }); }}>
          + Add booking
        </button>
      </div>

      <div className="cal-legend">
        <span><i className="cal-key cal-key--confirmed" /> Confirmed / won</span>
        <span><i className="cal-key cal-key--pending" /> Request, not confirmed yet (still holds the room)</span>
        <span>Click an empty hour to add a booking. Sundays closed.</span>
      </div>

      <div className="cal-scroll">
        <div className={"cal-grid" + (loading ? " is-loading" : "")} style={{ gridTemplateRows: `auto repeat(${HOURS.length}, 52px)` }}>
          <div className="cal-corner" />
          {days.map((d, i) => (
            <div key={i} className={"cal-day" + (isoOf(d) === todayIso ? " is-today" : "")} style={{ gridColumn: i + 2 }}>
              {DAY_NAMES[i]} <b>{d.getDate()}</b>
            </div>
          ))}
          {HOURS.map((h, r) => (
            <div key={h} className="cal-hour" style={{ gridRow: r + 2 }}>{hourLabel(h)}</div>
          ))}
          {days.map((d, c) =>
            HOURS.map((h, r) => {
              const iso = isoOf(d);
              const past = iso < todayIso;
              return (
                <button key={`${c}-${h}`} className={"cal-cell" + (past ? " is-past" : "") + (iso === todayIso ? " is-today" : "")}
                  style={{ gridColumn: c + 2, gridRow: r + 2 }}
                  aria-label={`Add booking ${d.toDateString()} ${hourLabel(h)}`}
                  onClick={() => { setOpenId(null); setAdding({ date: iso, start: h }); }} />
              );
            }),
          )}
          {bookings.map((b) => {
            const col = days.findIndex((d) => isoOf(d) === b.visit_date);
            if (col < 0 || b.start_hour == null || !b.hours) return null;
            const pending = PENDING.includes(b.status);
            return (
              <button key={b.id}
                className={"cal-booking" + (pending ? " is-pending" : "") + (openId === b.id ? " is-open" : "")}
                style={{ gridColumn: col + 2, gridRow: `${b.start_hour - OPEN + 2} / span ${b.hours}` }}
                onClick={() => { setAdding(null); setOpenId(openId === b.id ? null : b.id); }}
                aria-expanded={openId === b.id}
                title={`${b.name} · ${hourLabel(b.start_hour)} – ${hourLabel(b.start_hour + b.hours)}${pending ? " · not confirmed" : ""}`}>
                <strong>{b.name}</strong>
                <small>{hourLabel(b.start_hour)} – {hourLabel(b.start_hour + b.hours)}{b.people ? ` · ${b.people}` : ""}</small>
                {pending && b.hours > 1 && <small className="cal-booking__tag">Not confirmed</small>}
              </button>
            );
          })}
        </div>
      </div>

      {open && (
        <div className="cal-panel">
          <div className="cal-panel__head">
            <h2>{open.name}</h2>
            <button className="admin-btn admin-btn--ghost" onClick={() => setOpenId(null)}>Close</button>
          </div>
          <LeadDetail lead={open} token={token} onError={onError}
            onSaved={(u) => { setBookings((list) => list.map((b) => (b.id === u.id ? u : b))); load(); }} />
        </div>
      )}

      {adding && (
        <AddBooking token={token} initial={adding} onCancel={() => setAdding(null)} onError={onError}
          onAdded={(b) => {
            setAdding(null);
            if (b.visit_date) setWeekStart(mondayOf(new Date(b.visit_date + "T00:00:00")));
            setOpenId(b.id);
            load();
          }} />
      )}
    </section>
  );
}

function AddBooking({ token, initial, onCancel, onAdded, onError }: {
  token: string; initial: { date: string; start: number }; onCancel: () => void;
  onAdded: (b: Lead) => void; onError: (e: unknown) => void;
}) {
  const [f, setF] = useState({
    name: "", phone: "", email: "", company: "", people: "",
    date: initial.date, start: initial.start, hours: 1, status: "confirmed" as Status, price: "", notes: "",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => { setF((x) => ({ ...x, date: initial.date, start: initial.start })); }, [initial.date, initial.start]);

  const maxHours = CLOSE - f.start;
  const hours = Math.min(f.hours, maxHours);
  const sunday = f.date ? new Date(f.date + "T00:00:00").getDay() === 0 : false;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const b = await api<Lead>("/api/admin/bookings", token, {
        method: "POST",
        body: JSON.stringify({
          name: f.name, phone: f.phone || null, email: f.email || null, company: f.company || null,
          people: f.people || null, date: f.date, start_hour: f.start, hours, status: f.status,
          quoted_price: f.price.trim() === "" ? null : f.price.trim(), owner_notes: f.notes || null,
        }),
      });
      onAdded(b);
    } catch (err) {
      if (err instanceof AuthError) onError(err);
      else setMsg((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="cal-panel cal-add" onSubmit={submit}>
      <div className="cal-panel__head">
        <h2>Add a room booking</h2>
        <button type="button" className="admin-btn admin-btn--ghost" onClick={onCancel}>Cancel</button>
      </div>
      <div className="cal-add__grid">
        <label>Name *<input required minLength={2} value={f.name} onChange={(e) => set("name", e.target.value)} autoFocus /></label>
        <label>Phone<input type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></label>
        <label>Email<input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></label>
        <label>Company<input value={f.company} onChange={(e) => set("company", e.target.value)} /></label>
        <label>Date *<input type="date" required value={f.date} onChange={(e) => set("date", e.target.value)} /></label>
        <label>Start *
          <select value={f.start} onChange={(e) => set("start", Number(e.target.value))}>
            {HOURS.map((h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
          </select>
        </label>
        <label>Hours *
          <select value={hours} onChange={(e) => set("hours", Number(e.target.value))}>
            {Array.from({ length: maxHours }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n} ({hourLabel(f.start)} – {hourLabel(f.start + n)})</option>
            ))}
          </select>
        </label>
        <label>People<input placeholder="e.g. 6 attendees" value={f.people} onChange={(e) => set("people", e.target.value)} /></label>
        <label>Status
          <select value={f.status} onChange={(e) => set("status", e.target.value as Status)}>
            {STATUSES.filter((s) => !["lost", "spam"].includes(s.id)).map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        <label>Price (₹)
          <input type="number" min="0" step="1" placeholder={String(PRICE_PER_HOUR * hours)} value={f.price}
            onChange={(e) => set("price", e.target.value)} />
        </label>
        <label className="cal-add__notes">Notes<textarea rows={2} value={f.notes} onChange={(e) => set("notes", e.target.value)} /></label>
      </div>
      {sunday && <p className="admin-error">The room is closed on Sundays.</p>}
      {msg && <p className="admin-error" role="alert">{msg}</p>}
      <div className="admin-detail__save">
        <button className="admin-btn admin-btn--primary" disabled={busy || sunday || f.name.trim().length < 2}>
          {busy ? "Saving…" : `Add booking · ₹${(f.price.trim() ? Number(f.price) : PRICE_PER_HOUR * hours).toLocaleString("en-IN")}`}
        </button>
      </div>
    </form>
  );
}
