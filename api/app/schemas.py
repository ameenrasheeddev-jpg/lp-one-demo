import re
import datetime as dt
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from .models import LEAD_TYPES, STATUSES

Status = Literal["new", "contacted", "tour_booked", "confirmed", "won", "lost", "spam"]
assert set(Status.__args__) == set(STATUSES)  # type: ignore[attr-defined]

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")


def _clean(v: object, max_len: int) -> str | None:
    if v is None:
        return None
    s = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", str(v)).strip()
    return s[:max_len] or None


class LeadIn(BaseModel):
    """What the website sends (enquiry form, booking request, tour request)."""

    model_config = ConfigDict(extra="ignore")

    type: str = "Enquiry"
    ref: str | None = None
    name: str
    phone: str
    email: str | None = None
    company: str | None = None
    space: str | None = None
    date: str | None = None
    time: str | None = None
    people: str | None = None
    message: str | None = None
    page: str | None = None
    website: str | None = None  # spam trap: hidden field, real visitors leave it empty

    @field_validator("type", mode="before")
    @classmethod
    def _type(cls, v: object) -> str:
        s = _clean(v, 40) or "Enquiry"
        return s if s in LEAD_TYPES else "Enquiry"

    @field_validator("name", mode="before")
    @classmethod
    def _name(cls, v: object) -> str:
        s = _clean(v, 120)
        if not s or len(s) < 2:
            raise ValueError("Please enter your name.")
        return s

    @field_validator("phone", mode="before")
    @classmethod
    def _phone(cls, v: object) -> str:
        s = _clean(v, 30) or ""
        digits = re.sub(r"\D", "", s)
        if not 10 <= len(digits) <= 15:
            raise ValueError("Please enter a valid phone number.")
        return s

    @field_validator("email", mode="before")
    @classmethod
    def _email(cls, v: object) -> str | None:
        s = _clean(v, 200)
        if s and not EMAIL_RE.match(s):
            raise ValueError("Please enter a valid email address.")
        return s

    @field_validator("ref", "time", "people", mode="before")
    @classmethod
    def _short(cls, v: object) -> str | None:
        return _clean(v, 60)

    @field_validator("company", "space", mode="before")
    @classmethod
    def _medium(cls, v: object) -> str | None:
        return _clean(v, 160)

    @field_validator("page", "website", mode="before")
    @classmethod
    def _page(cls, v: object) -> str | None:
        return _clean(v, 300)

    @field_validator("message", mode="before")
    @classmethod
    def _message(cls, v: object) -> str | None:
        return _clean(v, 2000)

    def visit_date(self) -> dt.date | None:
        try:
            return dt.date.fromisoformat(self.date) if self.date else None
        except ValueError:
            return None


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: dt.datetime
    updated_at: dt.datetime
    type: str
    ref: str | None
    name: str
    phone: str
    email: str | None
    company: str | None
    space: str | None
    visit_date: dt.date | None
    visit_time: str | None
    people: str | None
    message: str | None
    page: str | None
    status: Status
    follow_up: dt.date | None
    quoted_price: Decimal | None
    owner_notes: str | None


class LeadUpdate(BaseModel):
    """Owner edits from the dashboard. Send only the fields that change; null clears a field."""

    model_config = ConfigDict(extra="forbid")

    status: Status | None = None
    follow_up: dt.date | None = None
    quoted_price: Decimal | None = Field(default=None, ge=0, le=Decimal("9999999999"))
    owner_notes: str | None = Field(default=None, max_length=4000)


class LeadPage(BaseModel):
    items: list[LeadOut]
    total: int


class Stats(BaseModel):
    total: int
    by_status: dict[str, int]
    new_this_week: int
    follow_ups_due: int


class LoginIn(BaseModel):
    password: str


class LoginOut(BaseModel):
    token: str
    expires_at: dt.datetime
