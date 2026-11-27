#!/usr/bin/env bash
# Check every git repo in a projects folder against the global rules: an agent file
# (CLAUDE.md or AGENTS.md), CLAUDE.md under ~80 lines, a LICENSE, CI when there's
# something to build or test, "How it was built" in public READMEs, and the review trail.
# Read-only. Reads each repo's default branch on origin, not the branch checked out.
#   bash scripts/audit.sh [projects-folder] [--offline]
# The folder defaults to the one that holds this repo. --offline skips git fetch and the
# GitHub visibility lookup (needs gh). Exits 1 when any repo has a flag.
set -euo pipefail
cd "$(dirname "$0")/.."
PYTHONIOENCODING=utf-8 python - "$@" <<'PY'
import json, re, shutil, subprocess, sys
from pathlib import Path

offline = "--offline" in sys.argv[1:]
folders = [a for a in sys.argv[1:] if not a.startswith("--")]
root = Path(folders[0]) if folders else Path.cwd().parent
MAX_LINES = 80
CHECKS = ("test", "typecheck", "build", "lint")

def run(*cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return r.stdout.strip() if r.returncode == 0 else None

def git(repo, *args):
    return run("git", "-C", str(repo), *args)

def default_ref(repo):
    head = git(repo, "rev-parse", "--abbrev-ref", "origin/HEAD")
    if head and head != "origin/HEAD":
        return head
    for ref in ("origin/main", "origin/master"):
        if git(repo, "rev-parse", "--verify", "-q", ref):
            return ref
    return "HEAD"  # no remote: the local branch is all there is

visibility = {}  # "owner/name" -> PUBLIC / PRIVATE
def lookup_visibility(owner):
    if offline or not shutil.which("gh") or any(k.startswith(owner + "/") for k in visibility):
        return
    out = run("gh", "repo", "list", owner, "--limit", "300", "--json", "name,visibility")
    for r in json.loads(out or "[]"):
        visibility[f"{owner}/{r['name']}".lower()] = r["visibility"]

rows, flagged = [], 0
for repo in sorted(p for p in root.iterdir() if (p / ".git").exists()):
    if not offline:
        git(repo, "fetch", "-q", "origin")
    ref = default_ref(repo)
    files = set((git(repo, "ls-tree", "-r", "--name-only", ref) or "").splitlines())
    show = lambda path: git(repo, "show", f"{ref}:{path}") if path in files else None

    slug = re.search(r"github\.com[:/]([^/]+)/(.+?)(\.git)?$", git(repo, "remote", "get-url", "origin") or "")
    slug = f"{slug[1]}/{slug[2]}".lower() if slug else None
    if slug:
        lookup_visibility(slug.split("/")[0])
    vis = visibility.get(slug, "?") if slug else "local"

    claude = show("CLAUDE.md")
    lines = len(claude.splitlines()) if claude else 0
    try:
        scripts = set(json.loads(show("package.json") or "{}").get("scripts", {}))
    except json.JSONDecodeError:
        scripts = set()
    checkable = bool(scripts & set(CHECKS)) or any(f.endswith((".sln", ".csproj")) for f in files) or "Cargo.toml" in files
    ci = any(f.startswith(".github/workflows/") for f in files)
    how = "## How it was built" in (show("README.md") or "")
    plans = [f for f in files if re.match(r"docs/.*plans?/.*\.md$", f)]
    reviewed = sum(1 for f in plans if re.search(r"(?m)^## Review\b", show(f) or ""))
    trail = len(re.findall(r"(?m)^Review:", git(repo, "log", ref, "-n", "30", "--format=%B") or ""))

    flags = []
    if not claude and "AGENTS.md" not in files: flags.append("no CLAUDE.md")
    if lines > MAX_LINES: flags.append(f"CLAUDE.md is {lines} lines")
    if not files & {"LICENSE", "LICENSE.txt", "LICENSE.md"}: flags.append("no LICENSE")
    if checkable and not ci and vis != "local": flags.append("no CI")  # CI needs a GitHub remote
    if vis == "PUBLIC" and claude and not how and repo.resolve() != Path.cwd().resolve():
        flags.append('no "How it was built"')  # this repo is the explanation itself
    flagged += bool(flags)
    rows.append((repo.name, vis.lower(), lines or "-", "yes" if ci else "-", "yes" if how else "-",
                 f"{reviewed}/{len(plans)}", trail, "; ".join(flags) or "ok"))

head = ("repo", "visibility", "CLAUDE.md", "CI", "How built", "plans reviewed", "Review: lines (last 30)", "flags")
widths = [max(len(str(r[i])) for r in rows + [head]) for i in range(len(head))]
for r in [head] + rows:
    print("  ".join(str(c).ljust(w) for c, w in zip(r, widths)).rstrip())
unknown = offline or any(r[1] == "?" for r in rows)
print(f"\n{len(rows)} repos, {flagged} with flags"
      + (' (visibility unknown for some repos, so "How it was built" was not checked there)' if unknown else ""))
sys.exit(1 if flagged else 0)
PY
