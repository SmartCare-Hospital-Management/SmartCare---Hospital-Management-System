# Step 5 — Deployment Troubleshooting

## Frontend (Vercel)

### Login shows "Cannot reach the server. Please check that the backend is running."
- `VITE_API_URL` is missing, wrong, or still `localhost`. Fix it in Vercel → Settings → Environment Variables,
  then **Redeploy** (the value is baked in at build time).
- The Render service may be asleep — open `https://<render-app>.onrender.com/api/health`, wait ~50 s, retry.

### Browser console: "has been blocked by CORS policy"
`CORS_ORIGIN` on Render does not exactly match the address in the browser bar.
- Use `https://`, the exact sub-domain, and **no trailing `/`**.
- Preview deployment URLs differ from the production URL — add them comma-separated, or test on production.
- Save on Render and wait for the restart.

### 404 NOT_FOUND when refreshing `/patients` on Vercel
`frontend/vercel.json` is missing or Root Directory is not `frontend`. Check both, then redeploy.

### Vercel build fails: "Could not read package.json" / "No Output Directory named dist"
Root Directory must be `frontend`, Output Directory `dist`, Framework **Vite**.

### Requests go to `https://...onrender.com/api/api/...` (double `/api`) or miss `/api`
`VITE_API_URL` must end with exactly one `/api`, e.g. `https://smartcare-api.onrender.com/api`.

## Backend (Render)

### Build fails: "Could not read package.json"
Root Directory must be `backend`.

### Logs: `ERROR: JWT_SECRET is missing`
Add `JWT_SECRET` in Render → Environment, then redeploy.

### Logs: `WARNING: could not connect to MySQL -> ...`

| Code in the log | Meaning | Fix |
|---|---|---|
| `ENOTFOUND` | Host name wrong | Copy `DB_HOST` again from the provider (no `https://`, no port) |
| `ETIMEDOUT` / `ECONNREFUSED` | Wrong port or provider blocks the connection | Check `DB_PORT`; check the provider's IP allow-list allows all IPs (`0.0.0.0/0`) or Render's outbound IPs; check the service is running |
| `ER_ACCESS_DENIED_ERROR` | Wrong user/password | Re-copy `DB_USER` / `DB_PASSWORD`; for your own user, check it was created with host `'%'` |
| `ER_BAD_DB_ERROR` | Database does not exist | Run `01_create_database.sql` on the hosted server, or fix `DB_NAME` |
| `HANDSHAKE_SSL_ERROR`, "self-signed certificate in certificate chain", `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | CA certificate missing or badly pasted | Set `DB_SSL=true` and paste the full `ca.pem` into `DB_SSL_CA` (including BEGIN/END lines). As a last resort only: `DB_SSL_REJECT_UNAUTHORIZED=false` (less secure) |
| "Connections using insecure transport are prohibited" | SSL is off | `DB_SSL=true` |

### `/api/health` works but `/api/health/db` returns 503
The API runs but cannot reach MySQL — see the table above.

### API returns 500 "Something went wrong on the server"
Open Render **Logs**; the real error is printed there. A common cause is that some SQL files
(views, procedures, triggers) were not imported — e.g. `Table 'smartcare_hospital_db.vw_appointment_details' doesn't exist`
means `03_views.sql` was not run; `PROCEDURE ... sp_record_payment does not exist` means `04` was not run.

### Error 1419 / 1418 while importing 04 or 05 on the hosted database
Enable `log_bin_trust_function_creators` in the provider's advanced configuration (see 02_MYSQL_HOSTING.md),
then run the file again.

### First request takes ~50 seconds
Normal for Render's free instance (it sleeps when idle). Wake it up before your demo.

### Login works locally but not online ("Invalid username or password")
`06_insert_sample_data.sql` was not run on the hosted database.

### Dates look one day off online
The database server's time zone may differ (e.g. UTC). "Today" in rules such as
"appointment cannot be in the past" follows the **database server's** clock. This is a known limitation;
for a demo it is usually not noticeable.

## Security checklist before submitting

- [ ] `git log` / GitHub shows **no** `.env` file and no passwords.
- [ ] Production `JWT_SECRET` differs from the local one.
- [ ] Database passwords are only in Render's dashboard.
- [ ] If you ever committed a secret by mistake: **change the password/secret immediately** at the provider
      (deleting the file in a new commit does not remove it from history).
