#!/usr/bin/env bash
# Rebuild my Claude Code setup on a new machine from this repo (the reverse of sync.sh):
# global CLAUDE.md, skills, settings guardrails, Claude hooks, git hooks, global gitignore,
# gitleaks and core.hooksPath.
#   bash scripts/bootstrap.sh            install; anything replaced is kept as <file>.bak
#   bash scripts/bootstrap.sh --dry-run  only list what would change
# Needs scripts/sync.local.json with your personal values (format: see scripts/sync.sh).
# The public copy is generic in a few lines (owner line, country wording), so a restore is
# close to the original, not byte-identical. Not restored: _showcase-starter, plugins, logins.
set -euo pipefail
case "${1:-}" in ""|--dry-run) ;; *) echo "usage: bash scripts/bootstrap.sh [--dry-run]" >&2; exit 2;; esac
cd "$(dirname "$0")/.."
DRY="${1:-}"
run() { if [ "$DRY" = --dry-run ]; then echo "would run: $*"; else "$@"; fi; }
have_gitleaks() { command -v gitleaks >/dev/null 2>&1 || ls "${LOCALAPPDATA:-/nonexistent}"/Microsoft/WinGet/Packages/Gitleaks.Gitleaks_*/gitleaks.exe >/dev/null 2>&1; }
python - "$DRY" <<'PY'
import json, os, shutil, sys
from pathlib import Path

dry = sys.argv[1] == "--dry-run"
home = Path(os.environ.get("USERPROFILE") or os.environ["HOME"])
repo = Path.cwd()
cfg = repo / "scripts/sync.local.json"
if not cfg.exists():
    sys.exit("missing scripts/sync.local.json (see the comment in scripts/sync.sh)")
me = json.loads(cfg.read_text(encoding="utf-8"))
fill = {"{{WORKFLOW_REPO}}": str(repo).replace("\\", "/"),
        "{{HOME}}": str(home).replace("\\", "/"), "{{OWNER_EMAIL}}": me["email"],
        "{{OWNER_NAME}}": me["name"], "{{COUNTRY}}": me["country"],
        "{{WORKERS_SUBDOMAIN}}": me["workers_subdomain"]}

def personal(text):
    for k, v in fill.items():
        text = text.replace(k, v)
    return text

changed = same = 0
for m in json.loads((repo / "scripts/mirror.json").read_text(encoding="utf-8")):
    if not m["src"].startswith("~/"):
        continue  # starter files belong to the _showcase-starter project
    src, target = repo / m["dst"], home / m["src"][2:]
    files = sorted(p for p in src.rglob("*") if p.is_file()) if src.is_dir() else [src]
    for f in files:
        dest = target / f.relative_to(src) if src.is_dir() else target
        old = dest.read_text(encoding="utf-8").replace("\r\n", "\n") if dest.exists() else None
        text = personal(f.read_text(encoding="utf-8"))
        if m.get("keys") and old is not None:  # merge only the published keys, keep the rest
            merged = json.loads(old)
            merged.update({k: v for k, v in json.loads(text).items() if k in m["keys"]})
            text = json.dumps(merged, indent=2, ensure_ascii=False) + "\n"
        if text == old:
            same += 1
            continue
        changed += 1
        print(("would write " if dry else "wrote ") + str(dest))
        if dry:
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        if old is not None:
            shutil.copy2(dest, dest.with_name(dest.name + ".bak"))
        dest.write_text(text, encoding="utf-8", newline="\n")
        if m.get("exec"):
            dest.chmod(0o755)
print(f"{changed} file(s) {'to change' if dry else 'changed'}, {same} already up to date")
PY

hooks="$HOME/.githooks"
command -v cygpath >/dev/null 2>&1 && hooks=$(cygpath -m "$hooks")  # Git for Windows wants C:/...
[ "$(git config --global --get core.hooksPath || true)" = "$hooks" ] || run git config --global core.hooksPath "$hooks"
if have_gitleaks; then echo "gitleaks: installed"
elif command -v winget.exe >/dev/null 2>&1; then run winget.exe install --id Gitleaks.Gitleaks --exact --silent --accept-package-agreements --accept-source-agreements
elif command -v brew >/dev/null 2>&1; then run brew install gitleaks
else echo "Install gitleaks yourself: https://github.com/gitleaks/gitleaks#installing" >&2
fi
