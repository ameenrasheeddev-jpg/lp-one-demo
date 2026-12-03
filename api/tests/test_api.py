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
