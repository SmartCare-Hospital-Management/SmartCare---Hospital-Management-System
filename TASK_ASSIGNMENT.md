# Task Assignment — SmartCare Hospital Management System

Fill in real names and GitHub usernames. Detailed responsibilities: `TEAM_GITHUB_GUIDE/TEAM_MEMBER_RESPONSIBILITIES.md`.

| Member name | GitHub username | Assigned module | Files worked on | Actual work completed | Branch name | Pull request link | Commit references | Testing responsibility |
|---|---|---|---|---|---|---|---|---|
| [Member 1 Name] | [username] | Database & SQL | `database/00`–`08_*.sql`, `documentation/DATA_DICTIONARY.md`, `RELATIONAL_SCHEMA.md`, `NORMALIZATION.md`, `ERD_EXPLANATION.md`, `MYSQL_WORKBENCH_GUIDE/` | [fill after work] | `feature/database-constraints` | [PR URL] | [hashes] | Load DB from scratch; run `08_test_cases.sql` |
| [Member 2 Name] | [username] | Backend API | `backend/server.js`, `app.js`, `config/`, `middleware/`, `routes/`, `controllers/`, `services/`, `utils/`, `tests/`, `documentation/API_DOCUMENTATION.md` | [fill after work] | `feature/backend-api` | [PR URL] | [hashes] | `npm test`; endpoint testing in Postman/Thunder Client |
| [Member 3 Name] | [username] | Frontend | `frontend/src/components/`, `context/`, `services/api.js`, `styles/global.css`, pages: Login, Dashboard, Patients, Doctors, Departments, Staff, Rooms, Appointments, Admissions, Medicines, Users | [fill after work] | `feature/frontend-pages` | [PR URL] | [hashes] | Test each page for every role; mobile layout |
| [Member 4 Name] | [username] | Integration, billing, lab & testing | `frontend/src/pages/BillingPage.jsx`, `PaymentsPage.jsx`, `LaboratoryPage.jsx`, `MedicalRecordsPage.jsx`, `PrescriptionsPage.jsx`, `frontend/vercel.json`, `documentation/TESTING_REPORT.md`, `QUALITY_ASSURANCE_REPORT.md`, `DEPLOYMENT_GUIDE/` | [fill after work] | `feature/billing-testing` | [PR URL] | [hashes] | Edge-case testing end-to-end; record real results |

## Tasks every member must do

- [ ] Accept the GitHub invitation and clone the repository
- [ ] Set up the project locally (database, backend, frontend)
- [ ] Study and be able to explain the assigned files in the viva
- [ ] Make at least one genuine improvement in the assigned module on your own branch
- [ ] Open a pull request with a clear description and test notes
- [ ] Review at least one teammate's pull request
- [ ] Run the tests for your module and record the actual results
- [ ] Fill in your row in `TEAM_CONTRIBUTIONS.md` and `CONTRIBUTION_TRACKER.csv`

## Suggested genuine improvement tasks (choose what you can really finish)

| Module | Example task |
|---|---|
| Database | New view (e.g. doctor workload), new report query in `07_demo_queries.sql`, extra edge-case tests in `08_test_cases.sql` |
| Backend | New report endpoint, new validation rule + unit test, more role-permission tests |
| Frontend | Change-password page (API already exists), date filter on appointments, UI/responsive improvements |
| Integration/testing | Printable bill/receipt, balance hint on payment form, real screenshots + testing report, deployment |

## For teams with fewer members

- **3 members:** Member 3 also takes Member 4's frontend pages and testing report; Member 2 also deploys the backend.
- **2 members:** Member 1 = database + backend; Member 2 = frontend + testing + deployment.
