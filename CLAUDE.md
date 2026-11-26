# claude-workflow

Public, sanitized copy of how I work with Claude Code: my global instructions, my personal skills and the showcase starter. Docs only, with no build, tests or deploy. Proprietary and view only (see `LICENSE`).

- Repo: https://github.com/MiloshMilinkov/claude-workflow (public, view-only licence)

## Where each file comes from

| Here | Source of truth |
|---|---|
| `global/CLAUDE.md` | `~/.claude/CLAUDE.md` |
| `skills/<name>/` | `~/.claude/skills/<name>/` (every file) |
| `starters/showcase-starter/STARTER.md`, `CLAUDE.md` | `D:\Projects\_showcase-starter\` |

`README.md`, `docs/` and `examples/` are written here and have no other source.

## Syncing a change

1. Copy the changed source files over their copies here.
2. Replace personal details with placeholders:
   - the owner's legal name (full, or the first name alone) → `{{OWNER_NAME}}`
   - the email address → `{{OWNER_EMAIL}}`
   - the governing-law country (`the Republic of Serbia`, `Serbia`) → `{{COUNTRY}}`
   - the workers.dev account subdomain → `{{WORKERS_SUBDOMAIN}}`
   - in `skills/hardening-new-repos/SKILL.md`, keep the generic "Default owner" line already in the copy (the source has a personal spelling note there)
3. Leak check. This must print nothing:
   `grep -rnE "milos300399|@gmail\.com|Serbia|Miloš|Milosh\b" global skills starters`
4. When a rule was added or changed, update `docs/why-these-rules.md`. When a file was added, update the table in `README.md`.
5. Commit as `docs: sync <what> from ~/.claude`. Push only when asked.

Never copy anything else from `~/.claude` (`settings.json`, credentials, plugins, `projects/`, memory, sessions).

## Style

Plain, short sentences in the first person, the same voice as the README. Links to other repos are full GitHub URLs on `main`. Never invent history: every claim in `examples/` must link to a real file or commit.
