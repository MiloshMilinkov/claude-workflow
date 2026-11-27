---
name: hardening-new-repos
description: Use when starting, scaffolding or initializing a new project or git repository, when creating or pushing a new GitHub repo, when a repo is about to be made public, or when the user asks to protect, license, copyright-lock or secure a repo ("all rights reserved", "view only", "not open source", "nobody can copy this", "make it public safely").
---

# Hardening New Repos

## Overview

Every project {{OWNER_NAME}} starts is **proprietary by default**: public for viewing at most, never open source, never reusable without written permission. This skill adds the legal files, the metadata and the GitHub protections in one pass, adapted to the project's stack.

Default owner: **{{OWNER_NAME}}** · contact `{{OWNER_EMAIL}}` · governing law **{{COUNTRY}}**. Use these unless the user says otherwise. Write the owner's legal name exactly as given, diacritics included, never a spelling copied from the git or GitHub username.

If the user explicitly wants an open-source license for this project, skip the legal part (steps 2–3) and still do steps 1, 4–6.

## Steps

Track each step as a task. Adapt every file to the actual repo: real project name, real entry files, real secret files, real stack.

### 1. Secrets check (before anything is pushed or made public)

- `.gitignore` covers: `.env*` (except `.env.example`), `.dev.vars`, `*.pem`, `*.key`, `*.p12`, `credentials*.json`, `service-account*.json`, `node_modules/`, `dist/`, `.wrangler/`, `__pycache__/`, `.venv/`.
- Scan the full history and the working tree with gitleaks: `gitleaks git . --redact --no-banner` and `gitleaks dir . --redact --no-banner`. Read every hit; dummy example values are fine. (The global pre-commit hook already blocks new secrets; this catches old ones.)
- Secret-bearing config needs a committed example with dummy values (`.env.example`, `.dev.vars.example`) and the real one gitignored.
- A real secret found in history: **stop**, tell the user, have them rotate it. Rewriting history is their call, not yours.

### 2. Legal files

Fill the templates in this folder (replace every `{{…}}`; delete optional clauses that don't apply):

| File | Template | Notes |
|---|---|---|
| `LICENSE` | `templates/LICENSE.txt` | Keep the client-content clause only when the site/app is for a client (law office, shop…) and name the client |
| `SECURITY.md` | `templates/SECURITY.md` | Point "admin area" lines at the project's real admin/API paths, or drop them |
| `README.md` | `templates/readme-snippets.md` | Notice at the very top, License section at the very bottom. Create a README if none exists |

### 3. Metadata and headers

- Copyright header (from `templates/readme-snippets.md`) at the top of the main entry files only: e.g. `src/main.ts`, `worker/index.ts`, `app.py`, `main.go`. Two to four files, not every file.
- Package manifest:
  - `package.json`: `"license": "UNLICENSED"`, `"private": true`, `"author": "{{OWNER_NAME}} <{{OWNER_EMAIL}}>"`
  - `pyproject.toml`: `license = { text = "Proprietary" }`, classifier `"License :: Other/Proprietary License"`, `authors = [{ name = "{{OWNER_NAME}}", email = "{{OWNER_EMAIL}}" }]`
  - `Cargo.toml`: `license-file = "LICENSE"`, `publish = false`, `authors`
  - Others: the stack's equivalent "not licensed / do not publish" field.
- Edit JSON/TOML with the Edit tool, not an interactive script (scripts that prompt for input hang).

### 4. CI and commit

If the repo has a build, typecheck or test script, add `.github/workflows/ci.yml` calling the shared workflows in `MiloshMilinkov/.github` (copy the caller from its README), plus a CI badge under the README title.

One commit: `chore: add proprietary license, security policy and repo hardening`. Push only if the user asked to push or the session is already pushing this repo.

### 5. GitHub protections

Do this when the repo exists on GitHub. Ask first if the user hasn't asked for GitHub changes this session. **Never change visibility (private ↔ public) unless the user explicitly says so.**

Full commands and browser fallbacks: `github-settings.md`. Turn on:

1. Private vulnerability reporting (SECURITY.md links to it)
2. Secret scanning + push protection
3. Dependabot alerts, plus Dependabot security updates (fix PRs) once the repo has CI
4. Ruleset "Protect main" on the default branch: block force-push and deletion. For client repos with CI, also require the CI checks
5. Wiki and Projects off (leave Issues on unless told otherwise)

Private repos on a free plan can't use some of these (rulesets, secret scanning). Note which ones were skipped and apply them when the repo goes public.

### 6. Verify and report

- Re-read each setting after the page reloads; toggles in GitHub settings often don't stick on the first click.
- If public: view the repo signed out (or `curl` the raw URLs) and confirm LICENSE and the README notice show and no secret files are there. GitHub labelling the license "Other" is expected.
- Report in plain words: what was added, which protections are on, which were skipped and why, and these limits:
  - A license is a legal deterrent, not a lock: public code can still be read, cloned and forked (forking can't be disabled). It gives grounds for DMCA takedowns and legal action.
  - For anything with real money at stake, have a lawyer review the LICENSE.

## Common mistakes

| Mistake | Fix |
|---|---|
| Making the repo public before the secrets check | Step 1 always runs first |
| Name spelled like the git username | Use {{OWNER_NAME}} exactly in every notice |
| Generic template left with `{{PROJECT}}` or the law-office clause in an unrelated project | Grep for `{{` before committing; drop clauses that don't apply |
| Header added to every source file | Entry files only |
| Claiming a setting is on because the click happened | Reload and check, or read it back with `gh api` |
