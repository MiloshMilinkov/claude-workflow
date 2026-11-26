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
- When you change any of those, update its copy in claude-workflow in the same session, following that repo's `CLAUDE.md`: personal details become placeholders. Commit it, and push only when I ask.

## Superpowers plugin

- Use the superpowers process skills (brainstorming, writing-plans, executing-plans, subagent-driven-development, test-driven-development, using-git-worktrees, requesting-code-review, finishing-a-development-branch, dispatching-parallel-agents) only for multi-step feature work in real apps (backend, business logic, tests) or when I ask for them by name. For showcase sites, small edits, questions, docs, config and deploys, work directly. `systematic-debugging` is still fine for real bugs.
- This overrides the `using-superpowers` instruction to invoke a skill whenever there is even a 1% chance it applies. Other plugins' skills, such as `frontend-design`, are unaffected.

## Showcase sites

- For a new local-business showcase site, start by copying `D:\Projects\_showcase-starter` and follow its `STARTER.md`. Don't open the sibling showcase projects to copy their setup; the starter already has it. Still choose a new palette, fonts and layout for each brief.

## Checking UI in the browser

- Check text, behaviour and layout numbers by reading the page (`get_page_text`, `read_page`, `find`, or a short `javascript_tool` check such as no horizontal scroll or console errors) before reaching for screenshots.
- Take screenshots only to judge visual design or layout, at `scale` 0.6 or lower, or with `zoom` on one region. Aim for one look per viewport per round of changes (desktop and 375px mobile), not one per section.

## Review before commit

- Before committing a non-trivial code change (more than a few lines, or any logic change), run the built-in `simplify` skill on the change, then the built-in `code-review` skill at `low` effort (use `medium` for auth, payments, data handling or security-sensitive code). Fix the confirmed findings, re-run the tests, then commit. Skip this for docs-only, config-only or one-line changes.
- Exception for static showcase sites (plain HTML/CSS/JS with no backend, logins, payments or stored user data, like the `*Showcase` projects and `LovelyBakery` in `D:\Projects`): skip `simplify` and run only `code-review` at `low` effort. Its multiple reviewer agents cost about as much as building the site and mostly find cleanups, not bugs.
