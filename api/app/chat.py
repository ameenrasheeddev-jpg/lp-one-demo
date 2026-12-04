"""Website chat assistant: Claude answers visitor questions, checks the conference room,
and saves enquiries / booking requests as leads (same rules as the website forms)."""

import json
import logging
import secrets
from collections.abc import Callable
from datetime import date, timedelta

import anthropic
from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy.orm import Session

from . import room, schemas
from .chat_prompt import SYSTEM_PROMPT
from .config import Settings
from .leads import store_lead
from .models import Lead

log = logging.getLogger("lpone.chat")

MAX_TOOL_ROUNDS = 6
CALL_US = "Please call or WhatsApp us on +91 9567 0444 01 and the team will help you."

# what the visitor is interested in -> (lead type, workspace label)
INTERESTS = {
    "conference_room": ("Conference Room", "Conference Room"),
    "day_pass": ("Day Pass", "Day Pass"),
    "free_tour": ("Free tour", None),
    "flexi_desk": ("Enquiry", "Flexi Desk"),
    "dedicated_desk": ("Enquiry", "Dedicated Desk"),
    "private_office": ("Enquiry", "Private Office"),
    "remote_desk": ("Enquiry", "Remote Desk"),
    "virtual_office": ("Enquiry", "Virtual Office"),
    "not_sure": ("Enquiry", "Not sure yet"),
}

TOOLS = [
    {
        "name": "check_room_availability",
        "description": (
            "Check which hours the LP One conference room is free on one date. Bookable 9 am - 6 pm, "
            "Monday to Saturday. Returns the free start hours (24-hour clock) and the booked ranges. "
            "Call it before offering or saving a conference room booking."
        ),
        "strict": True,
        "input_schema": {
            "type": "object",
            "properties": {"date": {"type": "string", "description": "Date to check, YYYY-MM-DD."}},
            "required": ["date"],
            "additionalProperties": False,
        },
    },
    {
        "name": "save_enquiry",
        "description": (
            "Save the visitor's enquiry, tour request or conference room booking request for the LP One team "
            "to follow up. Only call this after the visitor has confirmed their details. For a conference room "
            "booking set interest to conference_room and give date, start_hour and hours; it fails if that time "
            "is taken. Use null for anything the visitor did not give."
        ),
        "strict": True,
        "input_schema": {
            "type": "object",
            "properties": {
                "name": {"type": "string", "description": "Visitor's full name."},
                "phone": {"type": "string", "description": "Visitor's phone number, digits with optional +country code."},
                "email": {"type": ["string", "null"]},
                "company": {"type": ["string", "null"]},
                "interest": {"type": "string", "enum": list(INTERESTS)},
                "people": {"type": ["string", "null"], "description": "Team size or number of attendees, e.g. '4 people'."},
                "date": {"type": ["string", "null"], "description": "Preferred date (YYYY-MM-DD): booking, tour or start date."},
                "start_hour": {"type": ["integer", "null"], "description": "Conference room start hour, 9-17."},
                "hours": {"type": ["integer", "null"], "description": "Conference room hours, 1-9."},
                "summary": {"type": "string", "description": "One or two sentences for the team: what the visitor needs."},
            },
            "required": ["name", "phone", "email", "company", "interest", "people", "date", "start_hour", "hours", "summary"],
            "additionalProperties": False,
        },
    },
]


def _client(cfg: Settings) -> anthropic.Anthropic:
    return anthropic.Anthropic(api_key=cfg.anthropic_api_key, timeout=60.0, max_retries=2)


def _hour(h: int) -> str:
    return f"{(h % 12) or 12} {'am' if h < 12 else 'pm'}"


def check_room(db: Session, day_text: str) -> dict:
    try:
        day = date.fromisoformat(day_text)
    except ValueError:
        return {"error": "Use the date format YYYY-MM-DD."}
    now = room.now_ist()
    if day < now.date():
        return {"date": day_text, "error": "That date has passed."}
    if day > now.date() + timedelta(days=92):
        return {"date": day_text, "error": "Bookings open up to 3 months ahead. Ask the team for later dates."}
    if day.weekday() in room.CLOSED_WEEKDAYS:
        return {"date": day_text, "weekday": day.strftime("%A"), "closed": True, "note": "Closed on Sundays."}
    busy = room.busy(db, day, day)
    taken = {h for b in busy for h in range(b["start"], b["end"])}
    free = [h for h in range(room.OPEN, room.CLOSE)
            if h not in taken and not (day == now.date() and h <= now.hour)]
    return {
        "date": day_text,
        "weekday": day.strftime("%A"),
        "free_start_hours": free,
        "free_start_times": [_hour(h) for h in free],
        "booked": [f"{_hour(b['start'])} - {_hour(b['end'])}" for b in busy],
        "price_per_hour_inr": room.PRICE_PER_HOUR,
        "opening_hours": "9 am - 6 pm",
    }


