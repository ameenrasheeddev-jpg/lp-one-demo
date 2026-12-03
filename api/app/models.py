from datetime import date, datetime, timezone
from decimal import Decimal

from sqlalchemy import Date, DateTime, Index, Numeric, SmallInteger, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base

# pipeline the owner moves each lead through
STATUSES = ("new", "contacted", "tour_booked", "confirmed", "won", "lost", "spam")
# what the visitor sent
LEAD_TYPES = ("Enquiry", "Day Pass", "Conference Room", "Free tour")


def _now() -> datetime:
    return datetime.now(timezone.utc)


class Lead(Base):
    __tablename__ = "leads"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now, onupdate=_now)

    # from the website
    type: Mapped[str] = mapped_column(String(40), index=True)
    ref: Mapped[str | None] = mapped_column(String(40))
    name: Mapped[str] = mapped_column(String(120))
    phone: Mapped[str] = mapped_column(String(30))
    email: Mapped[str | None] = mapped_column(String(200))
    company: Mapped[str | None] = mapped_column(String(160))
    space: Mapped[str | None] = mapped_column(String(160))
    visit_date: Mapped[date | None] = mapped_column(Date)
    visit_time: Mapped[str | None] = mapped_column(String(60))
    # conference room bookings: hour the booking starts (9 = 9 am) and how many hours
    start_hour: Mapped[int | None] = mapped_column(SmallInteger)
    hours: Mapped[int | None] = mapped_column(SmallInteger)
    people: Mapped[str | None] = mapped_column(String(40))
    message: Mapped[str | None] = mapped_column(Text)
    page: Mapped[str | None] = mapped_column(String(300))

    # owner's tracking
    status: Mapped[str] = mapped_column(String(20), default="new", index=True)
    follow_up: Mapped[date | None] = mapped_column(Date)
    quoted_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))  # prices vary: what this lead was offered
    owner_notes: Mapped[str | None] = mapped_column(Text)

    __table_args__ = (
        Index("ix_leads_status_created", "status", "created_at"),
        Index("ix_leads_type_visit_date", "type", "visit_date"),
    )
