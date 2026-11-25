# Contributing to SmartCare HMS

Thank you for contributing! This is a university team project, so these rules keep the work clean and every member's contribution honest and visible.

## 1. Workflow

1. Update main: `git checkout main` then `git pull origin main`
2. Work on your own branch: `git checkout -b feature/short-description` (or your assigned branch)
3. Make small commits with clear messages
4. Push: `git push -u origin feature/short-description`
5. Open a pull request into `main`, describe what you did and how you tested it
6. Get at least one review from a teammate, then merge

Full step-by-step guides: `TEAM_GITHUB_GUIDE/`.

## 2. Branch names

`feature/...` new work · `fix/...` bug fix · `docs/...` documentation · `test/...` tests

Examples: `feature/database-constraints`, `feature/backend-api`, `feature/frontend-pages`, `feature/billing-testing`.

## 3. Commit messages

Present tense, one clear line: `Add overpayment test case`, `Fix appointment time validation message`.

## 4. Honesty rules

- Commit only your own work, from your own GitHub account.
- No backdated, fake, empty or "padding" commits.
- Never commit another member's work for them.
- Credit pair-programming partners with a `Co-authored-by:` line.

## 5. Never commit

- `.env` files (passwords, JWT secrets, database credentials) — only `.env.example`
- `node_modules/`, `dist/`, log files

## 6. Before opening a pull request

- Backend changed → run `npm test` in `backend/`
- Frontend changed → run `npm run build` in `frontend/` and check the page in the browser
- SQL changed → run the scripts on a fresh database (00 then 01–06) and run `08_test_cases.sql`
- Documentation updated if behaviour changed

## 7. Code style

- Keep the existing folder structure (`routes` → `controllers` → `services`)
- Always use parameterized SQL (`?` placeholders) — never build SQL from user input
- Validate input in the backend (`utils/validationSchemas.js`) and, where useful, in the frontend
- Write comments that explain *why*, in simple English
