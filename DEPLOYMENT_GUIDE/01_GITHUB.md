# Step 1 — GitHub

Render and Vercel deploy directly from GitHub, so the code must be on GitHub first.
Detailed team instructions (collaborators, branches, pull requests) are in `TEAM_GITHUB_GUIDE/`.
This page covers only what deployment needs.

## 1.1 Create the repository (project leader)

1. Log in to https://github.com → **+** (top right) → **New repository**.
2. Name: `SmartCare-Hospital-Management-System`.
3. Visibility: **Public** or **Private** (follow your university's rule; both work with Render and Vercel).
4. Do **not** add a README, .gitignore or license (the project already has them).
5. Click **Create repository** and copy the URL, e.g. `https://github.com/<leader>/SmartCare-Hospital-Management-System.git`.

## 1.2 Push the project (project leader, in VS Code terminal at the project root)

```bash
git init
git add .
git status
```

**Check the `git status` list:** there must be **no** `.env` files and **no** `node_modules` folders.
(`.env.example` files are fine — they contain no real secrets.)

```bash
git commit -m "Initial commit: SmartCare Hospital Management System"
git branch -M main
git remote add origin https://github.com/<leader>/SmartCare-Hospital-Management-System.git
git push -u origin main
```

Expected last line: `branch 'main' set up to track 'origin/main'.`

Refresh the GitHub page — you should see `backend`, `frontend`, `database`, `documentation` and the guide folders.

## 1.3 Branches

- `main` = stable code that is deployed. Render and Vercel redeploy automatically when `main` changes.
- Each member works on their own `feature/...` branch and opens a **Pull Request** into `main`
  (see `TEAM_GITHUB_GUIDE/HOW_TO_CREATE_BRANCHES.md`).

## 1.4 Protect the `main` branch (recommended)

1. Repository → **Settings** → **Branches** (sometimes under "Rules → Rulesets").
2. **Add branch protection rule** (or "Add ruleset") for branch name pattern `main`.
3. Tick **Require a pull request before merging** and **Require approvals: 1**.
4. Save.

Now nobody can push straight to `main`; every change is reviewed in a Pull Request,
which also makes each member's contribution visible to the instructor.

> Branch protection on **private** repositories may require a paid plan on some GitHub accounts.
> If the option is not available, just agree as a team to always use Pull Requests.

## 1.5 Verify contributions

- **Insights → Contributors**: commits per member (only counts commits on `main`).
- **Pull requests → Closed**: who opened and reviewed each PR.
- Commit list: `https://github.com/<leader>/<repo>/commits/main`.

Each member must commit **their own** work from **their own** GitHub account.
