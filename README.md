# claude-workflow

> **⚠️ View only — not open source.**
> This code is public for viewing only. Copying, modifying, deploying, redistributing or reusing any part of it (code, design, texts or branding), or using it to train AI models, is not allowed without written permission. See [LICENSE](LICENSE).

How I build software with AI coding agents. This repo has the instructions Claude Code loads in every session, a skill I wrote, the starter I use for showcase sites, and two public projects that show the process from plan to commit.

I build with AI coding agents, and I stay the engineer responsible for every change. So the agent works inside rules I wrote, and each step leaves something in the repo that you can check.

## The loop

1. **Spec.** A real feature starts with a short design doc: the options, a recommendation and the decisions I have to make. Nothing gets built until I choose.
2. **Plan.** A step-by-step plan that I review. Each step is small enough to check on its own.
3. **Build.** One step at a time, with tests first for business logic. Showcase sites and small edits skip the ceremony.
4. **Review before commit.** A non-trivial change gets an AI `code-review` (`medium` effort for auth, payments, data handling and security), and a large change in a real app gets a `simplify` pass first. The confirmed findings get fixed and the tests run again.
5. **Verify.** Code needs passing tests and type checks. UI also needs no console errors and no horizontal scroll, checked in the browser at desktop width and at 375 px mobile. CI runs the same checks on every push, from [shared workflows](https://github.com/MiloshMilinkov/.github).
6. **Record.** Specs, plans and review notes are committed in `docs/`. Anything the next session needs to know goes into the project's `CLAUDE.md`.
7. **Ship safely.** gitleaks blocks secrets on every commit. Before a repo goes public: a gitleaks scan of its full history, a view-only license, and GitHub protections (secret scanning, push protection, a ruleset on `main`).

## What's in here

| Path | What it is |
|---|---|
| [`global/CLAUDE.md`](global/CLAUDE.md) | My global instructions, loaded into every Claude Code session on my machine |
| [`global/settings.json`](global/settings.json) | The guardrails: commands Claude may run without asking, and what it may never do (read secret files, delete repos, change visibility, force-push, skip hooks) |
| [`global/githooks/`](global/githooks/), [`global/gitignore`](global/gitignore) | A global git pre-commit hook that runs gitleaks in every repo, and a global gitignore for secrets |
| [`global/hooks/`](global/hooks/) | Two Claude Code hooks: [`guardrails.js`](global/hooks/guardrails.js) blocks shell commands that read secret files, skip git hooks or force-push, and asks me before a guardrail file changes; `sync-reminder.js` reminds Claude to sync this repo when a mirrored file changes |
| [`tests/`](tests/) | Tests for the guardrails hook: `npm test`, also run in CI on every push |
| [`docs/why-these-rules.md`](docs/why-these-rules.md) | The reason behind each rule |
| [`skills/hardening-new-repos/`](skills/hardening-new-repos/) | A skill I wrote: secrets check, proprietary license, security policy and GitHub protections for a new repo, in one pass |
| [`starters/showcase-starter/`](starters/showcase-starter/) | The checklist and `CLAUDE.md` template every local-business showcase site starts from |
| [`examples/`](examples/) | Two public projects, from plan to commit |
| [`scripts/sync.sh`](scripts/sync.sh), [`mirror.json`](scripts/mirror.json) | Copies my real setup here (the files listed in `mirror.json`), swaps personal details for placeholders and fails if any are left |
| [`scripts/audit.sh`](scripts/audit.sh) | Checks every project against these rules in one command: `CLAUDE.md`, license, CI, "How it was built" and the review trail |
| [`scripts/bootstrap.sh`](scripts/bootstrap.sh) | The reverse: rebuilds the whole setup on a new machine (files, settings guardrails, git hooks, gitleaks), backing up anything it replaces |

Personal details in the copied files are replaced with placeholders such as `{{OWNER_NAME}}` and `{{OWNER_EMAIL}}`.

## Every project carries its own rules

Each repo has a `CLAUDE.md` with its exact commands, folder layout and hard rules, so an agent follows the codebase instead of guessing.

- [DiskSweep](https://github.com/MiloshMilinkov/DiskSweep/blob/main/CLAUDE.md): safety rules for a disk cleaner that must never damage Windows
- [KeepItInCheck](https://github.com/MiloshMilinkov/KeepItInCheck/blob/main/CLAUDE.md): Rust and Tauri system monitor
- [Prime Mover](https://github.com/MiloshMilinkov/PrimeMover/blob/main/CLAUDE.md): 3D anatomy explorer, built step by step
- [Advokatska kancelarija Vladić](https://github.com/MiloshMilinkov/advokat-vladic/blob/main/CLAUDE.md): client site with a server-rendered blog on Cloudflare D1
- [ARIZONALIFTS](https://github.com/MiloshMilinkov/ArizonaLiftsWebSite/blob/main/CLAUDE.md): client site with live social posts
- [Portfolio](https://github.com/MiloshMilinkov/MilosMilinkovPortfolio/blob/main/CLAUDE.md)
- Showcase sites: [Little Fern Coffee](https://github.com/MiloshMilinkov/little-fern-coffee/blob/main/CLAUDE.md), [Mabel's Chair](https://github.com/MiloshMilinkov/mabels-chair/blob/main/CLAUDE.md), [Lovely Layers](https://github.com/MiloshMilinkov/lovely-layers/blob/main/CLAUDE.md)
- [ProjectAnvil](https://github.com/MiloshMilinkov/ProjectAnvil/blob/main/AGENTS.md) uses `AGENTS.md`: it was built with OpenAI Codex.

## Tools

- [Claude Code](https://claude.com/claude-code), mostly in the desktop app
- The [superpowers](https://github.com/obra/superpowers) plugin, for the spec, plan, execute and review process skills
- Claude Code's built-in `simplify` and `code-review` skills
- [gitleaks](https://github.com/gitleaks/gitleaks) and GitHub Actions, with [shared workflows](https://github.com/MiloshMilinkov/.github)
- OpenAI Codex, for ProjectAnvil

## License

Copyright © 2026 Miloš Milinkov. All rights reserved.

This project is proprietary and **not** open source. No licence is granted to use, copy, modify, deploy or distribute it. See [LICENSE](LICENSE) for the full terms. For permission requests, contact milos300399@gmail.com.

Security issues: see [SECURITY.md](SECURITY.md).
