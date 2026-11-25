# START HERE – exactly what to do, in order

Follow these steps one by one. Each step says **who** does it.
Detailed help for every step is linked. Total time on a fresh Windows PC: about 1–2 hours.

---

## STEP 0 – Before you start (everyone, 2 minutes)

You need: Windows PC, internet, and the project folder (`SmartCare-Hospital-Management-System`).
If you received a ZIP: right-click it → **Extract All…** → choose `Documents` → **Extract**.
Do **not** work inside the ZIP without extracting it.

---

## STEP 1 – Install the tools (everyone, ~30–45 minutes)

Install these, in this order (details: [VSCODE_SETUP_GUIDE/README.md](VSCODE_SETUP_GUIDE/README.md)):

1. **Visual Studio Code** – https://code.visualstudio.com
2. **Node.js LTS** (version 20 or newer) – https://nodejs.org
3. **Git** – https://git-scm.com
4. **MySQL Server 8** + **MySQL Workbench** – https://dev.mysql.com/downloads/installer/
   During setup, **write down the root password** you choose.

Check in a new terminal (VS Code → Terminal → New Terminal):

```
node -v      # v20.x or newer
npm -v
git --version
```

---

## STEP 2 – Create the database (Member 1 / whoever runs the project, ~10 minutes)

Details: [MYSQL_WORKBENCH_GUIDE/README.md](MYSQL_WORKBENCH_GUIDE/README.md)

1. Open **MySQL Workbench** → click the **Local instance MySQL80** box → enter the root password.
2. **File → Open SQL Script…** → open `database/01_create_database.sql` → click the
   **lightning icon** (Execute all). 
3. Repeat for these files, **in this exact order**:
   - `02_create_tables.sql`
   - `03_views.sql`
   - `04_procedures_functions.sql`
   - `05_triggers.sql`
   - `06_insert_sample_data.sql`
4. Click the refresh icon in the **SCHEMAS** panel → you should see `smartcare_hospital_db`
   with **18 tables**.
5. (Recommended) Open and run `08_test_cases.sql` → the result should show **69 tests, 69 passed, 0 failed**.

> Something went wrong? Run `00_reset_database.sql` (deletes the database) and start step 2 again.

---

## STEP 3 – Start the backend (~5 minutes)

1. In VS Code: **File → Open Folder…** → select the project folder.
2. **Terminal → New Terminal**, then type:

```
cd backend
npm install
copy .env.example .env
```

3. Open `backend/.env` in VS Code and change:
   - `DB_PASSWORD=` → your MySQL root password
   - `JWT_SECRET=` → any long random text (e.g. 40+ random letters and numbers)
4. Save, then run:

```
npm run check-db
npm run dev
```

You should see:

```
Connected to MySQL database "smartcare_hospital_db". Tables found: 18 (expected 18)
SmartCare API running on http://localhost:5000
Connected to MySQL database "smartcare_hospital_db"
```

**Leave this terminal open.** (Errors? See [VSCODE_SETUP_GUIDE/TROUBLESHOOTING.md](VSCODE_SETUP_GUIDE/TROUBLESHOOTING.md).)

---

## STEP 4 – Start the frontend (~5 minutes)

Open a **second** terminal (click the **+** in the terminal panel):

