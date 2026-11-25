# 9. Common GitHub Errors and Fixes

### `'git' is not recognized as an internal or external command`
Git is not installed or VS Code was open during installation. Install Git from https://git-scm.com/download/win, then **close and reopen VS Code**.

### `Author identity unknown ... Please tell me who you are`
```bash
git config --global user.name "Your Full Name"
git config --global user.email "your-github-email@example.com"
```

### My commits don't show on my GitHub profile / Insights
- The commit email is not the email of your GitHub account. Check with `git config user.email`. Fix it for future commits with the command above (or add that email in GitHub → Settings → Emails).
- Insights → Contributors only counts commits merged into `main`. Make sure your PR was merged.

### `remote: Permission to ... denied` / `403`
- You have not accepted the collaborator invitation, or you are logged in with a different GitHub account.
- Windows: open **Credential Manager → Windows Credentials**, remove the `git:https://github.com` entry, push again and sign in with the correct account.

### `fatal: not a git repository`
Your terminal is not inside the project folder. Run `cd C:\Projects\SmartCare-Hospital-Management-System` (or open that folder in VS Code).

### `error: failed to push some refs ... Updates were rejected because the remote contains work that you do not have`
Someone pushed to the same branch first. Run:
```bash
git pull origin <your-branch-name>
git push
```
(For the very first push by the leader this happens if README/.gitignore was ticked when creating the repo: run `git pull origin main --allow-unrelated-histories`, resolve conflicts, commit, push.)

### `fatal: remote origin already exists`
```bash
git remote set-url origin https://github.com/LEADER_USERNAME/SmartCare-Hospital-Management-System.git
```

### `error: Your local changes would be overwritten by checkout`
Commit your changes first, or temporarily store them:
```bash
git stash
git checkout main
git checkout feature/your-branch
git stash pop
```

### `CONFLICT (content): Merge conflict in ...`
See `HOW_TO_CREATE_PULL_REQUESTS.md` → "Resolving merge conflicts". To cancel: `git merge --abort`.

### I accidentally committed `.env` (a password)
1. Remove it from Git but keep the file locally:
```bash
git rm --cached backend/.env
git commit -m "Stop tracking backend .env file"
git push
```
2. **Change that password immediately** (MySQL / hosted DB / JWT secret) — it is still visible in the history.
3. Check `.gitignore` contains `.env`.

### I accidentally committed `node_modules`
```bash
git rm -r --cached backend/node_modules frontend/node_modules
git commit -m "Remove node_modules from repository"
git push
```

### I committed on `main` instead of my branch (not pushed yet)
```bash
git branch feature/my-work      # save the commit on a new branch
git reset --hard origin/main    # put local main back to GitHub's version
git checkout feature/my-work
```

### Push asks for a password and rejects it
GitHub no longer accepts account passwords on the command line. Let the browser sign-in window appear (Git Credential Manager), or create a **Personal Access Token** (GitHub → Settings → Developer settings → Tokens) and use it as the password.

### `LF will be replaced by CRLF` warning
Only a line-ending warning on Windows. It is safe to ignore.

### The PR shows "This branch has conflicts that must be resolved"
Update your branch with main locally (`git checkout main`, `git pull origin main`, `git checkout your-branch`, `git merge main`), resolve, commit and push.
