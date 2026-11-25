# 6. How to Create Pull Requests, Review, Merge and Resolve Conflicts

A **pull request (PR)** asks the team: "please review my branch and merge it into `main`". PRs are the clearest record of who did what.

## A. Create a pull request (the member who did the work)

1. Push your branch: `git push` (see previous guide).
2. Open the repository on github.com. A yellow bar says **"feature/... had recent pushes — Compare & pull request"**. Click it.
   (Or: **Pull requests → New pull request**, base: `main`, compare: your branch.)
3. Title: short summary, e.g. `Add database constraints for payments and bills`.
4. Description — use this template:

```markdown
## What I did
- Added CHECK constraint ...
- Added test case ... to database/08_test_cases.sql

## Files changed
- database/02_create_tables.sql
- database/08_test_cases.sql

## How I tested it
- Ran 01–06 in MySQL Workbench on a fresh database
- Ran 08_test_cases.sql: all tests PASS

## Screenshots (if UI change)
```

5. On the right, under **Reviewers**, select one teammate.
6. Click **Create pull request**.

## B. Review a pull request (another member)

1. Open **Pull requests** → click the PR.
2. Open the **Files changed** tab and read the changes.
3. Optionally test it locally:

```bash
git fetch origin
git checkout feature/database-constraints
```

4. Click **Review changes** → write a comment → choose **Approve** or **Request changes** → **Submit review**.

Reviewing is real, visible contribution — do it carefully and leave useful comments.

## C. Merge the pull request (leader, or the author after approval)

1. If GitHub shows **"This branch has no conflicts with the base branch"**, click **Merge pull request** → **Confirm merge**.
2. Click **Delete branch** (optional).
3. Everyone then updates their local main:

```bash
git checkout main
git pull origin main
```

## D. Resolving merge conflicts

A conflict happens when two branches changed the **same lines** of the same file.

### Concrete example

Member 3 and Member 4 both edited the subtitle in `frontend/src/pages/PatientsPage.jsx`. Member 3's PR was merged first. Member 4 now updates their branch:

```bash
git checkout main
git pull origin main
git checkout feature/billing-testing
git merge main
```

Git prints:

```
CONFLICT (content): Merge conflict in frontend/src/pages/PatientsPage.jsx
Automatic merge failed; fix conflicts and then commit the result.
```

Open the file in VS Code. You will see:

```text
<<<<<<< HEAD
      subtitle="Registered patients. Duplicate registrations are blocked."
=======
      subtitle="All registered patients. Use search to find a patient quickly."
>>>>>>> main
```

- Between `<<<<<<< HEAD` and `=======` is **your** version.
- Between `=======` and `>>>>>>> main` is the version **already in main**.

VS Code shows buttons above it: **Accept Current Change**, **Accept Incoming Change**, **Accept Both Changes**. Or edit by hand to the final text you both agree on, and delete all three marker lines:

```jsx
      subtitle="All registered patients. Duplicate registrations are blocked."
```

Then save the file and finish the merge:

```bash
git add frontend/src/pages/PatientsPage.jsx
git commit -m "Merge main into feature/billing-testing and resolve PatientsPage subtitle conflict"
git push
```

The PR on GitHub updates automatically and shows "no conflicts".

### Tips to avoid conflicts
- Each member works mainly in their own files (see `TEAM_MEMBER_RESPONSIBILITIES.md`).
- Pull `main` into your branch often.
- Keep PRs small and merge them quickly.
- Talk to each other before editing a file that "belongs" to someone else.

If unsure, run `git merge --abort` to cancel the merge and ask the team for help.
