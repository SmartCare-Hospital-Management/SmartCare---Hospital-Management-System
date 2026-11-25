# 3. How to Clone the Project in VS Code

**Who:** every member except the leader (the leader already has the folder).
**Where:** VS Code on your own computer.

Before you start: Git is installed and configured with YOUR name and email (see step 2 of `HOW_TO_CREATE_GITHUB_REPOSITORY.md`).

## Option A — Terminal (recommended)

1. Create a folder for projects, e.g. `C:\Projects`.
2. Open VS Code → **File → Open Folder…** → choose `C:\Projects`.
3. **Terminal → New Terminal**, then:

```bash
git clone https://github.com/LEADER_USERNAME/SmartCare-Hospital-Management-System.git
cd SmartCare-Hospital-Management-System
```

4. **File → Open Folder…** → open `C:\Projects\SmartCare-Hospital-Management-System` so VS Code works inside the project.

## Option B — VS Code button

1. Press `Ctrl+Shift+P` → type **Git: Clone** → Enter.
2. Paste the repository URL → choose `C:\Projects` → **Open** when asked.

## After cloning — set up your own local copy

Secrets are never on GitHub, so every member creates their own `.env` files:

```bash
cd backend
copy .env.example .env
npm install
cd ..\frontend
copy .env.example .env
npm install
cd ..
```

Edit `backend\.env` and put YOUR local MySQL password in `DB_PASSWORD`. Then load the database with MySQL Workbench (see `MYSQL_WORKBENCH_GUIDE/`) and run the app (see `VSCODE_SETUP_GUIDE/`).

## Check that it worked

```bash
git status
git remote -v
git log --oneline -5
```

`git status` should say `On branch main` and `nothing to commit, working tree clean` (your `.env` files are ignored, so they do not appear).

Next: `HOW_TO_CREATE_BRANCHES.md`