```
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open **http://localhost:5173** in Chrome.

---

## STEP 5 – Test the application (~15 minutes)

Log in with **admin / Password@123** and try:

- [ ] Dashboard shows numbers (12 patients, 2 admitted patients …)
- [ ] Patients → **+ Add New** → save a patient → success message
- [ ] Add the **same** patient again → error "This patient is already registered"
- [ ] Appointments → find Hira Batool's **Scheduled** appointment with Dr. Fatima Noor → book **another patient** with Dr. Fatima Noor on the **same date at 10:00** → error "The doctor already has an appointment at this date and time" (conflict test)
- [ ] Admissions → admit a patient → room becomes Occupied → **Discharge**
- [ ] Billing → **+ Add New** with 2 items → database calculates the total
- [ ] Payments → pay more than the balance → error; pay part of it → "Partially Paid"
- [ ] Log out → log in as **patient.ali** → only Ali's own data is visible

Also run the automated tests (in the backend terminal, after stopping the server with **Ctrl + C**):

```
npm test
```

Expected: `pass 25`, `fail 0`.

---

## STEP 6 – Put the project on GitHub (team leader first, then every member)

Follow [TEAM_GITHUB_GUIDE](TEAM_GITHUB_GUIDE/) in this order:

1. Leader: [HOW_TO_CREATE_GITHUB_REPOSITORY.md](TEAM_GITHUB_GUIDE/HOW_TO_CREATE_GITHUB_REPOSITORY.md)
2. Leader: [HOW_TO_ADD_COLLABORATORS.md](TEAM_GITHUB_GUIDE/HOW_TO_ADD_COLLABORATORS.md)
3. Every member: [HOW_TO_CLONE_PROJECT.md](TEAM_GITHUB_GUIDE/HOW_TO_CLONE_PROJECT.md)
4. Every member: [HOW_TO_CREATE_BRANCHES.md](TEAM_GITHUB_GUIDE/HOW_TO_CREATE_BRANCHES.md) →
   [HOW_TO_COMMIT_AND_PUSH.md](TEAM_GITHUB_GUIDE/HOW_TO_COMMIT_AND_PUSH.md) →
   [HOW_TO_CREATE_PULL_REQUESTS.md](TEAM_GITHUB_GUIDE/HOW_TO_CREATE_PULL_REQUESTS.md)

Who does what: [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md) and
[TEAM_GITHUB_GUIDE/TEAM_MEMBER_RESPONSIBILITIES.md](TEAM_GITHUB_GUIDE/TEAM_MEMBER_RESPONSIBILITIES.md).

**Important:** each member commits only their **own real work** from their **own account**.
Fill in [TEAM_CONTRIBUTIONS.md](TEAM_CONTRIBUTIONS.md) and [CONTRIBUTION_TRACKER.csv](CONTRIBUTION_TRACKER.csv)
with real branch names, PR links and commits.

**Never commit `.env` files** (they are already in `.gitignore`).

---

## STEP 7 – Prepare the submission (whole team)

- [ ] Put your names, roll numbers and instructor name in
  [documentation/PROJECT_REPORT.md](documentation/PROJECT_REPORT.md) (title page placeholders).
- [ ] Insert the ERD image and screenshots where the report says `[Insert ...]`.
- [ ] Re-run the tests on your own PC and update
  [documentation/TESTING_REPORT.md](documentation/TESTING_REPORT.md) if your results differ.
- [ ] Each member reads [documentation/VIVA_QUESTIONS.md](documentation/VIVA_QUESTIONS.md),
  especially the part about their own module.

---

## STEP 8 – (Optional) Deploy online

Only if your instructor requires a live link. Follow [DEPLOYMENT_GUIDE/README.md](DEPLOYMENT_GUIDE/README.md):
hosted MySQL (e.g. Aiven) → backend on Render → frontend on Vercel.
Render does **not** provide MySQL, so the database must be hosted separately.

---

### If you are stuck

| Problem | Where to look |
|---|---|
| `npm` / `node` not recognized | VSCODE_SETUP_GUIDE/TROUBLESHOOTING.md |
| `ER_ACCESS_DENIED_ERROR` | Wrong `DB_PASSWORD` in `backend/.env` |
| `ECONNREFUSED 3306` | MySQL service is stopped (Windows → Services → MySQL80 → Start) |
| Login page says "Cannot reach the server" | Backend terminal is not running |
| Workbench error in 04/05 file | Use the **lightning** icon (Execute all), not Ctrl+Enter |
| Git push rejected | TEAM_GITHUB_GUIDE/COMMON_GITHUB_ERRORS.md |
