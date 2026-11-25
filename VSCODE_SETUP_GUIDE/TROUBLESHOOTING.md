# Troubleshooting — Local Setup (Windows)

Find the error message you see, then follow the fix.

---

### `'node' is not recognized as an internal or external command`
Node.js is not installed or the terminal was opened before installing.
1. Install Node.js LTS from https://nodejs.org.
2. **Close VS Code completely** and open it again (so the terminal reloads PATH).
3. Run `node -v`.

### `'git' is not recognized ...`
Same as above — install Git, then restart VS Code.

### `npm ERR! code ENOENT ... package.json`
You ran `npm install` in the wrong folder. Go into `backend` or `frontend` first:
```bash
cd backend
npm install
```
Check where you are with `cd` (Command Prompt) or `pwd` (PowerShell).

### PowerShell: `running scripts is disabled on this system` (npm.ps1)
Run this once in PowerShell, then reopen the terminal:
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
Or switch the VS Code terminal to **Command Prompt** (dropdown next to the **+** button).

### `ERROR: JWT_SECRET is missing. Copy .env.example to .env ...`
The backend `.env` file does not exist or has no `JWT_SECRET`.
```bash
cd backend
copy .env.example .env
```
Then open `.env` and set `JWT_SECRET` to a long random text.

### `Could not connect to MySQL: ECONNREFUSED`
MySQL Server is not running.
1. Press **Windows key**, type **Services**, open it.
2. Find **MySQL80** → right-click → **Start**.
3. Run `npm run check-db` again.

### `ER_ACCESS_DENIED_ERROR: Access denied for user 'root'@'localhost'`
Wrong username or password in `backend/.env`.
- Check `DB_USER` and `DB_PASSWORD`. Test the same password in MySQL Workbench.
- No quotes or spaces around the value: `DB_PASSWORD=MyPass123`.

### `ER_BAD_DB_ERROR: Unknown database 'smartcare_hospital_db'`
The SQL scripts were not run. Run `database/01` to `06` in MySQL Workbench (see MYSQL_WORKBENCH_GUIDE).

### `Tables found: 0 (expected 18)` or fewer than 18
Some scripts failed or were skipped. Run `database/00_reset_database.sql`, then 01 → 06 again in order, each with the **lightning icon** (Execute all).

### MySQL port 3306 already in use / wrong MySQL answers
Another database (often **XAMPP's MariaDB**) uses port 3306.
- Stop MySQL in the XAMPP control panel, or
- Run MySQL80 on another port (e.g. 3307) and set `DB_PORT=3307` in `.env`.

### `Error: listen EADDRINUSE: address already in use :::5000`
Port 5000 is taken (maybe the backend is already running in another terminal).
- Close the other terminal (Ctrl + C), or
- Change `PORT=5001` in `backend/.env` **and** `VITE_API_URL=http://localhost:5001/api` in `frontend/.env`, then restart both.

### Port 5173 is in use
Vite will try 5174 automatically. If the frontend runs on a different port, add it to `CORS_ORIGIN`
in `backend/.env`, for example `CORS_ORIGIN=http://localhost:5173,http://localhost:5174`, and restart the backend.

### Login page says "Cannot reach the server. Please check that the backend is running."
- The backend terminal must show `SmartCare API running on http://localhost:5000`.
- Check `frontend/.env` has `VITE_API_URL=http://localhost:5000/api`.
- After changing `frontend/.env`, **stop and restart** `npm run dev` (Vite reads it only at start).

### Browser console: `blocked by CORS policy`
The frontend address is not in `CORS_ORIGIN` in `backend/.env`. It must match exactly
(e.g. `http://localhost:5173`, no trailing `/`). Restart the backend after editing.

### Login: "Invalid username or password" with demo accounts
- Password is `Password@123` (capital P, `@`).
- Make sure `06_insert_sample_data.sql` was run.

### "Your session has expired. Please log in again"
The login token expired (`JWT_EXPIRES_IN=8h`) or `JWT_SECRET` changed. Just log in again.

### Integration tests fail with "login failed for admin"
The sample data is missing or was changed. Reset: run `00_reset_database.sql`, then 01 → 06.

### `npm install` shows `vulnerabilities` warnings
These are warnings about dependencies, not errors. The app still runs. Do not run `npm audit fix --force` (it can upgrade packages to incompatible versions).

### Changes to code do not appear
- Backend: use `npm run dev` (auto restart). With `npm start` you must stop (Ctrl + C) and start again.
- Frontend: Vite updates automatically; if not, refresh the browser (Ctrl + F5).
