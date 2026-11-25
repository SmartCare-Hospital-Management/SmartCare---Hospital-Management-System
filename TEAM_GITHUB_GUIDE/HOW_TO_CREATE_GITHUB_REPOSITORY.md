# 1. How to Create the GitHub Repository

**Who does this:** the **Project Leader only** (one person).
**Where:** github.com in the browser, then the **VS Code terminal** opened inside the project folder `SmartCare-Hospital-Management-System`.

---

## Step 1 — Every member creates a GitHub account (all members)

1. Go to https://github.com and click **Sign up**.
2. Use your real name or a recognisable username (your instructor must know which account is yours).
3. Verify your email address.
4. Send your GitHub **username** to the project leader.

## Step 2 — Install and configure Git (all members, once per computer)

Download Git for Windows from https://git-scm.com/download/win and install with default options.
Then open **VS Code → Terminal → New Terminal** and run (use YOUR own name and the email of YOUR GitHub account):

```bash
git --version
git config --global user.name "Your Full Name"
git config --global user.email "your-github-email@example.com"
git config --global init.defaultBranch main
```

> The email must match your GitHub account email. Otherwise GitHub cannot link your commits to your profile and your contributions will not show.

## Step 3 — Create the empty repository on GitHub (leader)

1. Log in to GitHub → click **+** (top right) → **New repository**.
2. Repository name: `SmartCare-Hospital-Management-System`
3. Description: `DBMS Lab Project - Hospital Management System (React, Node.js, Express, MySQL)`
4. **Public or Private?**
   - Choose **Private** if your university / instructor says projects must not be visible to other students.
   - Choose **Public** if your instructor asked for a public link.
   - If Private, the instructor must be added as a collaborator (see `HOW_TO_ADD_COLLABORATORS.md`) so they can inspect commits.
5. **Do NOT** tick "Add a README", "Add .gitignore" or "Choose a license" — the project already has these files. Ticking them causes a conflict on the first push.
6. Click **Create repository**. Copy the URL shown, e.g. `https://github.com/LEADER_USERNAME/SmartCare-Hospital-Management-System.git`

## Step 4 — Push the base project (leader)

1. Extract the project ZIP, e.g. to `C:\Projects\SmartCare-Hospital-Management-System`.
2. In VS Code: **File → Open Folder…** → select that folder.
3. Open **Terminal → New Terminal** (it opens inside the project folder).
4. Check that secrets are NOT included. There must be no `.env` files (only `.env.example`) and no `node_modules` folders. The `.gitignore` file already ignores them.

```bash
git init
git status
```

`git status` must NOT list `backend/.env`, `frontend/.env` or any `node_modules/` folder. If it does, stop and check `.gitignore`.

```bash
git add .
git commit -m "Initial commit: SmartCare base project (generated starter code, database scripts and documentation)"
git branch -M main
git remote add origin https://github.com/LEADER_USERNAME/SmartCare-Hospital-Management-System.git
git push -u origin main
```

The first push opens a browser window asking you to sign in to GitHub — sign in and approve.

Refresh the repository page on GitHub: you should see `backend/`, `frontend/`, `database/`, `documentation/` and the other folders.

## Step 5 — Be honest about the initial commit (leader)

The base project was generated as a starter. Write this clearly in `TEAM_CONTRIBUTIONS.md` (section "Initial commit"), for example:

> The initial commit contains the generated starter project pushed by [Leader Name]. All later commits are the individual work of each member, done from their own GitHub accounts.

This protects the team: the instructor can see exactly what was starter code and what each member did afterwards.

## Step 6 — Protect the `main` branch (leader, recommended)

GitHub → repository → **Settings → Branches → Add branch protection rule** (or **Rules → Rulesets** on newer GitHub):

- Branch name pattern: `main`
- Tick **Require a pull request before merging**
- (Optional) **Require approvals: 1**

Now nobody can push directly to `main`; all work arrives through pull requests, which makes every member's work easy to review.

> Branch protection on **private** repositories may require a paid plan for some account types. If the option is not available, simply agree as a team: "nobody pushes directly to main".

Next: `HOW_TO_ADD_COLLABORATORS.md`
