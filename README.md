# SmartCare Hospital Management System

A database-driven hospital management web application built for the **DBMS Lab** course
(BSCS, University of the Punjab).

SmartCare replaces manual record keeping with one central MySQL database for patients,
doctors, appointments, admissions, medical records, prescriptions, laboratory tests,
billing and payments.

> **New here? Open [START_HERE_TOMORROW.md](START_HERE_TOMORROW.md) first.**

---

## Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js 18 (built with Vite) | User interface |
| Styling | HTML, CSS (plain CSS, no framework) | Page structure and design |
| Programming | JavaScript | Application functionality |
| Backend | Node.js 24 (minimum 20.19) | Server-side execution |
| Framework | Express.js 4 | REST API and routes |
| Database | MySQL 8.x | Relational data management |
| DB tool | MySQL Workbench | Running scripts, viewing data |
| Version control | Git & GitHub | Team collaboration |
| Hosting | Vercel (frontend) / Render (backend) / hosted MySQL | Live deployment |

Main libraries: `mysql2` (database driver), `bcryptjs` (password hashing), `jsonwebtoken`
(login tokens), `cors`, `dotenv`, `react-router-dom`.

---

## Features

- **18-table MySQL database** taken from the team's ERD, with primary keys, foreign keys,
  UNIQUE, NOT NULL, DEFAULT and CHECK constraints, indexes, 9 views, 4 functions,
  5 stored procedures and 24 triggers.
- **Login with roles:** Administrator, Receptionist, Doctor, Medical Staff, Patient.
  Passwords are stored as bcrypt hashes; the API uses JWT tokens.
- **Modules:** Patients, Doctors, Departments, Staff, Rooms, Appointments, Admissions,
  Medical Records, Prescriptions, Medicines, Laboratory (tests, orders, results), Billing,
  Payments, User Accounts, Dashboard.
- Every module: add, view, edit, delete (where permitted), search, filter, form validation,
  success/error messages, loading and empty states, delete confirmation.
- **Database integrity rules** (enforced by MySQL itself), for example:
  - no double booking of a doctor or patient, no appointments in the past, no booking of doctors on leave
  - no admission into an occupied room, no double admission, discharge date must be valid
  - bill totals are always calculated by the database; discount cannot exceed the total
  - partial payments allowed, over-payment blocked, payments cannot be edited or deleted
  - referenced records (e.g. a patient with appointments) cannot be deleted
- **Patients only see their own data** (appointments, records, prescriptions, bills).

---

## Folder structure

```
SmartCare-Hospital-Management-System/
├── frontend/                React app (Vite)
│   ├── src/components/      Reusable UI (CrudPage, Modal, DataTable, ...)
│   ├── src/pages/           One file per screen
│   ├── src/services/api.js  All calls to the backend
│   ├── src/context/         Logged-in user (AuthContext)
│   ├── src/hooks/           useLookups (dropdown data)
│   ├── src/config/          Roles/permissions and dropdown options
│   ├── src/styles/          global.css
│   ├── vercel.json          Vercel settings
│   └── .env.example
├── backend/                 Node.js + Express API
│   ├── server.js / app.js   Start-up and route registration
│   ├── config/              MySQL connection pool, roles
│   ├── routes/              URL + role permissions per module
│   ├── controllers/         Request handling
│   ├── services/            SQL queries (parameterized)
│   ├── middleware/          Login check, validation, error handling
│   ├── utils/               Validation rules and helpers
│   ├── tests/               Automated tests (node --test)
│   └── .env.example
├── database/                MySQL scripts (run in order 01 → 06)
├── documentation/           Report, proposal, ERD, schema, data dictionary,
│                            normalization, API docs, testing report, viva questions
├── TEAM_GITHUB_GUIDE/       Step-by-step GitHub teamwork guide
├── VSCODE_SETUP_GUIDE/      Installing tools and running the project on Windows
├── MYSQL_WORKBENCH_GUIDE/   Database setup and checks in MySQL Workbench
├── DEPLOYMENT_GUIDE/        GitHub → hosted MySQL → Render → Vercel
├── START_HERE_TOMORROW.md   Exact order of steps
├── QUALITY_ASSURANCE_REPORT.md
├── TEAM_CONTRIBUTIONS.md, CONTRIBUTION_TRACKER.csv, TASK_ASSIGNMENT.md, CONTRIBUTING.md
└── LICENSE
```

---

