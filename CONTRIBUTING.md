# Contributing to MailPilot AI

Thank you for contributing. This is a **two-developer** project; GitHub is the source of truth and OpenCode is used as an AI coding agent. These rules keep changes reviewable and the documentation trustworthy.

Full details: [docs/COLLABORATION.md](docs/COLLABORATION.md) · [docs/DEVELOPMENT_GUIDELINES.md](docs/DEVELOPMENT_GUIDELINES.md) · [AGENTS.md](AGENTS.md).

## External Contributors

Welcome — contributions from outside the maintainer pair are welcome, and maintainers appreciate people proposing improvements. MailPilot AI is a **maintainer-led** open-source project: Debashis and Soubhagya are the two primary maintainers, and they control the project roadmap, priorities, architecture, and development decisions. This approval-first workflow keeps contributions aligned with that roadmap and avoids duplicated or out-of-scope work.

**Licensing:** MailPilot AI is licensed under the [Apache License 2.0](LICENSE). Contributions merged into this repository are distributed under Apache-2.0; **each contributor retains copyright ownership of their own original contributions** (no ownership transfer). **No CLA and no DCO sign-off is required at this stage.**

### Approval-first workflow

External contributions require prior maintainer approval:

1. Find an existing issue or **open a new issue** describing the proposed contribution. No particular label is required for an issue to be considered. Check the linked milestone in [docs/PLANNING.md](docs/PLANNING.md) and [docs/STATUS.md](docs/STATUS.md) — please don't implement features from later milestones.
2. Comment on the issue with the problem, your proposed solution, and the intended scope.
3. Wait for an **explicit approval** from Debashis or Soubhagya.
4. A maintainer confirms the scope and may assign the task where GitHub permits.
5. Only then begin implementation.
6. Submit a focused pull request targeting `develop` using the existing [pull request template](.github/PULL_REQUEST_TEMPLATE.md).
7. Wait for maintainer review and approval before merge. Maintainers retain final review, approval, and merge authority; an author never approves their own pull request, and there is no automatic merge.

> Please do not begin implementation or submit a pull request until a maintainer has explicitly approved the proposed work. Pull requests submitted without prior approval may be closed without review.

### Fork-and-PR workflow (after approval)

Once a maintainer has approved the proposed work:

