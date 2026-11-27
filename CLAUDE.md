# claude-workflow

Public, sanitized copy of how I work with Claude Code: my global instructions, my personal skills and the showcase starter. Docs and scripts, with no build or deploy. Proprietary and view only (see `LICENSE`).

- Repo: https://github.com/MiloshMilinkov/claude-workflow (public, view-only licence)

## Where each file comes from

| Here | Source of truth |
|---|---|
| `global/CLAUDE.md` | `~/.claude/CLAUDE.md` |
| `global/settings.json` | `~/.claude/settings.json` (only `permissions` and `hooks`) |
| `global/hooks/` | `~/.claude/hooks/` |
| `global/githooks/` | `~/.githooks/` |
| `global/gitignore` | `~/.config/git/ignore` |
| `skills/<name>/` | `~/.claude/skills/<name>/` (every file) |
| `starters/showcase-starter/STARTER.md`, `CLAUDE.md` | `D:\Projects\_showcase-starter\` |

The list itself lives in `scripts/mirror.json`; `scripts/sync.sh` and the reminder hook both read it, so a new mirrored path goes there and in this table.

`README.md`, `docs/`, `examples/`, `scripts/` and `tests/` are written here and have no other source.

## Tests

`npm test` (`node --test tests/*.test.js`, no dependencies) tests the guardrails hook; CI runs it on every push through the shared `node-ci.yml`. The tests load the copy in `global/hooks/`, so after changing `~/.claude/hooks/guardrails.js`, run `sync.sh` first. That hook is live in every session: a Bash command that merely contains text like `cat .env` is blocked, so put test inputs in files, not in the command.

## Syncing a change

1. `bash scripts/sync.sh` copies every source above, replaces personal details with placeholders (`{{OWNER_NAME}}`, `{{OWNER_EMAIL}}`, `{{COUNTRY}}`, `{{WORKERS_SUBDOMAIN}}`, `{{HOME}}`, `{{WORKFLOW_REPO}}` for this repo's own path) and fails if anything personal is left. `--check` only reports whether the copies are out of date.
2. Read the diff. A new kind of personal detail needs a new substitution and leak pattern in the script, not a hand edit of the copy.
3. When a rule was added or changed, update `docs/why-these-rules.md`. When a file was added, update the table in `README.md`.
4. Commit as `docs: sync <what> from ~/.claude`. Push only when asked.

Never copy anything else from `~/.claude` (credentials, plugins, `projects/`, memory, sessions, or any other `settings.json` key).

## New machine

`bash scripts/bootstrap.sh --dry-run`, then without the flag. It fills the placeholders from `scripts/sync.local.json`, merges only `permissions` and `hooks` into an existing `settings.json`, keeps a `.bak` of every file it replaces, sets `core.hooksPath` and installs gitleaks. Never run it on the main machine: the public copy is generic in a few lines, so it would overwrite those.

## Style

Plain, short sentences in the first person, the same voice as the README. Links to other repos are full GitHub URLs on `main`. Never invent history: every claim in `examples/` must link to a real file or commit.