## Required versions

| Tool | Version | Where it is defined |
|---|---|---|
| Node.js | **24** (minimum 20.19.0) | `.nvmrc`, `"engines"` in both `package.json` files |
| npm | 10 or newer | `"engines"` in both `package.json` files |
| MySQL | 8.x | – |

`backend/.npmrc` and `frontend/.npmrc` set `engine-strict=true`, so `npm install` refuses to run
on an older Node.js (error `EBADENGINE`). With nvm, type `nvm use` inside the project to switch to
the right version automatically.

## Quick start (local)

Full beginner instructions: [VSCODE_SETUP_GUIDE](VSCODE_SETUP_GUIDE/README.md).

**1. Database** – in MySQL Workbench open and run (lightning icon) these files **in this order**:

```
database/01_create_database.sql
database/02_create_tables.sql
database/03_views.sql
database/04_procedures_functions.sql
database/05_triggers.sql
database/06_insert_sample_data.sql
```

Optional: `07_demo_queries.sql` (queries for the viva) and `08_test_cases.sql`
(69 automatic edge-case tests – all should show PASS).

> Why this order? Views, procedures and triggers are created **before** the sample data, so the
> sample data is checked by the triggers and the database itself calculates bill totals,
> payment status and room status.

**2. Backend** (VS Code terminal):

```bash
cd backend
npm install
copy .env.example .env        # Windows (macOS/Linux: cp .env.example .env)
# open backend/.env and set DB_PASSWORD (your MySQL root password) and JWT_SECRET
npm run check-db              # should say: Tables found: 18 (expected 18)
npm run dev                   # API on http://localhost:5000
```

**3. Frontend** (second terminal):

```bash
cd frontend
npm install
copy .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                   # open http://localhost:5173
```

**4. Log in** with a demo account (password for all: `Password@123`):

| Username | Role |
|---|---|
| `admin` | Administrator (full access) |
| `reception` | Receptionist |
| `dr.ahmed`, `dr.fatima` | Doctor |
| `nurse.nadia`, `lab.kashif` | Medical staff |
| `patient.ali`, `patient.hira` | Patient |

These are demo passwords for the sample data only.

---

## Tests

```bash
cd backend
npm test                              # 25 tests, no database needed
# with the database (PowerShell):
$env:RUN_DB_TESTS="true"; npm test    # 48 tests
```

Database edge-case tests: run `database/08_test_cases.sql` in MySQL Workbench.
Results are described in [documentation/TESTING_REPORT.md](documentation/TESTING_REPORT.md)
and [QUALITY_ASSURANCE_REPORT.md](QUALITY_ASSURANCE_REPORT.md).

---

## Documentation

| Document | Contents |
|---|---|
| [PROJECT_REPORT](documentation/PROJECT_REPORT.md) | Full university project report |
| [PROJECT_PROPOSAL](documentation/PROJECT_PROPOSAL.md) | Proposal |
| [ERD_EXPLANATION](documentation/ERD_EXPLANATION.md) | Entities, relationships, changes from the uploaded ERD |
| [RELATIONAL_SCHEMA](documentation/RELATIONAL_SCHEMA.md) | Relational schema |
| [DATA_DICTIONARY](documentation/DATA_DICTIONARY.md) | Every column, type and constraint |
| [NORMALIZATION](documentation/NORMALIZATION.md) | 1NF → 3NF explanation |
| [API_DOCUMENTATION](documentation/API_DOCUMENTATION.md) | All REST endpoints |
| [TESTING_REPORT](documentation/TESTING_REPORT.md) | Test cases and results |
| [VIVA_QUESTIONS](documentation/VIVA_QUESTIONS.md) | Viva preparation (Q&A) |

---

## Team

See [TEAM_CONTRIBUTIONS.md](TEAM_CONTRIBUTIONS.md) and [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md).
Every member works from their **own GitHub account** on their own branch – see
[TEAM_GITHUB_GUIDE](TEAM_GITHUB_GUIDE/GITHUB_CONTRIBUTION_WORKFLOW.md).

## Security notes

- `.env` files are ignored by Git – never commit passwords or secrets.
- All SQL uses parameterized queries (`?` placeholders) to prevent SQL injection.
- Passwords are hashed with bcrypt; the password hash is never sent to the browser.
- The backend enforces role permissions on every route; the frontend only hides buttons.

## License

MIT – see [LICENSE](LICENSE).
