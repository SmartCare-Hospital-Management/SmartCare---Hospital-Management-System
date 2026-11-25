# Quality Assurance Report – SmartCare HMS

This report records what was **actually checked and executed** before delivery, what passed,
what could not be verified, and what the team must still check by hand.
Nothing here claims "100% tested" – please re-run the tests on your own Windows PCs.

**Environment used for verification:** Linux (WSL2, Ubuntu 22.04), MySQL Server 8.0.46,
Node.js v24.22.3 / npm 11.19.1, headless Chromium (Playwright). Date: 25 Nov 2026.

---

## 1. Tests performed and results

| # | Check | How | Result |
|---|---|---|---|
| 1 | SQL scripts run without manual correction | Executed `00`→`06` on a fresh MySQL 8.0.46 server with the `mysql` client (several times) | ✅ No errors |
| 2 | All 18 tables created | `npm run check-db` + `information_schema` query | ✅ 18 tables |
| 3 | Views / functions / procedures / triggers | `SHOW ...` statements in 03–05 | ✅ 9 views, 4 functions, 5 procedures, 24 triggers |
| 4 | Sample data consistent | Checked bill totals, net amounts, payment status, room status and lab order status computed by triggers | ✅ All correct (e.g. bill 5: 21,000 − 1,000 = 20,000; paid 15,000 → Partially Paid) |
| 5 | Database edge cases | `08_test_cases.sql` | ✅ **69/69 PASS**, 5/5 consistency checks PASS |
| 6 | Tests leave data unchanged | Row counts compared before/after `08` | ✅ Unchanged (all tests roll back) |
| 7 | Demo queries | `07_demo_queries.sql` executed | ✅ No errors (transaction demo rolls back) |
| 8 | Backend loads all modules / imports | `node -e "require('./app')"` | ✅ |
| 9 | Backend automated tests | `npm test` | ✅ 25/25 without DB |
| 10 | Backend integration tests | `RUN_DB_TESTS=true npm test` (run 4+ times) | ✅ **48/48** |
| 11 | Frontend production build | `npm run build` (Vite 6) | ✅ Success |
| 12 | Dependency security | `npm audit` in backend and frontend | ✅ 0 vulnerabilities (after upgrading react-router-dom to v7 and pinning dev tool nodemon 3.1.11) |
| 13 | Real browser test of the full app | Headless Chromium driving the React app + API + MySQL | ✅ **47/47 checks**, 0 browser console errors |
| 14 | Role-based access in the UI | Every page opened as admin, receptionist, doctor, lab staff, patient | ✅ No errors; patient restricted to own data; "Access denied" on admin pages |
| 15 | Internal documentation links | Script checked every relative link in all `.md` files | ✅ No broken links |

---

## 2. Part 14 checklist

| Requirement | Status | Notes |
|---|---|---|
| Inspect generated files | ✅ | |
| Missing imports | ✅ | App loads; Vite build resolves every import |
| Incorrect file paths | ✅ | |
| Package dependencies | ✅ | `package.json` + `package-lock.json` in backend and frontend |
| Frontend/backend API URLs | ✅ | Frontend uses `VITE_API_URL` (default `http://localhost:5000/api`); all pages tested against the API |
| Table names vs SQL queries | ✅ | All services/views use lowercase table names; verified by integration + browser tests |
| Foreign-key references | ✅ | 22 FKs; invalid references rejected (tests 9–12, 41, 55) |
| Environment variable names | ✅ | Same names in `.env.example`, `config/db.js`, `server.js`, `app.js` and the guides |
| Scripts and start commands | ✅ | `npm start`, `npm run dev`, `npm test`, `npm run check-db`, `npm run build` all executed |
| Authentication / authorization | ✅ | bcrypt + JWT; 401/403 tests; route roles match `frontend/src/config/permissions.js` |
| CRUD operations work | ✅ | Tested through API and browser for patients, appointments, admissions, records, prescriptions, lab, bills, payments, users |
| Forms connect to correct APIs | ✅ | Browser tests submit real forms |
| All 18 entities implemented | ✅ | Each has a table and is used by the API/UI |
| Documentation matches implementation | ✅ | Docs written from the code; one mismatch found and fixed (doctors could create appointments in the API but not in the UI → API now admin/receptionist only, as intended) |
| GitHub instructions match folder structure | ✅ | |
| Deployment configuration consistent | ✅ (config only) | `frontend/vercel.json`, env names, root directories documented |
| Run builds and tests | ✅ | See section 1 |

