# Step 3 — Deploy the Backend on Render

Prerequisites: code on GitHub (step 1) and a hosted MySQL database with the SQL files imported (step 2).

Screens may differ slightly from this description.

## 3.1 Create the Web Service

1. Sign up / log in at https://render.com (you can sign in with GitHub).
2. **New +** → **Web Service**.
3. Connect your GitHub account and select the `SmartCare-Hospital-Management-System` repository.
   (For a repo owned by someone else, the owner must give Render access, or the owner creates the service.)
4. Fill in:

| Field | Value |
|---|---|
| Name | e.g. `smartcare-api` (becomes `https://smartcare-api.onrender.com`) |
| Branch | `main` |
| **Root Directory** | `backend` |
| Runtime / Language | **Node** (Render reads the version from `backend/.nvmrc` → Node 24) |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| Instance type | **Free** (fine for a university demo) |

## 3.2 Environment variables

In the same form (or later under **Environment**), add:

| Key | Value |
|---|---|
| `DB_HOST` | from your MySQL provider |
| `DB_PORT` | from your MySQL provider |
| `DB_USER` | from your MySQL provider |
| `DB_PASSWORD` | from your MySQL provider |
| `DB_NAME` | `smartcare_hospital_db` |
| `DB_SSL` | `true` |
| `DB_SSL_CA` | the CA certificate (see below) |
| `DB_SSL_REJECT_UNAUTHORIZED` | `true` |
| `JWT_SECRET` | a new long random string (different from your local one) |
| `JWT_EXPIRES_IN` | `8h` |
| `CORS_ORIGIN` | for now `http://localhost:5173`; change to your Vercel URL in step 4 |

Do **not** set `PORT` — Render sets it automatically and the server reads it.

Generate a `JWT_SECRET` on your PC:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### How to paste `DB_SSL_CA`

The backend accepts the certificate either as real multi-line text or as one line with `\n` instead of line breaks.
Easiest: open `ca.pem` in VS Code, copy **everything** including
`-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----`, and paste it as the value
(Render's value box accepts multiple lines).

If your platform only accepts one line, convert it with PowerShell and paste the output:

```powershell
(Get-Content ca.pem -Raw) -replace "`r?`n", '\n'
```

## 3.3 Deploy and check the logs

1. Click **Create Web Service**. Render runs `npm install` then `npm start`.
2. Open the **Logs** tab. A successful start shows:

```
SmartCare API running on http://localhost:10000
Connected to MySQL database "smartcare_hospital_db"
```

(The port number in the log is Render's internal port — that is normal.)

If you see `WARNING: could not connect to MySQL -> ...`, read the error code and check
[05_TROUBLESHOOTING.md](05_TROUBLESHOOTING.md).

## 3.4 Test the API endpoints

Open in your browser (use your own service name):

- `https://smartcare-api.onrender.com/` → `{"message":"SmartCare Hospital Management System API is running"}`
- `https://smartcare-api.onrender.com/api/health` → `{"status":"ok", ...}`
- `https://smartcare-api.onrender.com/api/health/db` → `{"status":"ok","database":"connected"}`

Test login (PowerShell):

```powershell
Invoke-RestMethod -Method Post -Uri "https://smartcare-api.onrender.com/api/auth/login" `
  -ContentType "application/json" -Body '{"username":"admin","password":"Password@123"}'
```

Expected: a response containing `message : Login successful` and a `token`.

## 3.5 Free instance sleeping

On the free plan the service **sleeps after about 15 minutes without traffic**. The next request wakes it up
and can take **around 50 seconds**. Before a presentation, open `/api/health` once to wake it up.

## 3.6 Automatic redeploys

Every push/merge to `main` redeploys automatically. You can also click **Manual Deploy → Deploy latest commit**.
After changing environment variables, Render restarts the service (if it does not, use Manual Deploy).

## 3.7 Production CORS (finish after step 4)

When the frontend is live on Vercel, change `CORS_ORIGIN` to the exact Vercel URL, without a trailing `/`:

```
CORS_ORIGIN=https://smartcare-hms.vercel.app
```

Several addresses can be separated by commas, e.g. to also allow local development:

```
CORS_ORIGIN=https://smartcare-hms.vercel.app,http://localhost:5173
```

Save → the service restarts.
