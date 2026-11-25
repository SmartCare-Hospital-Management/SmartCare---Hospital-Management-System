# Deployment Guide — SmartCare HMS

This folder explains how to put SmartCare online so anyone (e.g. your instructor) can open it in a browser.

## The big picture

```
   Browser
      │
      ▼
 ┌──────────────┐   HTTPS + JSON   ┌───────────────┐   MySQL (SSL)   ┌──────────────────┐
 │  Vercel       │ ───────────────▶ │  Render        │ ──────────────▶ │ Hosted MySQL 8   │
 │  frontend/    │                  │  backend/      │                 │ (e.g. Aiven)     │
 │  React (Vite) │                  │  Node+Express  │                 │ smartcare_...db  │
 └──────────────┘                  └───────────────┘                 └──────────────────┘
```

Three separate services:

| Part | Folder | Hosted on | Notes |
|---|---|---|---|
| Frontend | `frontend/` | **Vercel** | Static React build |
| Backend API | `backend/` | **Render** (Web Service) | Node.js + Express |
| Database | `database/*.sql` | **A MySQL 8 provider** (e.g. Aiven) | Render does **not** provide MySQL |

## Order of work

Do the steps in this order — each one needs the URL/credentials from the previous one:

1. [01_GITHUB.md](01_GITHUB.md) — put the code on GitHub.
2. [02_MYSQL_HOSTING.md](02_MYSQL_HOSTING.md) — create the online MySQL database and import the SQL files.
3. [03_RENDER_BACKEND.md](03_RENDER_BACKEND.md) — deploy the backend; connect it to the database.
4. [04_VERCEL_FRONTEND.md](04_VERCEL_FRONTEND.md) — deploy the frontend; point it at the backend.
5. Go back to Render and set `CORS_ORIGIN` to your Vercel URL (explained in step 4).
6. If anything fails: [05_TROUBLESHOOTING.md](05_TROUBLESHOOTING.md).

## localhost vs deployed URLs

`localhost` means "this same computer". It works only on your laptop — **never** put `localhost`
into Vercel or Render settings.

| Setting | Local development | Deployed (example) |
|---|---|---|
| Frontend address | `http://localhost:5173` | `https://smartcare-hms.vercel.app` |
| Backend address | `http://localhost:5000` | `https://smartcare-api.onrender.com` |
| `VITE_API_URL` (frontend) | `http://localhost:5000/api` | `https://smartcare-api.onrender.com/api` |
| `CORS_ORIGIN` (backend) | `http://localhost:5173` | `https://smartcare-hms.vercel.app` |
| `DB_HOST` (backend) | `localhost` | `mysql-xxxx.aivencloud.com` |
| `DB_PORT` | `3306` | provider's port, e.g. `12345` |
| `DB_SSL` | `false` | `true` |
| Where settings live | `.env` files on your PC | Vercel / Render dashboards |

(Your real URLs will have different names — use the ones the platforms give you.)

## Golden security rules

- **Never** commit `.env` files, passwords, the JWT secret or the database CA certificate to GitHub.
  `.gitignore` already excludes `.env`; check with `git status` before every commit.
- Production secrets are typed **only** into the Render / Vercel dashboards.
- Use a **different** `JWT_SECRET` in production than on your laptop.
- Change the demo passwords (`Password@123`) if real people will use the system.
- Never run `database/00_reset_database.sql` on the production database.

> Platform screens change from time to time. Menu and button names in these guides may differ slightly —
> look for the closest matching option.
