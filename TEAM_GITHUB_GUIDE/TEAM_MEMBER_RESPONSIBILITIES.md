# 7. Team Member Responsibilities

## Honesty first

The starter code of this project was generated and is pushed by the leader as the **initial commit** (clearly stated in `TEAM_CONTRIBUTIONS.md`). After that, **each member must genuinely do their own work**:

1. **Study** their module until they can explain every file in the viva.
2. **Run and test** it, and record real results.
3. **Improve** it with real changes (examples below) — committed from their own account.
4. **Review** teammates' pull requests.
5. **Document** and **present** their part.

Not allowed: fake or backdated commits, committing someone else's work, empty "padding" commits, or claiming work you did not do. The suggested tasks below are ideas — choose ones you can really complete and understand.

---

## Member 1 — Database & SQL  (branch `feature/database-constraints`)

**Owns these files**
- `database/00_reset_database.sql` … `database/08_test_cases.sql`
- `documentation/DATA_DICTIONARY.md`, `RELATIONAL_SCHEMA.md`, `NORMALIZATION.md`, `ERD_EXPLANATION.md`
- `MYSQL_WORKBENCH_GUIDE/`

**Must be able to explain:** all 18 tables, PK/FK, UNIQUE/CHECK constraints, ON DELETE rules, views, functions, procedures, triggers, transactions, normalization.

**Testing duty:** run 01–06 on a fresh database and `08_test_cases.sql`; record pass/fail.

**Suggested genuine improvement tasks** (pick 2–3)
- Add a new useful view, e.g. `vw_doctor_workload` (appointments per doctor per month) in `03_views.sql`.
- Add a new demo/report query to `07_demo_queries.sql` (e.g. monthly revenue).
- Add 3–5 new edge-case tests to `08_test_cases.sql`.
- Add more realistic sample records to `06_insert_sample_data.sql`.
- Improve the data dictionary with examples for each column.

## Member 2 — Backend  (branch `feature/backend-api`)

**Owns these files**
- `backend/server.js`, `backend/app.js`
- `backend/config/`, `backend/middleware/`, `backend/routes/`, `backend/controllers/`, `backend/services/`, `backend/utils/`, `backend/tests/`
- `documentation/API_DOCUMENTATION.md`

**Must be able to explain:** Express routing, middleware, JWT login, bcrypt hashing, role checks (`authorize`), parameterized queries, transactions (`withTransaction`), error handling (`errorHandler.js`).

**Testing duty:** `npm test` in `backend/` (and with `RUN_DB_TESTS=true`); test endpoints with Postman/Thunder Client.

**Suggested genuine improvement tasks**
- Add a new endpoint, e.g. `GET /api/dashboard/revenue-by-month` (service + controller + route + docs).
- Add a new validation rule in `utils/validationSchemas.js` and a unit test for it.
- Add new tests to `backend/tests/auth-and-roles.test.js` for other roles.
- Improve API documentation with example requests/responses you actually ran.

## Member 3 — Frontend  (branch `feature/frontend-pages`)

**Owns these files**
- `frontend/src/components/` (CrudPage, DataTable, Modal, FormField, Layout, …)
- `frontend/src/pages/`: `LoginPage`, `DashboardPage`, `PatientsPage`, `DoctorsPage`, `DepartmentsPage`, `StaffPage`, `RoomsPage`, `AppointmentsPage`, `AdmissionsPage`, `MedicinesPage`, `UsersPage`
- `frontend/src/styles/global.css`, `frontend/src/context/`, `frontend/src/services/api.js`

**Must be able to explain:** React components, state (`useState`), effects (`useEffect`), routing, how a form sends data to the API, frontend validation, role-based menus.

**Testing duty:** test every page above for each role (admin, reception, doctor, staff, patient) in the browser; check mobile layout.

**Suggested genuine improvement tasks**
- Add a "Change password" page using the existing `PUT /api/auth/change-password` endpoint.
- Add a date filter to the appointments page.
- Improve styling / responsiveness of a page.
- Add a print button for patient details.

## Member 4 — Integration, Billing, Lab & Testing  (branch `feature/billing-testing`)

**Owns these files**
- `frontend/src/pages/BillingPage.jsx`, `PaymentsPage.jsx`, `LaboratoryPage.jsx`, `MedicalRecordsPage.jsx`, `PrescriptionsPage.jsx`
- `documentation/TESTING_REPORT.md`, `QUALITY_ASSURANCE_REPORT.md`
- `DEPLOYMENT_GUIDE/`, `frontend/vercel.json`

**Must be able to explain:** how a bill total is calculated by triggers, partial payments, overpayment protection, lab order → results flow, how frontend and backend are connected (`VITE_API_URL`, CORS), deployment on Vercel/Render.

**Testing duty:** run the full edge-case list end-to-end in the browser and record ACTUAL results in `TESTING_REPORT.md`; take real screenshots; deploy (if required).

**Suggested genuine improvement tasks**
- Add a "Print bill / receipt" view on the billing page.
- Show the remaining balance next to the amount field on the payments form.
- Record real screenshots and test results in the testing report.
- Perform and document the deployment.

---

## Fewer than 4 members?

**3 members**
- Member 1: Database & SQL (as above)
- Member 2: Backend (as above) + deployment of the backend (Render)
- Member 3: Frontend — all pages (Member 3 + Member 4 frontend files) + testing report + Vercel deployment

**2 members**
- Member 1: Database + Backend (`database/`, `backend/`, SQL docs, API docs)
- Member 2: Frontend + Testing + Deployment (`frontend/`, testing report, QA report, deployment guide)

In every case: each member still reviews the other's pull requests and runs the tests for their own part.
