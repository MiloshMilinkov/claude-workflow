# GitHub settings

Replace `OWNER/REPO`. Read every setting back after changing it.

## With `gh` (preferred, if installed and logged in)

`gh auth status` first. If `gh` is missing, use the browser section below; don't install it without asking.

```bash
# 1. Private vulnerability reporting
gh api -X PUT repos/OWNER/REPO/private-vulnerability-reporting

# 2. Secret scanning + push protection
gh api -X PATCH repos/OWNER/REPO --input - <<'EOF'
{"security_and_analysis":{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}}
EOF

# 3. Dependabot alerts, plus security-fix PRs once the repo has CI to check them
gh api -X PUT repos/OWNER/REPO/vulnerability-alerts
gh api -X PUT repos/OWNER/REPO/automated-security-fixes

# 4. Ruleset: protect the default branch from force-push and deletion
gh api -X POST repos/OWNER/REPO/rulesets --input - <<'EOF'
{
  "name": "Protect main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [ { "type": "deletion" }, { "type": "non_fast_forward" } ]
}
EOF
# Client repos with CI: also require the checks (work then goes through PRs).
# Add this to "rules" (15368 = GitHub Actions); use "ci / Build and test" for .NET:
#   { "type": "required_status_checks", "parameters": {
#       "strict_required_status_checks_policy": false, "do_not_enforce_on_create": false,
#       "required_status_checks": [ { "context": "ci / Check", "integration_id": 15368 },
#                                   { "context": "ci / Secret scan (gitleaks)", "integration_id": 15368 } ] } }

# 5. Turn off unused tabs
gh repo edit OWNER/REPO --enable-wiki=false --enable-projects=false
```

Read back:

```bash
gh api repos/OWNER/REPO --jq '{visibility, has_wiki, has_projects, security_and_analysis}'
gh api repos/OWNER/REPO/private-vulnerability-reporting
gh api repos/OWNER/REPO/vulnerability-alerts -i   # 204 = on, 404 = off
gh api repos/OWNER/REPO/automated-security-fixes   # {"enabled": true, ...}
gh api repos/OWNER/REPO/rulesets --jq '.[] | {name, enforcement}'
```

Only when the user explicitly asks to make the repo public:

```bash
gh repo edit OWNER/REPO --visibility public --accept-visibility-change-consequences
```

## In the browser pane (no `gh`)

The user is usually already signed in to GitHub there. All pages are under `https://github.com/OWNER/REPO/settings`.

| Setting | Page | Control |
|---|---|---|
| Private vulnerability reporting | `/settings/security_analysis` | "Private vulnerability reporting" → Enable |
| Secret scanning + push protection | `/settings/security_analysis` | "Secret Protection" → Enable, then "Push protection" → Enable |
| Dependabot alerts | `/settings/security_analysis` | "Dependabot alerts" → Enable |
| Ruleset | `/settings/rules/new?target=branch` | Name "Protect main", Enforcement **Active**, Target "Include default branch", tick "Restrict deletions" and "Block force pushes", Create |
| Wiki / Projects | `/settings` (General → Features) | Untick Wikis and Projects |
| Visibility (only on explicit request) | `/settings` → Danger Zone | "Change visibility" → "Change to public" → confirm dialog(s) |

Known quirks:

- The security page reloads after each toggle and the layout shifts. Take a fresh screenshot or `find` the control before each click; re-read the page to confirm each toggle stuck.
- Confirmation dialogs and the ruleset form sometimes ignore coordinate clicks. Use `find` / `read_page` refs to target the button directly.
- GitHub may ask the user to re-enter their password or 2FA (sudo mode). That's the user's to do: ask them to complete it in the pane, then continue.

## Plan limits

On a free personal account, private repos can't use rulesets and secret scanning. If the repo is private, do what's available, list what was skipped, and offer to apply the rest when it goes public.
