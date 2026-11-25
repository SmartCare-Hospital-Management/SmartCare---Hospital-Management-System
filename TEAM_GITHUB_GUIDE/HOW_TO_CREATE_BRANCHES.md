# 4. How to Create Branches

A **branch** is your own copy of the code where you can work without disturbing others. `main` always holds the reviewed, working version.

**Rule:** never work directly on `main`. Each member works on their own feature branch.

**Who:** every member. **Where:** VS Code terminal inside the project folder.

## Suggested branch names

| Member | Module | Branch |
|---|---|---|
| Member 1 | Database & SQL | `feature/database-constraints` |
| Member 2 | Backend API | `feature/backend-api` |
| Member 3 | Frontend pages | `feature/frontend-pages` |
| Member 4 | Billing, integration & testing | `feature/billing-testing` |

Use a new, small branch for each separate task if you like, e.g. `feature/patient-blood-group`, `fix/appointment-time-message`, `docs/testing-report`.

## Create your branch

Always start from the newest `main`:

```bash
git checkout main
git pull origin main
git checkout -b feature/database-constraints
```

Check which branch you are on:

```bash
git branch
```

The current branch has a `*` next to it. VS Code also shows the branch name in the bottom-left corner of the window.

## Switch between branches

```bash
git checkout main
git checkout feature/database-constraints
```

> Commit or stash your changes before switching, otherwise Git may refuse to switch.

## Keep your branch up to date with main

Other members' work gets merged into `main`. Bring it into your branch regularly (at least before creating a pull request):

```bash
git checkout main
git pull origin main
git checkout feature/database-constraints
git merge main
```

If Git reports a conflict, see `HOW_TO_CREATE_PULL_REQUESTS.md` → "Resolving merge conflicts".

## Delete a branch after it is merged (optional)

```bash
git checkout main
git pull origin main
git branch -d feature/database-constraints
```

Next: `HOW_TO_COMMIT_AND_PUSH.md`