1. **Fork** [debashis-behera-java/MailPilot-AI](https://github.com/debashis-behera-java/MailPilot-AI) on GitHub.
2. Clone your fork and add the upstream remote (adjust the URL to the upstream repository):
   ```bash
   git remote add upstream https://github.com/debashis-behera-java/MailPilot-AI.git
   git fetch upstream
   ```
3. Create a topic branch from up-to-date upstream `develop` using the naming in [Branching](#branching) below (`feature/<name>`, `fix/<name>`, `docs/<name>`, `refactor/<name>`, `test/<name>`, `chore/<name>`). Never target `main` except for maintainer release PRs.
4. Implement only the scoped change; keep the diff focused and add/update tests (see [docs/DEVELOPMENT_GUIDELINES.md](docs/DEVELOPMENT_GUIDELINES.md) and [docs/TESTING_STRATEGY.md](docs/TESTING_STRATEGY.md)).
5. Validate locally (below), review your complete `git diff`, and check that no secrets or `.env` files are included.
6. Commit with a conventional message (below), push the topic branch **to your fork** (never force-push), and open a Pull Request **targeting `develop`** using the PR template — complete every section (tests executed + results, documentation updated, security considerations, known limitations, linked issue/milestone).
7. **Review:** either maintainer may review external PRs (maintainer-authored PRs follow the symmetric policy in [Branching](#branching)/[docs/COLLABORATION.md](docs/COLLABORATION.md) §5). The author never approves their own PR, and **a maintainer performs the merge only after human approval and green CI** — please don't merge your own PR or enable auto-merge.

**Keeping your branch current:** before pushing updates, sync your topic branch with upstream `develop` using a normal merge (no force-push):

```bash
git fetch upstream
git merge upstream/develop   # resolve only if conflicts arise; ask if unsure
```

### Local setup and validation

Setup is documented once in the root [README.md](README.md) (**Local Development** section — prerequisites: Node.js ≥ 20; backend on port 4000, frontend on port 5173; copy each package's `.env.example` to `.env` with placeholders only). Per-package details: [backend/README.md](backend/README.md) · [frontend/README.md](frontend/README.md). Do not invent setup steps that contradict those documents.

Run the checks for every package you touched (exact scripts from each `package.json`; CI runs the same set plus a critical-level audit):

```bash
# backend (from backend/)
npm run lint && npm run typecheck && npm test && npm run build
# frontend (from frontend/)
npm run lint && npm run typecheck && npm test && npm run build
```

Report the commands you ran and their results in the PR description — never hide failing checks; if something fails for unrelated reasons, say so in the PR.

## Before You Start

1. Read [README.md](README.md), [AGENTS.md](AGENTS.md), [docs/STATUS.md](docs/STATUS.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), and [docs/PLANNING.md](docs/PLANNING.md).
2. Check `docs/STATUS.md` for the current milestone and blockers. **Do not implement a future milestone without the other developer's/owner's authorization.**
3. Open or claim a GitHub issue for your work (use the bug report / feature request / task templates); for external contributions, wait for explicit maintainer approval before implementing — see [External Contributors](#external-contributors) above.

## Branching

| Branch | Purpose |
|---|---|
| `main` | Stable/production. **Policy-protected — never push or commit directly** (documented policy; GitHub-enforced protection unverified — see [docs/COLLABORATION.md](docs/COLLABORATION.md) §1). Reached only by an approved release PR (`develop` → `main`). |
| `develop` | Integration branch. **Policy-protected — never push or commit directly** (same documented-vs-enforced distinction). Reached only by reviewed PRs from topic branches. |
| `feature/<name>` | New functionality |
| `fix/<name>` | Bug fixes |
| `docs/<name>` | Documentation changes |
| `refactor/<name>` | Refactoring (no behaviour change) |
| `test/<name>` | Test-only changes |
| `chore/<name>` | Maintenance/tooling changes |

Branch from an up-to-date `develop`. **Every pushed topic branch must have a corresponding Pull Request.** Normal PRs target `develop`; only approved release PRs target `main`. Never force-push. Never bypass review.

## Mandatory Pull Request Workflow

**Every change follows this workflow — a task is not submitted until its PR exists and review has been requested.** (Agents: AGENTS.md rules 16–18 and §4.5; full rules: [docs/COLLABORATION.md](docs/COLLABORATION.md).)

1. Read [AGENTS.md](AGENTS.md) and the relevant documentation; check `git status`; sync with `origin/develop`.
2. Create a new topic branch from up-to-date `develop` (`feature/*`, `fix/*`, `docs/*`, `refactor/*`, `test/*`, `chore/*`). **Never work directly on `main` or `develop`.**
3. Implement only the authorized task, keeping the change scoped (no drive-by refactors unless agreed).
4. Run relevant tests/validation; add/update tests for code changes (see [docs/TESTING_STRATEGY.md](docs/TESTING_STRATEGY.md)).
5. Update documentation in the same PR when behaviour, architecture, API, or status changes:
   - `docs/STATUS.md` (always, after completing work)
   - `docs/PLANNING.md` (when tasks/milestones change)
   - `docs/DECISIONS.md` (new ADR for significant architectural changes)
   - `CHANGELOG.md` (user-visible changes under `Unreleased`)
6. Review the complete `git diff`; check for secrets and unintended files.
7. Commit with conventional messages (below); push the topic branch (**never force-push**).
8. **Immediately open a Pull Request targeting `develop`** using [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) — all template sections completed (summary, problem, changes, implementation details, tests + results, docs updated, security considerations, known limitations, related issue/milestone, reviewer checklist). Verify the PR URL is accessible.
9. **Request review under the symmetric two-developer policy** — Debashish (`debashis-behera-java`) authored → **Soubhagya (`soubhagya-behera`) must review**; Soubhagya (`soubhagya-behera`) authored → **Debashish (`debashis-behera-java`) must review**; the author never approves their own PR. Verify the selected reviewer has repository access and confirm GitHub accepts the request. Never substitute another reviewer without authorization; if unavailable, report it and ask the repository owner.
10. **Do not merge automatically.** Wait for human review/approval (and, for releases, passing checks). Address all comments; never merge with failing tests or hidden build errors.

**Release flow:** `feature branch → PR → develop` for normal work; `develop → release PR → main` for production releases only (review + passing checks required).

If GitHub authentication, permissions, or PR creation fails: **stop and report the exact problem** (e.g. run `gh auth login`). Never claim a PR was created when it was not.

## Commit Messages

Use clear, imperative, scoped messages:

```text
feat(campaigns): add pause/resume endpoints
fix(queue): prevent duplicate send on retry
docs(status): mark M8 queue processing complete
test(mail): add OAuth token refresh unit tests
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `style`. Reference the issue in the PR (and commit body when useful): `Refs #42`.

## Hard Rules

- **Never push or commit directly to `main` or `develop`. Never force-push. Never bypass review.** Every change lands via PR: topic branch → PR → `develop` (normal) or `develop` → release PR → `main` (production only).
- **Symmetric review on every PR:** Debashish (`debashis-behera-java`) ↔ Soubhagya (`soubhagya-behera`) — the non-author reviews; author never self-approves. Verify repository access before requesting; never substitute another reviewer without authorization; never merge automatically.
- **`main`/`develop` "protection" is documented policy, not verified GitHub enforcement** — actual branch protection/rulesets must be configured and verified in GitHub separately; never claim GitHub blocks direct pushes until verified ([docs/COLLABORATION.md](docs/COLLABORATION.md) §1).
- **No committing credentials, `.env` files, API keys, OAuth client secrets, tokens, real resumes, or personal data.** `.gitignore` covers these — check `git status` before committing. Use `.env.example` with placeholders if/when setup exists.
- **Never store Gmail refresh tokens in plaintext** (design requirement — see [docs/SECURITY.md](docs/SECURITY.md)).
- Do not mark incomplete tasks complete in `docs/STATUS.md` / `docs/PLANNING.md`.
- Do not introduce new dependencies or change the confirmed stack without an ADR in [docs/DECISIONS.md](docs/DECISIONS.md).

## Pull Request Checklist (Summary)

- [ ] Topic branch from up-to-date `develop` (`feature/*`, `fix/*`, `docs/*`, `refactor/*`, `test/*`, `chore/*`); PR targets `develop` (or is an approved release PR targeting `main`)
- [ ] All PR template sections completed; linked issue/milestone; scoped change
- [ ] Tests executed with results recorded; tests added/updated and passing; build succeeds
- [ ] `STATUS.md` updated; `PLANNING.md` / `DECISIONS.md` / `CHANGELOG.md` updated if applicable
- [ ] Full diff reviewed; no secrets or personal data in the diff
- [ ] Review requested from the symmetric reviewer (Debashish `debashis-behera-java` ↔ Soubhagya `soubhagya-behera`; access verified; GitHub accepted the request; *requested ≠ approved*); **not merged** — awaiting human approval

See [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md).
