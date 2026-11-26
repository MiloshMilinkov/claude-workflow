# Examples: from plan to commit

Two public projects where the whole trail is in the repo.

## Prime Mover: research and a plan before any code

An interactive 3D anatomy explorer: pick an exercise and see which muscles work, how hard, and the research behind it. [Live site](https://prime-mover.milos300399.workers.dev) · [repo](https://github.com/MiloshMilinkov/PrimeMover)

1. **Research and a plan, with decisions for me.** [`docs/01-research-and-plan.md`](https://github.com/MiloshMilinkov/PrimeMover/blob/main/docs/01-research-and-plan.md) compares three 3D anatomy sources by license, muscle coverage and cost. It flags that a share-alike license would force the processed model to be published. It opens with the decisions I had to make, each with a recommendation, then covers the architecture, data schema and risks. My choice is recorded at the top of the file.
2. **A build order with a stop after each step.** The project's [`CLAUDE.md`](https://github.com/MiloshMilinkov/PrimeMover/blob/main/CLAUDE.md) lists the steps and says to show me each one in the browser before the next. The movement-animation step was dropped. It's struck through rather than deleted, so the next session knows why the model has no rig.
3. **One commit per step.** [Step 2: 3D viewer and model pipeline](https://github.com/MiloshMilinkov/PrimeMover/commit/a596661), [step 3: exercise library](https://github.com/MiloshMilinkov/PrimeMover/commit/5c46906), then [128 exercises with evidence levels](https://github.com/MiloshMilinkov/PrimeMover/commit/39078c2).
4. **Evidence over guesswork.** [`docs/02-activation-evidence.md`](https://github.com/MiloshMilinkov/PrimeMover/blob/main/docs/02-activation-evidence.md) explains how each exercise's muscles and intensity are decided, which datasets were rejected for license reasons, and how strong the evidence is for every exercise. The 71 sources were each checked against Crossref or PubMed when they were added. [`tests/crosscheck.test.ts`](https://github.com/MiloshMilinkov/PrimeMover/blob/main/tests/crosscheck.test.ts) compares the library with an independent dataset.

## DiskSweep: a safety-critical app, built in phases

A Windows disk-clutter finder that must never damage the OS, installed programs or user data. [Repo](https://github.com/MiloshMilinkov/DiskSweep)

1. **Design notes that separate my decisions from the agent's.** [`docs/design.md`](https://github.com/MiloshMilinkov/DiskSweep/blob/main/docs/design.md) has the phases, the decisions made with me, and a separate list of calls made during the build that are "stricter than the brief; easy to revisit". The agent's judgment calls are visible and can be reversed.
2. **Safety rules the agent must follow.** The project's [`CLAUDE.md`](https://github.com/MiloshMilinkov/DiskSweep/blob/main/CLAUDE.md) rules include: never delete permanently, re-check every path right before moving it, never edit the registry, and never weaken a protection without my OK. Every new protection comes with a test.
3. **Phased commits.** [Repo hardening first](https://github.com/MiloshMilinkov/DiskSweep/commit/fba15dd), then [phase 1: read-only scanner with the safety layer](https://github.com/MiloshMilinkov/DiskSweep/commit/f2c4ecf), then [phase 2: cleanup to the Recycle Bin or quarantine, with restore](https://github.com/MiloshMilinkov/DiskSweep/commit/a1c855d).
4. **Tests for the rules.** [`tests/DiskSweep.Core.Tests`](https://github.com/MiloshMilinkov/DiskSweep/tree/main/tests/DiskSweep.Core.Tests) runs safety-guard tests on a synthetic drive and real junctions. It uses a fake Recycle Bin so tests never touch the real one.

## What was missing, and the fix

Until now, code-review findings stayed in the Claude Code session instead of the repo. Since 26 November 2026, every plan ends with a `## Review` section (what was found, what was fixed, test results), and smaller changes carry a review line in the commit message. New examples will link to those.
