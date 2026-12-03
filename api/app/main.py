import csv
import io
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy import func, or_, select, text
from sqlalchemy.orm import Session

from . import schemas
from .config import Settings, get_settings
from .db import Base, engine, get_db
from .models import STATUSES, Lead
from .notify import send_new_lead_email
from .ratelimit import RateLimiter
from .security import check_configured, make_token, password_ok, require_owner


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)  # creates the leads table on first run
    yield


settings = get_settings()
app = FastAPI(title="LP One API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type", "Authorization"],
    max_age=600,
)

lead_limiter = RateLimiter(settings.leads_per_ip, 600)
login_limiter = RateLimiter(10, 900)


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


# ---------- public ----------

@app.get("/api/health")
def health(db: Session = Depends(get_db)) -> dict:
    db.execute(text("select 1"))
    return {"ok": True}


@app.post("/api/leads", status_code=status.HTTP_201_CREATED)
def create_lead(
    data: schemas.LeadIn,
    request: Request,
    background: BackgroundTasks,
    db: Session = Depends(get_db),
    cfg: Settings = Depends(get_settings),
) -> dict:
    if data.website:  # spam trap filled: pretend it worked, store nothing
        return {"ok": True}
    if not lead_limiter.allow(client_ip(request)):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many requests. Please call or WhatsApp us.")

    lead = Lead(
        type=data.type, ref=data.ref, name=data.name, phone=data.phone, email=data.email,
        company=data.company, space=data.space, visit_date=data.visit_date(), visit_time=data.time,
        people=data.people, message=data.message, page=data.page,
    )
    db.add(lead)
    db.commit()
    background.add_task(send_new_lead_email, lead, cfg)
    return {"ok": True, "id": lead.id}


# ---------- owner ----------

@app.post("/api/admin/login", response_model=schemas.LoginOut)
def login(data: schemas.LoginIn, request: Request, cfg: Settings = Depends(get_settings)):
    check_configured(cfg)
    if not login_limiter.allow(client_ip(request)):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many attempts. Try again in 15 minutes.")
    if not password_ok(data.password, cfg):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Wrong password.")
    token, expires = make_token(cfg)
    return {"token": token, "expires_at": expires}


def _filtered(status_: str | None, type_: str | None, q: str | None, due: bool):
    stmt = select(Lead)
    if status_:
        stmt = stmt.where(Lead.status == status_)
    elif not due:
        stmt = stmt.where(Lead.status != "spam")  # spam hidden unless asked for
    if type_:
        stmt = stmt.where(Lead.type == type_)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Lead.name.ilike(like), Lead.phone.ilike(like), Lead.email.ilike(like),
                              Lead.company.ilike(like), Lead.ref.ilike(like)))
    if due:
        stmt = stmt.where(Lead.follow_up.is_not(None), Lead.follow_up <= date.today(),
                          Lead.status.not_in(("won", "lost", "spam")))
    return stmt


@app.get("/api/admin/leads", response_model=schemas.LeadPage, dependencies=[Depends(require_owner)])
def list_leads(
    db: Session = Depends(get_db),
    status_: str | None = Query(None, alias="status"),
    type_: str | None = Query(None, alias="type"),
    q: str | None = Query(None, max_length=100),
    due: bool = False,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    if status_ and status_ not in STATUSES:
        raise HTTPException(422, "Unknown status.")
    stmt = _filtered(status_, type_, q, due)
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    order = (Lead.follow_up.asc(), Lead.created_at.desc()) if due else (Lead.created_at.desc(),)
    items = db.scalars(stmt.order_by(*order).limit(limit).offset(offset)).all()
    return {"items": items, "total": total}


@app.get("/api/admin/leads/export.csv", dependencies=[Depends(require_owner)])
def export_csv(
    db: Session = Depends(get_db),
    status_: str | None = Query(None, alias="status"),
    type_: str | None = Query(None, alias="type"),
    q: str | None = Query(None, max_length=100),
):
    cols = ["id", "created_at", "status", "type", "ref", "name", "phone", "email", "company", "space",
            "visit_date", "visit_time", "people", "message", "follow_up", "quoted_price", "owner_notes", "page"]

    def safe(v: object) -> str:
        s = "" if v is None else str(v)
        return "'" + s if s[:1] in ("=", "+", "-", "@", "\t", "\r") else s  # stop spreadsheet formulas

    buf = io.StringIO()
    buf.write("﻿")  # Excel opens UTF-8 correctly
    w = csv.writer(buf)
    w.writerow(cols)
    for lead in db.scalars(_filtered(status_, type_, q, False).order_by(Lead.created_at.desc())):
        w.writerow([safe(getattr(lead, c)) for c in cols])
    name = f"lpone-leads-{date.today().isoformat()}.csv"
    return StreamingResponse(iter([buf.getvalue()]), media_type="text/csv",
                             headers={"Content-Disposition": f'attachment; filename="{name}"'})


@app.get("/api/admin/leads/{lead_id}", response_model=schemas.LeadOut, dependencies=[Depends(require_owner)])
def get_lead(lead_id: int, db: Session = Depends(get_db)):
    lead = db.get(Lead, lead_id)
    if not lead:
        raise HTTPException(404, "Lead not found.")
    return lead


@app.patch("/api/admin/leads/{lead_id}", response_model=schemas.LeadOut, dependencies=[Depends(require_owner)])
def update_lead(lead_id: int, data: schemas.LeadUpdate, db: Session = Depends(get_db)):
    lead = db.get(Lead, lead_id)
    if not lead:
        raise HTTPException(404, "Lead not found.")
    changes = data.model_dump(exclude_unset=True)
    if "status" in changes and changes["status"] is None:
        raise HTTPException(422, "Status cannot be empty.")
    if "owner_notes" in changes and changes["owner_notes"] is not None:
        changes["owner_notes"] = changes["owner_notes"].strip() or None
    for key, value in changes.items():
        setattr(lead, key, value)
    db.commit()
    db.refresh(lead)
    return lead


@app.get("/api/admin/stats", response_model=schemas.Stats, dependencies=[Depends(require_owner)])
def stats(db: Session = Depends(get_db)):
    counts = dict(db.execute(select(Lead.status, func.count()).group_by(Lead.status)).all())
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    return {
        "total": sum(v for k, v in counts.items() if k != "spam"),
        "by_status": {s: counts.get(s, 0) for s in STATUSES},
        "new_this_week": db.scalar(select(func.count()).where(Lead.created_at >= week_ago, Lead.status != "spam")) or 0,
        "follow_ups_due": db.scalar(select(func.count()).select_from(_filtered(None, None, None, True).subquery())) or 0,
    }
