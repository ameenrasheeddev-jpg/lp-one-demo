"""Demo mode for the website chat: used when no Anthropic API key is set.
Answers common questions with fixed replies and checks real conference room availability. No AI, no cost."""

import re
from datetime import date, timedelta

from sqlalchemy.orm import Session

from . import room

PHONE = "+91 9567 0444 01"
BOOKING = "https://lpone.in/booking/"
WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

SPACES = {
    "virtual": ("A Virtual Office gives you a professional business address in Calicut without a desk. It includes:\n"
                "- Business address you can use for company registration\n"
                "- Mail and courier handling\n"
                "- Dedicated phone number with call forwarding\n"
                "- Meeting rooms when you need them\n"
                "- Admin help on demand\n"
                "Plans are flexible and priced on request."),
    "private": ("A Private Office is a fully furnished, lockable office for you or your team, with 24/7 keycard access, "
                "storage, meeting room access and a business address. Priced on request."),
    "dedicated": ("A Dedicated Desk is your own reserved desk every day, with a locker and 24/7 access. Priced on request."),
    "flexi": ("A Flexi Desk lets you use any open desk in the shared space, for a few hours or several days a month. "
              "Priced on request."),
    "remote": ("A Remote Desk is for remote and hybrid workers: a desk when you need one, plus a business address, "
               "mail handling and call forwarding. Priced on request."),
    "day pass": ("A Day Pass gives you any open desk for a day, 9 am - 6 pm, with Wi-Fi, coffee and printing. "
                 f"No membership needed. Priced on request; book at {BOOKING}"),
}


def _hour(h: int) -> str:
    return f"{(h % 12) or 12} {'am' if h < 12 else 'pm'}"


def _find_date(text: str, today: date) -> date | None:
    t = text.lower()
    if "day after tomorrow" in t:
        return today + timedelta(days=2)
    if "tomorrow" in t or "tmrw" in t or "nale" in t:
        return today + timedelta(days=1)
    if "today" in t or "innu" in t:
        return today
    m = re.search(r"\b(\d{4})-(\d{2})-(\d{2})\b", t)
    if m:
        try:
            return date(int(m[1]), int(m[2]), int(m[3]))
        except ValueError:
            return None
    m = re.search(r"\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:of\s+)?(" + "|".join(MONTHS) + r")[a-z]*", t) or \
        re.search(r"\b(" + "|".join(MONTHS) + r")[a-z]*\s+(\d{1,2})", t)
    if m:
        day_s, mon_s = (m[1], m[2]) if m[1].isdigit() else (m[2], m[1])
        try:
            d = date(today.year, MONTHS.index(mon_s[:3]) + 1, int(day_s))
            return d if d >= today else d.replace(year=today.year + 1)
        except ValueError:
            return None
    for i, name in enumerate(WEEKDAYS):
        if re.search(r"\b" + name[:3] + r"(?:" + name[3:] + r")?\b", t):
            ahead = (i - today.weekday()) % 7
            return today + timedelta(days=ahead or 7) if "next" in t else today + timedelta(days=ahead)
    return None


def _room_answer(db: Session, day: date) -> str:
    label = f"{day:%A, %d %B}"
    now = room.now_ist()
    if day < now.date():
        return f"{label} has already passed. Which date would you like?"
    if day.weekday() in room.CLOSED_WEEKDAYS:
        return f"We're closed on Sundays, so the room isn't available on {label}. Monday to Saturday, 9 am - 6 pm works."
    busy = room.busy(db, day, day)
    taken = {h for b in busy for h in range(b["start"], b["end"])}
    free = [h for h in range(room.OPEN, room.CLOSE) if h not in taken and not (day == now.date() and h <= now.hour)]
    if not free:
        return f"Sorry, the conference room is fully booked on {label}. Want to try another day?"
    if len(free) == room.CLOSE - room.OPEN:
        times = "the whole day is free, 9 am to 6 pm"
    else:
        times = "it's free at " + ", ".join(_hour(h) for h in free)
    return (f"On {label} {times}. It's ₹300 per hour.\n"
            f"You can book it here: {BOOKING}?type=conference-rooms or call {PHONE}.")


def reply(text: str, db: Session) -> str:
    t = text.lower()
    today = room.now_ist().date()

    is_room = any(w in t for w in ("conference", "meeting room", "room", "boardroom", "hall"))
    asks_free = any(w in t for w in ("free", "available", "availability", "book", "slot", "vacant"))
    day = _find_date(t, today)

    if is_room and (asks_free or day):
        if day:
            return _room_answer(db, day)
        return "Sure, which date should I check the conference room for? For example \"tomorrow\" or \"12 December\"."
    if day and asks_free:
        return _room_answer(db, day)

    if re.search(r"\b(hi|hello|hey|hai|good (morning|afternoon|evening))\b", t) and len(t) < 30:
        return "Hi! How can I help? You can ask about prices, timings, parking, workspaces, or check the conference room."
    if any(w in t for w in ("price", "cost", "rate", "charge", "fee", "how much", "rent", "tariff", "₹")) or re.search(r"\brs\b", t):
        if is_room:
            return f"The conference room is ₹300 per hour, any time from 9 am to 6 pm, Monday to Saturday. Book at {BOOKING}?type=conference-rooms"
        return ("The conference room is ₹300 per hour. Other workspaces (day pass, desks, private offices, virtual office) "
                f"are priced on request, depending on team size and plan length. Call or WhatsApp {PHONE} for a quote.")
    if any(w in t for w in ("time", "timing", "hour", "open", "close", "sunday", "when")):
        return ("The front desk is open Monday to Saturday, 9 am - 6 pm, and closed on Sundays. "
                "Dedicated desk and private office members get 24/7 access."
                + (" There's on-site parking too." if "park" in t else ""))
    if "park" in t:
        return "Yes, there's on-site parking at Venture Arcade, Mavoor Road."
    if any(w in t for w in ("where", "address", "location", "map", "direction", "reach")):
        return ("LP One, Level 2, Venture Arcade, Mavoor Road, Thondayad, Kozhikode 673016.\n"
                "Map: https://maps.app.goo.gl/kbLtNhrsedBianxx5")
    if any(w in t for w in ("wifi", "wi-fi", "internet", "amenit", "coffee", "facilit", "print", "ac ")):
        return ("Every workspace includes free high-speed Wi-Fi, free coffee, air conditioning, power backup, "
                "printing and scanning, front-desk support and meeting rooms when you need them.")
    for key, answer in SPACES.items():
        if key in t:
            return answer
    if "desk" in t or "office" in t or "workspace" in t or "space" in t:
        return ("We have day passes, flexi desks, dedicated desks, private offices, remote desks, virtual offices "
                "and a conference room. Which one would you like to know about?")
    if any(w in t for w in ("tour", "visit", "see the")):
        return f"You're welcome to a free 20-minute tour. Pick a time at {BOOKING}?type=tour or call {PHONE}."
    if any(w in t for w in ("call", "contact", "phone", "whatsapp", "email", "talk")):
        return f"Call or WhatsApp {PHONE}, or email lpone@legacypartners.in. The team is in Monday to Saturday, 9 am - 6 pm."
    if any(w in t for w in ("thank", "thanks", "ok", "great")) and len(t) < 30:
        return "You're welcome! Anything else I can help with?"
    return (f"I can help with prices, timings, parking, workspaces and conference room availability. "
            f"For anything else, call or WhatsApp {PHONE} and the team will help.")
