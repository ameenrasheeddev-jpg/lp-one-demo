"""Saving a lead from any source (website forms, booking page, chat assistant)."""

from fastapi import HTTPException
from sqlalchemy.orm import Session

from . import room, schemas
from .models import Lead


def store_lead(db: Session, data: schemas.LeadIn) -> Lead:
    """Validate a conference room slot (if any), then save the lead. Raises HTTPException 422/409."""
    lead = Lead(
        type=data.type, ref=data.ref, name=data.name, phone=data.phone, email=data.email,
        company=data.company, space=data.space, visit_date=data.visit_date(), visit_time=data.time,
        people=data.people, message=data.message, page=data.page,
    )
    if data.type == room.ROOM and data.start_hour is not None and data.hours and lead.visit_date:
        problem = room.slot_problem(lead.visit_date, data.start_hour, data.hours)
        if problem:
            raise HTTPException(422, problem)
        room.ensure_free(db, lead.visit_date, data.start_hour, data.hours)
        lead.start_hour, lead.hours = data.start_hour, data.hours
        lead.visit_time = room.time_label(data.start_hour, data.hours)
        lead.quoted_price = room.PRICE_PER_HOUR * data.hours
    db.add(lead)
    db.commit()
    return lead