---

## 3. Tests that failed during development (and were fixed)

Recorded for honesty – these are **fixed** in the delivered code:

1. Discount larger than the bill total produced a misleading message → added a clear
   `Discount cannot be greater than the bill total` check to `trg_bill_before_update`.
2. Integration test could collide with an appointment slot left by an earlier run → test now
   searches for a free slot.
3. Medical-record editing required `appointment_id` → separate update validation added.
4. Staff members could not load the staff list needed to fill "Admitted by" → staff list is now
   readable by the hospital team (still write-protected to admin).
5. Appointment creation was allowed for doctors in the API but not in the UI → aligned to
   admin/receptionist.
6. Some browser checks failed only because of test timing (an old success message was still on
   screen) → test waits were made more precise; the application was not changed.

No known failing tests remain.

---

## 4. NOT verified (must be checked by the team)

| Item | Why not verified | What to do |
|---|---|---|
| **MySQL Workbench on Windows** | Scripts were executed with the `mysql` command-line client on Linux, not inside Workbench | Run 01→06 with the lightning icon; then 08 should show 69 PASS |
| **Windows + VS Code setup** | Verification ran on Linux | Follow `START_HERE_TOMORROW.md`; report any differences |
| **Live deployment (Render, Vercel, hosted MySQL)** | No accounts/credentials were used | Follow `DEPLOYMENT_GUIDE`; test `/api/health/db` and every page |
| **Hosted MySQL trigger/procedure creation** | Some providers need `log_bin_trust_function_creators` or extra privileges | See `DEPLOYMENT_GUIDE/02_MYSQL_HOSTING.md` (error 1419) |
| **GitHub workflow** | No repository was created | Follow `TEAM_GITHUB_GUIDE` |
| **Emoji icons** | The Linux test browser had no emoji font, so icons appeared as boxes; Windows has one | Check the sidebar looks fine on your PC |
| **Real screenshots** | Placeholders only in the report | Take screenshots after running locally |

---

## 5. Known limitations (by design, kept simple for a 2nd-semester project)

- One room holds one admitted patient (no multi-bed wards).
- Bills are linked to appointments (as in the ERD); admission room charges are shown on the
  Admissions page but must be added to a bill manually as a bill item.
- Payments cannot be edited, refunded or deleted (financial history is permanent).
- Lists return at most 1000 rows (no pagination).
- The login token is stored in the browser's localStorage (simple, but less secure than
  HTTP-only cookies); tokens expire after `JWT_EXPIRES_IN` (default 8 hours).
- No "forgot password" e-mail; the administrator resets passwords on the User Accounts page.
  (A `PUT /api/auth/change-password` endpoint exists but has no screen yet.)
- Times use the MySQL server's date (`CURDATE()`); keep server and users in the same time zone.
- Running the backend integration tests adds test records; reload 00→06 for clean sample data.

---

## 6. Manual verification still required before submission

- [ ] Run `database/08_test_cases.sql` in Workbench → 69 PASS
- [ ] `cd backend && npm test` → 25 pass (and 48 with `RUN_DB_TESTS=true`)
- [ ] Go through the manual checklist in `documentation/TESTING_REPORT.md` §5
- [ ] Add team names, ERD image and screenshots to `documentation/PROJECT_REPORT.md`
- [ ] Fill `TEAM_CONTRIBUTIONS.md` and `CONTRIBUTION_TRACKER.csv` with real data
- [ ] (If required) deploy and test the live URLs
