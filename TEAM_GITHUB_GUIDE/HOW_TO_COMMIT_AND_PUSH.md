# 5. How to Commit and Push

**Who:** every member, for their OWN work only. **Where:** VS Code terminal inside the project folder, on your own feature branch.

## The basic cycle

```bash
git status                       # 1. see what you changed
git add database/02_create_tables.sql   # 2. choose files to save
git commit -m "Add blood_group column to patient table"   # 3. save a snapshot
git push -u origin feature/database-constraints           # 4. upload (first time)
```

After the first push of a branch, later pushes are just:

```bash
git push
```

You can add all changed files at once with `git add .` — but run `git status` first and make sure no `.env` file or `node_modules` folder is listed.

## Writing good commit messages

Describe **what** you did, in the present tense, in one line:

Good:
- `Add CHECK constraint for negative medicine price`
- `Implement patient search by phone number in backend`
- `Show loading spinner on appointments page`
- `Add test case for payment exceeding balance`
- `Document payment API endpoints`

Bad:
- `update`, `changes`, `final`, `asdf`, `fixed stuff`

## Make small, frequent commits

Commit each time you finish one small, working piece (e.g. one function, one form, one test). Many small honest commits show your real progress much better than one huge commit at the end.

## Using the VS Code Source Control panel (alternative)

1. Click the **Source Control** icon on the left (or `Ctrl+Shift+G`).
2. Click **+** next to each file to stage it.
3. Type a message in the box and click **Commit**.
4. Click **Sync Changes** / **Publish Branch** to push.

## Rules of honest contribution (very important)

- Commit **only work you actually did**, from **your own GitHub account** on **your own computer**.
- Never commit on behalf of another member, and never let another member commit your work.
- Never change commit dates (no `--date`, no `GIT_COMMITTER_DATE`, no rewriting history to fake timelines).
- Never create empty or meaningless commits just to increase your count.
- If two people worked on something together (pair programming), the person typing commits, and you can credit the partner in the message:

```bash
git commit -m "Add discharge form validation

Co-authored-by: Partner Name <partner-github-email@example.com>"
```

Your instructor can see dates, authors and content of every commit. Honest, small commits are your best evidence.

Next: `HOW_TO_CREATE_PULL_REQUESTS.md`