def save_enquiry(db: Session, args: dict, page: str | None) -> tuple[dict, Lead | None]:
    lead_type, space = INTERESTS.get(args.get("interest") or "", ("Enquiry", None))
    is_room = lead_type == room.ROOM and args.get("start_hour") is not None and args.get("hours")
    ref = None
    if lead_type in (room.ROOM, "Free tour", "Day Pass"):
        ref = "LP-C" + secrets.token_hex(3).upper()
    try:
        data = schemas.LeadIn(
            type=lead_type, ref=ref, name=args.get("name"), phone=args.get("phone"), email=args.get("email"),
            company=args.get("company"), space=space or ("Free tour" if lead_type == "Free tour" else None),
            date=args.get("date"), people=args.get("people"),
            start_hour=args.get("start_hour") if is_room else None, hours=args.get("hours") if is_room else None,
            message="Via website chat: " + (args.get("summary") or ""),
            page=(page or "chat")[:300],
        )
    except ValidationError as e:
        return {"saved": False, "error": "; ".join(err["msg"].removeprefix("Value error, ") for err in e.errors())}, None
    try:
        lead = store_lead(db, data)
    except HTTPException as e:
        db.rollback()
        return {"saved": False, "error": e.detail}, None
    out = {"saved": True, "reference": lead.ref}
    if lead.start_hour is not None and lead.hours:
        out["booking"] = f"{lead.visit_date:%a %d %b %Y}, {room.time_label(lead.start_hour, lead.hours)}"
        out["total_inr"] = room.PRICE_PER_HOUR * lead.hours
        out["status"] = "Request received. The team confirms it by phone or WhatsApp."
    return out, lead


def respond(data: schemas.ChatIn, db: Session, cfg: Settings, can_save: Callable[[], bool]) -> tuple[str, list[Lead]]:
    if not cfg.anthropic_api_key:
        raise HTTPException(503, "The chat assistant is not switched on yet. " + CALL_US)

    now = room.now_ist()
    messages: list = [{"role": t.role, "content": t.content} for t in data.messages]
    # changes every request, so it goes after the conversation (keeps the system prompt cacheable)
    messages.append({"role": "system", "content":
                     f"Current date and time in Calicut: {now:%A %d %B %Y, %I:%M %p} (IST). "
                     f"The visitor is on page: {data.page or 'unknown'}."})

    client = _client(cfg)
    saved: list[Lead] = []
    response = None
    for _ in range(MAX_TOOL_ROUNDS):
        try:
            response = client.beta.messages.create(
                model=cfg.chat_model,
                max_tokens=4000,
                system=[{"type": "text", "text": SYSTEM_PROMPT, "cache_control": {"type": "ephemeral"}}],
                tools=TOOLS,
                messages=messages,
                output_config={"effort": "low"},
                # if the model declines on a safety false positive, the API retries on a suitable model
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",
            )
        except anthropic.RateLimitError:
            raise HTTPException(503, "The assistant is busy right now. " + CALL_US)
        except anthropic.APIStatusError as e:
            log.error("Claude API error %s: %s", e.status_code, e.message)
            raise HTTPException(502, "The assistant is unavailable right now. " + CALL_US)
        except anthropic.APIConnectionError:
            log.error("Claude API connection error")
            raise HTTPException(502, "The assistant is unavailable right now. " + CALL_US)

        if response.stop_reason == "refusal":
            return "Sorry, I can't help with that here. " + CALL_US, saved
        if response.stop_reason == "pause_turn":
            messages.append({"role": "assistant", "content": response.content})
            continue
        tool_calls = [b for b in response.content if b.type == "tool_use"]
        if response.stop_reason != "tool_use" or not tool_calls:
            break

        messages.append({"role": "assistant", "content": response.content})
        results = []
        for call in tool_calls:
            args = call.input if isinstance(call.input, dict) else {}
            if call.name == "check_room_availability":
                out = check_room(db, str(args.get("date", "")))
            elif call.name == "save_enquiry":
                if not can_save():
                    out = {"saved": False, "error": "Too many requests from this visitor. Ask them to call +91 9567 0444 01."}
                else:
                    out, lead = save_enquiry(db, args, data.page)
                    if lead:
                        saved.append(lead)
            else:
                out = {"error": f"Unknown tool {call.name}"}
            results.append({"type": "tool_result", "tool_use_id": call.id, "content": json.dumps(out),
                            **({"is_error": True} if "error" in out else {})})
        messages.append({"role": "user", "content": results})

    text = "\n\n".join(b.text.strip() for b in (response.content if response else []) if b.type == "text" and b.text.strip())
    if not text:
        text = ("Thanks, I've passed your details to the LP One team. They'll contact you soon."
                if saved else "Sorry, I didn't catch that. Could you rephrase? " + CALL_US)
    return text, saved
