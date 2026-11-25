# Step 4 — Deploy the Frontend on Vercel

Prerequisite: the backend is live on Render and `https://<your-render-app>.onrender.com/api/health` works.

Screens may differ slightly from this description.

## 4.1 Import the project

1. Sign up / log in at https://vercel.com (sign in with GitHub is easiest).
2. **Add New... → Project**.
3. Find `SmartCare-Hospital-Management-System` → **Import**.

## 4.2 Configure the build

| Setting | Value |
|---|---|
| **Root Directory** | `frontend` (click **Edit** and select the folder) |
| Framework Preset | **Vite** (usually detected automatically) |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` (default) |

## 4.3 Environment variable

Under **Environment Variables** add:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://<your-render-app>.onrender.com/api` |

- Must start with `https://` and end with `/api`.
- No trailing slash after `/api`.
- **Never** `localhost` here.

Vite puts this value into the JavaScript **at build time**. If you change it later, you must
**redeploy** (Deployments → ⋯ → **Redeploy**) for the change to take effect.

## 4.4 Deploy

Click **Deploy**. When it finishes you get a URL such as `https://smartcare-hms.vercel.app`.

Page refresh on routes like `/patients` works because `frontend/vercel.json` already rewrites all paths to `index.html`.

## 4.5 Connect the backend to the frontend (CORS)

1. Copy your Vercel production URL (e.g. `https://smartcare-hms.vercel.app`).
2. Render → your web service → **Environment** → set
   `CORS_ORIGIN=https://smartcare-hms.vercel.app` (no trailing `/`).
3. Save and wait for the restart.

## 4.6 Test all pages

Open your Vercel URL and log in as `admin` / `Password@123`, then check:

- [ ] Dashboard shows numbers
- [ ] Patients: add, edit, search, delete a test patient
- [ ] Appointments: booking a double slot shows the conflict error
- [ ] Admissions: admit + discharge
- [ ] Medical Records, Prescriptions, Laboratory (enter a result)
- [ ] Billing: create a bill with items; Payments: partial payment, overpayment error
- [ ] Doctors, Staff, Departments, Rooms, Medicines, User Accounts
- [ ] Log in as `patient.ali` → sees only own data
- [ ] Refresh the browser on `/appointments` → page still loads

If the first request is slow, the Render free instance is waking up (up to ~50 s).

## 4.7 Automatic redeploys

Every merge to `main` redeploys the frontend. Pull Requests get their own **Preview** URLs.
Note: preview URLs are different from the production URL, so the backend will reject them (CORS)
unless you add them to `CORS_ORIGIN`. For the demo, use the production URL.
