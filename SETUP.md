# LP One website: setup

Three parts:

| Folder | What | Runs on |
|---|---|---|
| `web/` | Next.js website plus the owner dashboard at `/admin/` | port 3000 |
| `api/` | FastAPI leads API | port 8000 |
| PostgreSQL | stores every enquiry, booking and tour request | port 5432 |

Every form on the site (the enquiry form, Day Pass, Conference Room and free tour bookings) sends a lead to `POST /api/leads`. The owner logs in at `/admin/` to see leads and to set the status, follow-up date, quoted price and notes. If the API is down, the website keeps the lead in the visitor's browser and sends it again on their next page view. WhatsApp still works as before.

`rebuild/` is the old static version, kept for reference. `rebuild/tools/lead-tracker` (the Google Sheet tracker) is no longer used.

---

## 1. Install (once)

- **Node.js 20+** (already installed)
- **Python 3.12+**: `winget install Python.Python.3.12`
- **PostgreSQL 16+**: `winget install PostgreSQL.PostgreSQL.16` (needs admin; remember the `postgres` password you set)

## 2. Database

Open *SQL Shell (psql)* and log in as `postgres`, then run:

```sql
CREATE USER lpone WITH PASSWORD 'pick-a-strong-password';
CREATE DATABASE lpone OWNER lpone;
```

The API creates the `leads` table on first start.

## 3. API

```powershell
cd api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env      # then edit .env
```

In `api/.env`, set:
- `DATABASE_URL`: use the password from step 2
- `ADMIN_PASSWORD`: the owner's dashboard password
- `SECRET_KEY`: generate one with `python -c "import secrets; print(secrets.token_urlsafe(48))"`
- `CORS_ORIGINS`: the website addresses
- optionally the `SMTP_*` and `NOTIFY_EMAILS` settings, to email the owner on each new lead

```powershell
uvicorn app.main:app --port 8000        # API docs: http://localhost:8000/docs
pytest                                   # tests use a temporary SQLite file, not your database
```

## 4. Website

```powershell
cd web
npm install
# web/.env.local  ->  NEXT_PUBLIC_API_URL=http://localhost:8000
npm run build
npm run start                            # http://localhost:3000   dashboard: http://localhost:3000/admin/
```

`NEXT_PUBLIC_API_URL` is baked in at build time, so rebuild the website after you change it.

---

## Going live

- **Website**: deploy `web/` to Vercel, or run `npm run start` behind Nginx. Set `NEXT_PUBLIC_API_URL=https://api.lpone.in`.
- **API**: run it on a small VPS (or Render/Railway) behind HTTPS at `api.lpone.in`:
  `uvicorn app.main:app --host 127.0.0.1 --port 8000 --proxy-headers --forwarded-allow-ips 127.0.0.1`
  (The proxy flags let the rate limit see real visitor IPs. Only allow the address of your own proxy.)
- **Database**: managed Postgres (Neon, Supabase, Render) or Postgres on the same VPS. Take daily backups (`pg_dump`).
- Set `CORS_ORIGINS=https://lpone.in,https://www.lpone.in` and `DASHBOARD_URL=https://lpone.in/admin/`.
- Use a long `ADMIN_PASSWORD`. Never commit `api/.env`.

## API reference

| Method | Path | Who |
|---|---|---|
| GET | `/api/health` | public |
| POST | `/api/leads` | public (website forms; spam trap + 8 per visitor per 10 minutes) |
| POST | `/api/admin/login` | owner password, returns a 12-hour token |
| GET | `/api/admin/leads?status=&type=&q=&due=&limit=&offset=` | owner |
| GET / PATCH | `/api/admin/leads/{id}` | owner (status, follow_up, quoted_price, owner_notes) |
| GET | `/api/admin/stats` | owner |
| GET | `/api/admin/leads/export.csv` | owner |

Statuses: new, contacted, tour booked, confirmed, won, lost, spam. Spam is hidden from "All".
