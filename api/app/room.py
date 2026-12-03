"""Conference room availability: opening hours, price and double-booking checks."""

from datetime import date, datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import inspect, select, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from .models import Lead

ROOM = "Conference Room"
OPEN, CLOSE = 9, 18          # bookable hours: 9 am – 6 pm
CLOSED_WEEKDAYS = (6,)       # Sunday (Monday = 0)
PRICE_PER_HOUR = 300         # ₹
IST = timezone(timedelta(hours=5, minutes=30))
# a booking holds the room unless the owner marked it lost or spam
FREE_STATUSES = ("lost", "spam")

TAKEN_MSG = "Sorry, that time was just booked. Please pick another time."


def now_ist() -> datetime:
    return datetime.now(IST)


def slot_problem(day: date, start: int, hours: int, *, allow_past: bool = False) -> str | None:
    """Why this slot can't be booked, or None if the time itself is fine."""
    if day.weekday() in CLOSED_WEEKDAYS:
        return "The conference room is closed on Sundays."
    if not (OPEN <= start < CLOSE) or hours < 1 or start + hours > CLOSE:
        return "Bookings must be between 9 am and 6 pm."
    if not allow_past:
        now = now_ist()
        if day < now.date() or (day == now.date() and start <= now.hour):
            return "That time has already passed."
    return None


def clash(db: Session, day: date, start: int, hours: int, exclude_id: int | None = None) -> Lead | None:
    """First active room booking that overlaps the given slot."""
    stmt = select(Lead).where(
        Lead.type == ROOM,
        Lead.visit_date == day,
        Lead.start_hour.is_not(None),
        Lead.status.not_in(FREE_STATUSES),
        Lead.start_hour < start + hours,
        Lead.start_hour + Lead.hours > start,
    )
    if exclude_id is not None:
        stmt = stmt.where(Lead.id != exclude_id)
    return db.scalars(stmt.limit(1)).first()


def lock(db: Session) -> None:
    """Serialise room bookings so two visitors can't grab the same hour at once (Postgres only)."""
    if db.get_bind().dialect.name == "postgresql":
        db.execute(text("select pg_advisory_xact_lock(4201)"))


def ensure_free(db: Session, day: date, start: int, hours: int, exclude_id: int | None = None,
                *, owner: bool = False) -> None:
    lock(db)
    other = clash(db, day, start, hours, exclude_id)
    if other:
        msg = TAKEN_MSG
        if owner and other.start_hour is not None and other.hours:
            msg = (f"The room is already booked {time_label(other.start_hour, other.hours).split(' (')[0]} "
                   f"by {other.name}. Choose another time, or mark that booking lost first.")
        raise HTTPException(status.HTTP_409_CONFLICT, msg)


def busy(db: Session, first: date, last: date) -> list[dict]:
    rows = db.execute(
        select(Lead.visit_date, Lead.start_hour, Lead.hours).where(
            Lead.type == ROOM,
            Lead.visit_date >= first,
            Lead.visit_date <= last,
            Lead.start_hour.is_not(None),
            Lead.status.not_in(FREE_STATUSES),
        ).order_by(Lead.visit_date, Lead.start_hour)
    ).all()
    return [{"date": d.isoformat(), "start": s, "end": s + h} for d, s, h in rows]


def time_label(start: int, hours: int) -> str:
    def h(x: int) -> str:
        return f"{(x % 12) or 12}:00 {'am' if x < 12 else 'pm'}"
    return f"{h(start)} – {h(start + hours)} ({hours} hour{'s' if hours != 1 else ''})"


def migrate(engine: Engine) -> None:
    """Add columns introduced after the first deploy (create_all doesn't alter existing tables)."""
    cols = {c["name"] for c in inspect(engine).get_columns("leads")}
    with engine.begin() as conn:
        for name in ("start_hour", "hours"):
            if name not in cols:
                conn.execute(text(f"ALTER TABLE leads ADD COLUMN {name} SMALLINT"))
        conn.execute(text("CREATE INDEX IF NOT EXISTS ix_leads_type_visit_date ON leads (type, visit_date)"))
