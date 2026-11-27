# Why these rules

Each section of [`global/CLAUDE.md`](../global/CLAUDE.md) and the reason it's there.

## Proprietary by default, hardened from the first commit

**Rule:** Projects are view only unless I say otherwise. Every new repo, and every repo that's about to go public, goes through the [`hardening-new-repos`](../skills/hardening-new-repos/SKILL.md) skill.

**Why:** My client sites and apps are public so people can see the work, not so they can reuse it. A license, a secrets check and branch protection are easiest to get right before the first push, and an agent skips steps nobody told it about. As a skill, the same checklist runs every time, adapted to the stack.

## A CLAUDE.md in every project

**Rule:** Create a `CLAUDE.md` on first contact with a project, the way `/init` does, and keep it under about 80 lines. Add any gotcha that would save the next session time. Commit it.

**Why:** Without one, every session rediscovers the build commands and folder layout, and sometimes guesses wrong. A written-down gotcha (a file lock that breaks the build, a preview that serves cached CSS) only has to be solved once. Keeping the file short keeps it useful, because it's loaded into every session.

## A visible trail of how the work was done

**Rule:** Commit specs and plans with their feature, and end each plan with a `## Review` section. Smaller changes get a review line in the commit message instead. Public READMEs link it all from a "How it was built" section.

**Why:** "I review everything the AI writes" is easy to claim. When the plan, the findings and the fix are all in the repo, anyone can check it, including me months later.

## Process skills only where they pay off

**Rule:** Use the superpowers process (brainstorm, plan, execute, review) for multi-step features in real apps. Skip it for showcase sites, small edits, docs, config and deploys.

**Why:** The full process is worth it when there's business logic and tests to get right. On a static site or a one-line fix it costs more time and tokens than the change itself, so I opt in rather than out.

## Showcase sites start from a starter

**Rule:** Copy `_showcase-starter` and follow its [`STARTER.md`](../starters/showcase-starter/STARTER.md), but choose a new palette, fonts and layout for every brief.

**Why:** The license, hosting config, opening-hours table and mobile nav are the same for every local business, so they're solved once. The look must not repeat, because each site has to win over a different client. Agents drift towards the same design when they're allowed to copy a sibling project.

## Check the page by reading it

**Rule:** Verify text, behaviour and layout numbers by reading the page first. Use screenshots only to judge visual design, scaled down, about one per viewport per round of changes.

**Why:** Reading the page is precise: comparing `scrollWidth` with `clientWidth` beats squinting at an image. It also costs far fewer tokens than a screenshot.

## Review before commit

**Rule:** Run `code-review` at low effort (medium for auth, payments, data handling and security), fix the confirmed findings and re-run the tests. Docs, config and one-line changes skip it. `simplify` runs first only for changes of about 300 lines or more in a real app.

**Why:** AI-written code is quick to produce and easy to accept without reading. A second pass that only looks for bugs catches what the first pass talked itself into.

`simplify` used to run on every change. On the [guardrails change](https://github.com/MiloshMilinkov/claude-workflow/commit/140ce87) it started 4 agents at about 63k tokens each (about 258k in total, mostly each agent's start-up cost) for 5 small cleanups. `code-review` at medium ran without extra agents and found all 8 real bugs. Below a few hundred lines, the bug review is the part worth paying for.

## Model and effort by kind of work

**Rule:** Real work (features in real apps, security or safety-critical code, debugging after a failed fix) runs on Opus at `xhigh` effort. Everything else (showcase sites, docs, config, deploys, small edits, audits) runs on Sonnet at default effort. If a session's model doesn't fit its work, Claude says so at the start.

**Why:** One session that graded my setup, fixed the guardrails and then updated nine repos ran entirely on Opus and used 44% of a Pro plan's 5-hour limit. Only the guardrails hook and its review needed Opus. The rest was READMEs, `CLAUDE.md` trims, pushes and a merge, which Sonnet does as well for far less. Real work gets the strongest model and the most thinking, because a missed bug there costs more than the tokens.

## Measure before grading

**Rule:** [`scripts/audit.sh`](../scripts/audit.sh) checks every project against these rules: `CLAUDE.md` present and short, a license, CI when there's something to test, "How it was built" in public READMEs, and the review trail. It reads each repo's default branch on origin.

**Why:** Checking a dozen repos by hand takes an agent about 15 tool calls each time, and it once read a stale feature branch instead of `main`. A script gives the same answer every time, for one command.

## Work efficiently

**Rule:** Search before reading, read only the lines needed, batch tool calls, script deterministic multi-step work, give subagents a cheaper model, and keep replies short.

**Why:** Tokens are time and money. A script or skill that does a repeated job the same way every time is cheaper and more reliable than redoing it by hand in each session.

## Guardrails that don't rely on memory

**Rule:** `settings.json` denies reading secret files and blocks repo deletion, visibility changes, force-push and skipped hooks. A [guardrails hook](../global/hooks/guardrails.js) checks every shell command and file edit for what deny rules can't catch. A global git hook runs gitleaks on every commit, and fails the commit if gitleaks is missing. A global gitignore covers secret files.

**Why:** A rule written in `CLAUDE.md` holds only while the model remembers it. A deny rule or a hook holds every time, for me as well as for the agent.

Deny rules match a command by its text, so `cat .env`, `git commit -n`, a repo-level `core.hooksPath` and `git push origin +main` all got past them. The hook reads the whole command instead. The deny rules stay as the first layer, because they still hold if the hook itself fails. The hook blocks those commands, and it asks me before any change to the files that hold the guardrails, so turning one off always takes my click. It's pattern matching, not a sandbox: it stops the usual ways, not every way. [Its tests](../tests/guardrails.test.js) list what it blocks and what it lets through.

A secret check that quietly skips itself when the scanner is missing gives false confidence, so the commit fails instead. I can still skip it once with `--no-verify`; the agent can't.

## CI from shared workflows

**Rule:** Every repo with a build, typecheck or test script calls the shared workflows in [`MiloshMilinkov/.github`](https://github.com/MiloshMilinkov/.github). Worker projects can deploy from CI, only after the checks pass. Projects with a backend, auth or a database must have tests.

**Why:** Tests that only run on my machine, when someone remembers, don't protect anything. One shared set of workflows means a fix in one place reaches every repo.

## Keep this repo in sync

**Rule:** When my global instructions, my skills or the starter change, update the copies here in the same session, with personal details replaced by placeholders. `scripts/sync.sh` does the copying and the leak check, and a hook reminds Claude to run it.

**Why:** A copy that has drifted from the real setup is worse than none.
