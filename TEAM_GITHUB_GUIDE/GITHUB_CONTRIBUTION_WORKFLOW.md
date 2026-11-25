# 8. GitHub Contribution Workflow (the whole process on one page)

```
Leader: create repo ─► push base project (initial commit) ─► invite members
Members: accept invite ─► clone ─► create own branch
Everyone (repeat): pull main ─► work ─► commit ─► push ─► pull request ─► review ─► merge
Finally: fill TEAM_CONTRIBUTIONS.md + CONTRIBUTION_TRACKER.csv with real links
```

## Phase 1 — Setup (day 1)

| Step | Who | Where | Guide |
|---|---|---|---|
| Create GitHub accounts, configure git name/email | Everyone | Browser + VS Code terminal | `HOW_TO_CREATE_GITHUB_REPOSITORY.md` |
| Create repository, push base project, protect `main` | Leader | Browser + VS Code terminal | same |
| Invite members (and instructor if private) | Leader | GitHub Settings → Collaborators | `HOW_TO_ADD_COLLABORATORS.md` |
| Accept invitation | Members | Email / GitHub | same |
| Clone, create `.env`, `npm install`, load DB | Members | VS Code terminal | `HOW_TO_CLONE_PROJECT.md` |
| Fill names/usernames in `TASK_ASSIGNMENT.md` | Leader (via a PR) | VS Code | `TASK_ASSIGNMENT.md` |

## Phase 2 — Daily work loop (each member, on their own computer)

```bash
# 1. start from the newest main
git checkout main
git pull origin main

# 2. go to your branch (create it the first time with -b)
git checkout feature/backend-api
git merge main

# 3. ... edit files, run and test your change ...

# 4. save and upload
git status
git add backend/routes/dashboardRoutes.js backend/services/dashboardService.js
git commit -m "Add revenue-by-month dashboard endpoint"
git push
```

Then on GitHub: **Compare & pull request** → describe what you did and how you tested → request a reviewer.

## Phase 3 — Review and merge

1. A teammate reviews the PR (Files changed → comments → Approve / Request changes).
2. Author fixes requested changes (new commits on the same branch, then `git push`).
3. After approval, merge into `main`.
4. Everyone runs `git checkout main` and `git pull origin main`.

## Phase 4 — Record contributions (before submission)

Each member fills in their own row in `TEAM_CONTRIBUTIONS.md` and `CONTRIBUTION_TRACKER.csv` with **real** branch names, PR links and commit hashes.

Get your commit hashes:

```bash
git log --author="Your Name" --oneline
```

## How the instructor (or you) can check each member's contributions

1. **GitHub → Insights → Contributors** — commits per person over time (only commits merged into `main` are counted, and only if the commit email matches the GitHub account).
2. **Pull requests → Closed** — who opened, reviewed and merged each PR.
3. **Commits history**: repository → **Commits** (or the clock icon) → filter by author.
4. In the terminal:

```bash
git shortlog -sn                    # number of commits per author
git log --author="Member Name" --oneline --stat   # what each person changed
git log --oneline --graph --all     # branch history picture
git blame backend/app.js            # who last changed each line of a file
```

## Golden rules

- One person = one GitHub account = only their own commits.
- No pushing directly to `main`; use pull requests.
- No fake, empty or backdated commits.
- Small commits with clear messages.
- Never commit `.env` files, passwords or `node_modules`.
- Pull `main` before starting work every day.
