# Global defaults

- My projects are proprietary ("all rights reserved", view only), never open source, unless I say otherwise for a specific project.
- Whenever you start, scaffold or `git init` a new project, create or push a new GitHub repo, or make a repo public, use the `hardening-new-repos` skill.

## Project CLAUDE.md

- When you work in a project that has no `CLAUDE.md` at its root, create one before you finish the first task there, the way `/init` does: read `package.json` scripts, configs and README, then write a short file with the exact install, dev, build, typecheck, test, lint and deploy commands, the stack, the folder layout, and any project rules you found (including ones in an existing `AGENTS.md`). Keep it under ~80 lines. Mention in your reply that you added it.
- When a command, convention or gotcha you discover would save the next session time, add it to that project's `CLAUDE.md`.
- Commit `CLAUDE.md` and `AGENTS.md`; never gitignore them. Notes that must stay private go in `CLAUDE.local.md`.

## Leave a visible trail of how the work was done

My public repos show how I build with AI, so the process has to be readable in the repo, not just claimed.

- Commit specs and plans with the feature they belong to, in the project's `docs/` (the superpowers default `docs/superpowers/specs/` and `docs/superpowers/plans/` is fine). Never gitignore them.
- After the review step (see "Review before commit"), add a short `## Review` section at the end of that plan: what the review found, what was fixed, what was skipped and why, and the test and typecheck result. Facts only, and never secrets or client-private data.
- For work without a plan file, put a one-line review summary in the commit message body instead, for example `Review: code-review low, 2 findings fixed (null check, stale cache); tests pass`.
- In the README of every public project I build with Claude, add a short "How it was built" section just above License. Link the project's `CLAUDE.md`, its `docs/` specs and plans when it has them, and https://github.com/MiloshMilinkov/claude-workflow.

## claude-workflow repo

- `D:\Projects\claude-workflow` is the public, sanitized copy of this file, my personal skills in `~/.claude/skills/` and `_showcase-starter`'s `STARTER.md` and `CLAUDE.md`.
- Also mirrored: the permissions and hooks in `~/.claude/settings.json`, `~/.claude/hooks/`, `~/.githooks/` and `~/.config/git/ignore`.
- When you change any of those, run `bash scripts/sync.sh` in claude-workflow in the same session (a hook reminds you). It copies, swaps personal details for placeholders and fails on a leak. Check the diff, commit, and push only when I ask.
- To check every project against these rules (CLAUDE.md, license, CI, "How it was built", review trail), run `bash scripts/audit.sh` in claude-workflow instead of inspecting repos one by one.

## Work efficiently (fewest tokens for the same result)

- Search before reading: Grep/Glob first, then read only the lines you need. Don't re-read files already in context. Batch independent tool calls in one message.
- For deterministic multi-step work (syncing, bulk edits, checks across repos), write or run a script instead of making many tool calls. When a procedure repeats across sessions, propose turning it into a script or a skill (`skill-creator`), whichever costs fewer tokens to run.
- Use subagents only to keep big search or web output out of the main context, and give them a cheaper model (`haiku` for lookups, `sonnet` for routine work) unless the task needs deep reasoning.
- Keep replies short (`concise-communication`). Link files and quote the one line that matters instead of pasting files or long logs.
- If the same safe, read-only command keeps asking for permission, suggest adding it to the allowlist, or run `fewer-permission-prompts`.
- When the work switches to something unrelated, suggest a fresh session or `/clear`.

## Model and effort

- Real work runs on Opus at `xhigh` effort: features in real apps (backend, business logic, tests), security or safety-critical code (auth, payments, data handling, guardrails, DiskSweep), and debugging after a first fix failed.
- Everything else runs on Sonnet at default effort: showcase sites, docs, config, deploys, small edits, and audits (`scripts/audit.sh`).
- I set the session's model and effort in the app. If they don't fit the work, say so in one line at the start. Sessions you start follow the same split; subagents follow "Work efficiently" above. Never use `max` effort or an ultra review unless I ask.

## Security guardrails (enforced on this machine)

- `~/.claude/settings.json` denies reading secret files (`.env`, `.dev.vars`, keys) and blocks repo deletion, visibility changes, force-push and `--no-verify`. Its PreToolUse hook `~/.claude/hooks/guardrails.js` also blocks shell commands that read secret files, skip git hooks (`git commit -n` too), change `core.hooksPath` or force-push, and asks me before any change to Claude settings or hooks, git hooks or git config. Don't work around these; ask me.
- A global git pre-commit hook (`~/.githooks`, set with `core.hooksPath`) runs gitleaks on every commit and then the repo's own hook. Without gitleaks installed, the commit fails. If it blocks, remove the secret; mark only a confirmed false positive with `gitleaks:allow`.
- `~/.config/git/ignore` is a global gitignore for secrets and local-only files. Still put each project's own entries in its `.gitignore`.

## CI and tests

- Every repo with a build, typecheck or test script gets CI that calls the shared workflows in `MiloshMilinkov/.github` (copy a caller from its README). Add it when creating or hardening a repo.
- Client repos (advokat-vladic, ArizonaLiftsWebSite) require `ci / Check` and `ci / Secret scan (gitleaks)` on `main`, so a direct push to `main` is rejected: work on a branch and open a PR. Repos with CI get Dependabot security-fix PRs; merge them once CI passes.
- A project with a backend, admin area, auth or a database must have `test` and `typecheck` scripts. If they're missing, say so and add them before building new features there.
- Cloudflare Worker projects deploy from CI once the repo has the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets and the variable `DEPLOY_FROM_CI=true`. Until then, deploy with `npm run deploy`.

## Superpowers plugin

- Use the superpowers process skills (brainstorming, writing-plans, executing-plans, subagent-driven-development, test-driven-development, using-git-worktrees, requesting-code-review, finishing-a-development-branch, dispatching-parallel-agents) only for multi-step feature work in real apps (backend, business logic, tests) or when I ask for them by name. For showcase sites, small edits, questions, docs, config and deploys, work directly. `systematic-debugging` is still fine for real bugs.
- This overrides the `using-superpowers` instruction to invoke a skill whenever there is even a 1% chance it applies. Other plugins' skills, such as `frontend-design`, are unaffected.

## Showcase sites

- For a new local-business showcase site, start by copying `D:\Projects\_showcase-starter` and follow its `STARTER.md`. Don't open the sibling showcase projects to copy their setup; the starter already has it. Still choose a new palette, fonts and layout for each brief.

## Checking UI in the browser

- Check text, behaviour and layout numbers by reading the page (`get_page_text`, `read_page`, `find`, or a short `javascript_tool` check such as no horizontal scroll or console errors) before reaching for screenshots.
- Take screenshots only to judge visual design or layout, at `scale` 0.6 or lower, or with `zoom` on one region. Aim for one look per viewport per round of changes (desktop and 375px mobile), not one per section.

## Review before commit

- Before committing a non-trivial code change (more than a few lines, or any logic change), run the built-in `code-review` skill at `low` effort (use `medium` for auth, payments, data handling or security-sensitive code). Fix the confirmed findings, re-run the tests, then commit. Skip this for docs-only, config-only or one-line changes.
- Run the built-in `simplify` skill before `code-review` only for a change of about 300 lines or more in a real app (backend, business logic, tests), never on static showcase sites. It starts 4 agents at about 60k tokens each, and on smaller changes it mostly finds cosmetic cleanups.
