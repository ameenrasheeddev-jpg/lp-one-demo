import os
import tempfile

_db = os.path.join(tempfile.mkdtemp(), "test.db")
os.environ.update(
    DATABASE_URL=f"sqlite:///{_db}",
    ADMIN_PASSWORD="owner-pass-123",
    SECRET_KEY="x" * 40,
    LEADS_PER_IP="3",
    SMTP_HOST="",
)

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app, lead_limiter, login_limiter  # noqa: E402

LEAD = {"type": "Enquiry", "name": "Asha Nair", "phone": "+91 98765 43210", "email": "asha@example.com",
        "space": "Dedicated Desk", "people": "2-5", "message": "Need desks from next month", "website": ""}


@pytest.fixture()
def client():
    lead_limiter.reset()
    login_limiter.reset()
    with TestClient(app) as c:
        yield c


def auth(client) -> dict:
    r = client.post("/api/admin/login", json={"password": "owner-pass-123"})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_health(client):
    assert client.get("/api/health").json() == {"ok": True}


def test_create_and_list(client):
    r = client.post("/api/leads", json=LEAD)
    assert r.status_code == 201 and r.json()["id"]
    page = client.get("/api/admin/leads", headers=auth(client)).json()
    assert page["total"] >= 1
    assert page["items"][0]["name"] == "Asha Nair" and page["items"][0]["status"] == "new"


def test_booking_lead_fields(client):
    r = client.post("/api/leads", json={**LEAD, "type": "Conference Room", "ref": "LP-ABC123",
                                        "date": "2026-12-20", "time": "Full day 9:00 AM – 7:00 PM", "people": "6 attendees"})
    lead = client.get(f"/api/admin/leads/{r.json()['id']}", headers=auth(client)).json()
    assert lead["type"] == "Conference Room" and lead["visit_date"] == "2026-12-20" and lead["ref"] == "LP-ABC123"


def test_validation(client):
    assert client.post("/api/leads", json={**LEAD, "phone": "123"}).status_code == 422
    assert client.post("/api/leads", json={**LEAD, "email": "nope"}).status_code == 422
    assert client.post("/api/leads", json={**LEAD, "name": ""}).status_code == 422
    # unknown type falls back to Enquiry
    r = client.post("/api/leads", json={**LEAD, "type": "<script>"})
    assert client.get(f"/api/admin/leads/{r.json()['id']}", headers=auth(client)).json()["type"] == "Enquiry"


def test_honeypot_stores_nothing(client):
    h = auth(client)
    before = client.get("/api/admin/leads", headers=h).json()["total"]
    r = client.post("/api/leads", json={**LEAD, "website": "http://spam.example"})
    assert r.status_code == 201 and "id" not in r.json()
    assert client.get("/api/admin/leads", headers=h).json()["total"] == before


def test_rate_limit(client):
    codes = [client.post("/api/leads", json=LEAD).status_code for _ in range(4)]
    assert codes == [201, 201, 201, 429]


def test_admin_needs_login(client):
    assert client.get("/api/admin/leads").status_code == 401
    assert client.get("/api/admin/leads", headers={"Authorization": "Bearer bad.token"}).status_code == 401
    assert client.post("/api/admin/login", json={"password": "wrong"}).status_code == 401


def test_owner_updates(client):
    h = auth(client)
    lead_id = client.post("/api/leads", json=LEAD).json()["id"]
    r = client.patch(f"/api/admin/leads/{lead_id}", headers=h, json={
        "status": "contacted", "follow_up": "2020-01-01", "quoted_price": "4500", "owner_notes": "  Sent quote  "})
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "contacted" and float(body["quoted_price"]) == 4500 and body["owner_notes"] == "Sent quote"
    assert client.patch(f"/api/admin/leads/{lead_id}", headers=h, json={"status": "bogus"}).status_code == 422
    assert client.patch(f"/api/admin/leads/{lead_id}", headers=h, json={"name": "x"}).status_code == 422
    due = client.get("/api/admin/leads?due=true", headers=h).json()
    assert any(i["id"] == lead_id for i in due["items"])
    stats = client.get("/api/admin/stats", headers=h).json()
    assert stats["follow_ups_due"] >= 1 and stats["by_status"]["contacted"] >= 1
    # clearing a field
    r = client.patch(f"/api/admin/leads/{lead_id}", headers=h, json={"follow_up": None})
    assert r.json()["follow_up"] is None


def test_search_and_spam_hidden(client):
    h = auth(client)
    lead_id = client.post("/api/leads", json={**LEAD, "name": "Spammy Person"}).json()["id"]
    client.patch(f"/api/admin/leads/{lead_id}", headers=h, json={"status": "spam"})
    assert all(i["id"] != lead_id for i in client.get("/api/admin/leads", headers=h).json()["items"])
    assert client.get("/api/admin/leads?status=spam&q=spammy", headers=h).json()["total"] == 1


