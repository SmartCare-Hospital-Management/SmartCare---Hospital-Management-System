# VS Code Setup Guide (Windows) — SmartCare HMS

This guide takes you from a fresh Windows computer to the running SmartCare app.
Follow the steps **in order**. Each step shows what you should see when it works.

> If something goes wrong, open [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

---

## Step 1 — Install Visual Studio Code

1. Open https://code.visualstudio.com and click **Download for Windows**.
2. Run the installer. On the "Select Additional Tasks" screen tick:
   - **Add "Open with Code" action to Windows Explorer file context menu**
   - **Add "Open with Code" action to Windows Explorer directory context menu**
   - **Add to PATH**
3. Finish the installer and open VS Code.

Recommended extensions (click the Extensions icon on the left, search, click **Install**):
- **ES7+ React/Redux/React-Native snippets** (optional, helps when writing React)
- **Prettier - Code formatter** (optional)
- **MySQL** by Weijan Chen (optional — you can also use MySQL Workbench)

## Step 2 — Install Node.js

The project needs **Node.js 20.19 or newer** and **npm 10 or newer**. The team standard is **Node 24**.

How the project tells you the version:
- `.nvmrc` (in the project root, `backend/` and `frontend/`) contains `24`. With nvm (Linux/macOS),
  run `nvm use` in the folder to switch automatically. On Windows with nvm-windows, run `nvm install 24` then `nvm use 24`.
- `"engines"` in `backend/package.json` and `frontend/package.json` lists the minimum versions.
- `.npmrc` contains `engine-strict=true`, so `npm install` **stops with an `EBADENGINE` error**
  if your Node or npm is too old. Fix: install a newer Node.js and run `npm install` again.

1. Open https://nodejs.org and download the **LTS** version for Windows (`.msi`).
2. Run the installer and keep the default options.
   (Alternative: use **nvm-windows** if you need several Node versions.)
3. Open a **new** terminal (Command Prompt or PowerShell) and check:

```bash
node -v
npm -v
```

Expected output (numbers may be higher):

```
v24.x.x
11.x.x
```

## Step 3 — Install Git

1. Open https://git-scm.com/download/win and download Git for Windows.
2. Run the installer and keep the defaults. When asked for the default editor, you can choose **Visual Studio Code**.
3. Check in a new terminal:

```bash
git --version
```

Expected: `git version 2.x.x.windows.x`

4. Tell Git who you are (use the same email as your GitHub account):

```bash
git config --global user.name "Your Name"
git config --global user.email "your-github-email@example.com"
```

## Step 4 — Install MySQL Server 8

1. Open https://dev.mysql.com/downloads/installer/ and download **MySQL Installer for Windows**.
2. Choose setup type **Custom** (or **Developer Default**) and make sure these are selected:
   - **MySQL Server 8.x**
   - **MySQL Workbench 8.x**
3. Keep port **3306**.
4. Authentication: keep **Use Strong Password Encryption** (recommended — the backend's `mysql2` driver supports it).
5. Set a **root password**. Write it down — you will put it in the `.env` file later.
6. Keep "Configure MySQL Server as a Windows Service" ticked, service name **MySQL80**, "Start at system startup" ticked.
7. Finish the installer.

## Step 5 — Install MySQL Workbench

If you selected it in Step 4, it is already installed. Otherwise download it from
https://dev.mysql.com/downloads/workbench/ and install with default options.

## Step 6 — Open the downloaded ZIP

1. Find `SmartCare_Hospital_Management_System.zip` in your **Downloads** folder.
2. Do **not** work inside the ZIP directly (Windows lets you browse it, but files cannot run from there).

## Step 7 — Extract the project

1. Right-click the ZIP → **Extract All...**
2. Choose a short path without spaces, for example: `C:\Projects\`
3. Click **Extract**.

You should now have a folder such as `C:\Projects\SmartCare-Hospital-Management-System\`
containing `backend`, `frontend`, `database`, `documentation` and the guide folders.

> If you are a team member cloning from GitHub instead, see `TEAM_GITHUB_GUIDE/HOW_TO_CLONE_PROJECT.md`.

## Step 8 — Open the project folder in VS Code

1. Open VS Code → **File → Open Folder...**
2. Select the project folder (the one that contains `backend` and `frontend`) → **Select Folder**.
3. If VS Code asks "Do you trust the authors of the files in this folder?", click **Yes, I trust the authors**.

## Step 9 — Open the terminal

In VS Code: **Terminal → New Terminal** (shortcut: ``Ctrl + ` ``).
The terminal opens at the project folder. You can open **several terminals** with the **+** button —
we will use one for the backend and one for the frontend.

> The commands below work in both PowerShell and Command Prompt unless stated otherwise.

## Step 10 — Set up the database (do this before starting the backend)

Run the SQL scripts in MySQL Workbench. Full instructions with screenshots-in-words are in
[`MYSQL_WORKBENCH_GUIDE/README.md`](../MYSQL_WORKBENCH_GUIDE/README.md). Short version:

1. Open MySQL Workbench → click **Local instance MySQL80** → enter your root password.
2. **File → Open SQL Script...** → open `database/01_create_database.sql` → click the **lightning icon** (Execute all).
3. Repeat for `02_create_tables.sql`, `03_views.sql`, `04_procedures_functions.sql`, `05_triggers.sql`, `06_insert_sample_data.sql` **in this order**.

The last script prints a table with row counts for all 18 tables.

## Step 11 — Install backend dependencies

In terminal 1:

```bash
cd backend
npm install
```

Expected (last lines; numbers may differ):

```
added 1xx packages, and audited 1xx packages in 10s
found 0 vulnerabilities
```

## Step 12 — Install frontend dependencies

Open terminal 2 (**+** button):

```bash
cd frontend
npm install
```

Expected: `added ... packages` with no errors.

## Step 13 — Create the environment files

Environment files hold settings and passwords. They are **never** uploaded to GitHub (`.gitignore` blocks them).

**Backend** (terminal 1, inside `backend`):

```bash
copy .env.example .env
```

(Git Bash / Linux / macOS: `cp .env.example .env`)

**Frontend** (terminal 2, inside `frontend`):

```bash
copy .env.example .env
```

The frontend `.env` already contains the correct local value:

```
VITE_API_URL=http://localhost:5000/api
```

## Step 14 — Configure MySQL credentials

Open `backend/.env` in VS Code and edit it:

```ini
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=the_root_password_you_chose_in_step_4
DB_NAME=smartcare_hospital_db

DB_SSL=false
DB_SSL_CA=
DB_SSL_REJECT_UNAUTHORIZED=true

JWT_SECRET=put_a_long_random_text_here
JWT_EXPIRES_IN=8h

CORS_ORIGIN=http://localhost:5173
```

Create a strong `JWT_SECRET` with this command and paste the output:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Save the file (**Ctrl + S**).

> Better practice: instead of `root`, create a dedicated user `smartcare_app` (see the Workbench guide, section 9).

## Step 15 — Check the database connection

In terminal 1 (inside `backend`):

```bash
npm run check-db
```

Expected:

```
Connected to MySQL database "smartcare_hospital_db". Tables found: 18 (expected 18)
```

## Step 16 — Start the backend

In terminal 1:

```bash
npm run dev
```

(`npm run dev` restarts automatically when you change code. `npm start` runs without auto-restart.)

Expected:

```
SmartCare API running on http://localhost:5000
Connected to MySQL database "smartcare_hospital_db"
```

Leave this terminal running. Test in your browser:

- http://localhost:5000/api/health → `{"status":"ok", ...}`
- http://localhost:5000/api/health/db → `{"status":"ok","database":"connected"}`

## Step 17 — Start the frontend

In terminal 2 (inside `frontend`):

```bash
npm run dev
```

Expected:

```
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

Open http://localhost:5173 in Chrome or Edge.

## Step 18 — Test the complete application

Log in with a demo account (password for all: **Password@123**):

| Username | Role |
|---|---|
| `admin` | Administrator (everything) |
| `reception` | Receptionist |
| `dr.ahmed`, `dr.fatima` | Doctors |
| `nurse.nadia`, `lab.kashif` | Medical staff |
| `patient.ali`, `patient.hira` | Patients (see only their own data) |

Quick test checklist:

1. Log in as `admin` → the dashboard shows numbers (12 patients, rooms, revenue...).
2. **Patients** → **+ Add New** → save a new patient → green success message.
3. Try adding the **same** patient again → red error "This patient is already registered".
4. **Appointments** → book Dr. Fatima Noor for tomorrow at 10:00 → error "The doctor already has an appointment at this date and time" (sample data already uses that slot).
5. **Billing** → **Details** on a bill → items and payments are shown.
6. **Payments** → try paying more than the balance → error "Payment amount exceeds the outstanding balance".
7. Log out, log in as `patient.ali` → only Ali Hassan's own data is visible.

## Step 19 — Run the automated tests (optional but recommended)

In a terminal inside `backend` (stop the server first with **Ctrl + C**, or use a third terminal):

```bash
npm test
```

Expected: `ℹ pass 25` and `ℹ fail 0` (these tests do not need the database).

To also run the **integration tests** against MySQL:

PowerShell:
```powershell
$env:RUN_DB_TESTS="true"; npm test
```

Command Prompt:
```bat
set "RUN_DB_TESTS=true" && npm test
```

Expected: `ℹ pass 48` and `ℹ fail 0`.

> Note: the integration tests **add** a test patient, appointment, bill and payments.
> To get clean sample data again, run `database/00_reset_database.sql` and then 01 → 06 again.

## Step 20 — Build the frontend for production (optional)

```bash
cd frontend
npm run build
```

Expected: `✓ built in ...` and a new `frontend/dist/` folder. (Vercel does this automatically during deployment.)

---

### Daily routine (after the first setup)

1. Make sure MySQL is running (it starts with Windows by default).
2. Terminal 1: `cd backend` → `npm run dev`
3. Terminal 2: `cd frontend` → `npm run dev`
4. Open http://localhost:5173
