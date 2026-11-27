#!/usr/bin/env bash
# Mirror my Claude Code setup into this repo with personal details swapped for
# placeholders, then fail if anything personal is left.
#   bash scripts/sync.sh           copy, sanitize, leak-check
#   bash scripts/sync.sh --check   only report whether the copies are out of date
# What gets mirrored: scripts/mirror.json ("~/" = home, other paths relative to this repo;
# a directory is mirrored whole; "keys" publishes only those top-level JSON keys).
# Personal values: scripts/sync.local.json (gitignored), shaped like
# {"name": "...", "first_name": "...", "email": "...", "country_long": "the Republic of ...",
#  "country": "...", "workers_subdomain": "...", "extra_leak_patterns": ["..."]}
set -euo pipefail
cd "$(dirname "$0")/.."
python - "${1:-}" <<'PY'
import json, os, re, sys
from pathlib import Path

check = sys.argv[1] == "--check"
home = Path(os.environ.get("USERPROFILE") or os.environ["HOME"])
repo = Path.cwd()
mirror = json.loads((repo / "scripts/mirror.json").read_text(encoding="utf-8"))
cfg = repo / "scripts/sync.local.json"
if not cfg.exists():
    sys.exit("missing scripts/sync.local.json (see the comment in scripts/sync.sh)")
me = json.loads(cfg.read_text(encoding="utf-8"))

# Two source lines are personal by design; publish generic wording instead.
LINE_SUBS = [
    (re.compile(r"(?m)^Default owner:.*$"),
     "Default owner: **{{OWNER_NAME}}** · contact `{{OWNER_EMAIL}}` · governing law **{{COUNTRY}}**. "
     "Use these unless the user says otherwise. Write the owner's legal name exactly as given, "
     "diacritics included, never a spelling copied from the git or GitHub username."),
    (re.compile(r"(?m)^\| Name written as .*$"),
     "| Name spelled like the git username | Use {{OWNER_NAME}} exactly in every notice |"),
]
# This repo's own path, in any letter case (d:/ vs D:/). Replaced before {{HOME}}: it may live under home.
REPO_PATH = re.compile(re.escape(str(repo).replace("\\", "/")), re.I)
LITERAL_SUBS = [  # longest first
    (str(home).replace("\\", "/"), "{{HOME}}"),
    (str(home), "{{HOME}}"),
    (me["email"], "{{OWNER_EMAIL}}"),
    (me["country_long"], "{{COUNTRY}}"),
    (me["country"], "{{COUNTRY}}"),
    (me["name"], "{{OWNER_NAME}}"),
    (me["first_name"], "{{OWNER_NAME}}"),
    (me["workers_subdomain"], "{{WORKERS_SUBDOMAIN}}"),
]
LEAK_TERMS = [t.lower() for t in (me["email"], me["country"], me["first_name"], me["workers_subdomain"],
                                  home.name, "@gmail.com", *me.get("extra_leak_patterns", []))]

def render(src, keys):
    text = src.read_text(encoding="utf-8").replace("\r\n", "\n")
    if keys:
        data = json.loads(text)
        text = json.dumps({k: data[k] for k in keys if k in data}, indent=2, ensure_ascii=False) + "\n"
    text = REPO_PATH.sub("{{WORKFLOW_REPO}}", text)
    for pat, rep in LINE_SUBS:
        text = pat.sub(rep, text)
    for old, new in LITERAL_SUBS:
        text = text.replace(old, new)
    return text

rendered, roots = {}, []  # repo-relative path -> sanitized text; mirrored destinations
for m in mirror:
    src = home / m["src"][2:] if m["src"].startswith("~/") else (repo / m["src"]).resolve()
    dst = Path(m["dst"]); roots.append(dst)
    files = sorted(p for p in src.rglob("*") if p.is_file()) if src.is_dir() else [src]
    for f in files:
        rendered[dst / f.relative_to(src) if src.is_dir() else dst] = render(f, m.get("keys"))

leaks = [f"{rel}:{n}: {line.strip()}" for rel, text in rendered.items()
         for n, line in enumerate(text.splitlines(), 1) if any(t in line.lower() for t in LEAK_TERMS)]
if leaks:
    sys.exit("LEAK: personal details survived sanitizing:\n  " + "\n  ".join(leaks))

existing = {p.relative_to(repo) for d in roots
            for p in ([repo / d] if (repo / d).is_file() else (repo / d).rglob("*")) if p.is_file()}
stale = sorted(existing - rendered.keys())
changed = [rel for rel, text in rendered.items()
           if not (repo / rel).is_file() or (repo / rel).read_bytes() != text.encode("utf-8")]

if check:
    todo = [str(p) for p in changed + stale]
    print("out of date: " + ", ".join(todo) if todo else "claude-workflow is in sync")
    sys.exit(1 if todo else 0)
for rel in changed:
    (repo / rel).parent.mkdir(parents=True, exist_ok=True)
    (repo / rel).write_bytes(rendered[rel].encode("utf-8"))
for rel in stale:
    (repo / rel).unlink()
print(f"updated {len(changed)}, removed {len(stale)}" if changed or stale else "nothing to update")
PY