def test_csv_export_escapes_formulas(client):
    h = auth(client)
    client.post("/api/leads", json={**LEAD, "name": "=HYPERLINK(1)"})
    r = client.get("/api/admin/leads/export.csv", headers=h)
    assert r.status_code == 200 and r.headers["content-type"].startswith("text/csv")
    assert "'=HYPERLINK(1)" in r.text


# ---------- conference room availability ----------

def _monday(weeks_ahead: int = 1) -> str:
    import datetime as dt
    d = dt.date.today() + dt.timedelta(days=7 * weeks_ahead)
    return (d - dt.timedelta(days=d.weekday())).isoformat()


ROOM = {**LEAD, "type": "Conference Room", "space": "Conference Room", "people": "4 attendees"}


def test_room_booking_blocks_the_hours(client):
    day = _monday(2)
    r = client.post("/api/leads", json={**ROOM, "date": day, "start_hour": 10, "hours": 2})
    assert r.status_code == 201
    lead = client.get(f"/api/admin/leads/{r.json()['id']}", headers=auth(client)).json()
    assert (lead["start_hour"], lead["hours"]) == (10, 2)
    assert lead["visit_time"] == "10:00 am – 12:00 pm (2 hours)" and float(lead["quoted_price"]) == 600

    busy = client.get(f"/api/availability?start={day}&days=1").json()
    assert busy["busy"] == [{"date": day, "start": 10, "end": 12}] and busy["price_per_hour"] == 300
    assert "name" not in str(busy) and "Asha" not in str(busy)

    # overlapping request is refused, the hour after is fine
    assert client.post("/api/leads", json={**ROOM, "date": day, "start_hour": 11, "hours": 1}).status_code == 409
    assert client.post("/api/leads", json={**ROOM, "date": day, "start_hour": 12, "hours": 1}).status_code == 201


def test_room_rejects_bad_times(client):
    day = _monday(3)
    assert client.post("/api/leads", json={**ROOM, "date": day, "start_hour": 17, "hours": 2}).status_code == 422
    assert client.post("/api/leads", json={**ROOM, "date": day, "start_hour": 8, "hours": 1}).status_code == 422
    import datetime as dt
    sunday = (dt.date.fromisoformat(day) + dt.timedelta(days=6)).isoformat()
    lead_limiter.reset()  # tests allow 3 requests per IP
    assert client.post("/api/leads", json={**ROOM, "date": sunday, "start_hour": 10, "hours": 1}).status_code == 422
    assert client.post("/api/leads", json={**ROOM, "date": "2020-01-06", "start_hour": 10, "hours": 1}).status_code == 422


def test_lost_or_spam_frees_the_room(client):
    day = _monday(4)
    h = auth(client)
    lid = client.post("/api/leads", json={**ROOM, "date": day, "start_hour": 14, "hours": 3}).json()["id"]
    assert client.patch(f"/api/admin/leads/{lid}", json={"status": "spam"}, headers=h).status_code == 200
    assert client.get(f"/api/availability?start={day}&days=1").json()["busy"] == []
    other = client.post("/api/leads", json={**ROOM, "date": day, "start_hour": 15, "hours": 1})
    assert other.status_code == 201
    # bringing the spam one back would double-book
    assert client.patch(f"/api/admin/leads/{lid}", json={"status": "new"}, headers=h).status_code == 409


def test_owner_adds_and_moves_bookings(client):
    day = _monday(5)
    h = auth(client)
    assert client.post("/api/admin/bookings", json={"name": "Walk-in", "date": day, "start_hour": 9, "hours": 1}).status_code == 401
    r = client.post("/api/admin/bookings", headers=h,
                    json={"name": "Phone booking", "phone": "", "date": day, "start_hour": 9, "hours": 3})
    assert r.status_code == 201
    b = r.json()
    assert b["status"] == "confirmed" and float(b["quoted_price"]) == 900 and b["type"] == "Conference Room"
    assert client.post("/api/admin/bookings", headers=h,
                       json={"name": "Clash", "date": day, "start_hour": 11, "hours": 1}).status_code == 409

    second = client.post("/api/admin/bookings", headers=h,
                         json={"name": "Second", "date": day, "start_hour": 13, "hours": 1}).json()
    # moving onto the first booking is refused, moving to a free hour works
    assert client.patch(f"/api/admin/leads/{second['id']}", json={"start_hour": 10}, headers=h).status_code == 409
    moved = client.patch(f"/api/admin/leads/{second['id']}", json={"start_hour": 15, "hours": 2}, headers=h).json()
    assert moved["visit_time"] == "3:00 pm – 5:00 pm (2 hours)"
    # resizing a booking over itself is fine
    assert client.patch(f"/api/admin/leads/{b['id']}", json={"hours": 2}, headers=h).status_code == 200

    week = client.get(f"/api/admin/calendar?start={day}&days=7", headers=h).json()
    assert [x["name"] for x in week] == ["Phone booking", "Second"]


def test_hours_only_for_room(client):
    lid = client.post("/api/leads", json=LEAD).json()["id"]
    assert client.patch(f"/api/admin/leads/{lid}", json={"hours": 2}, headers=auth(client)).status_code == 422
