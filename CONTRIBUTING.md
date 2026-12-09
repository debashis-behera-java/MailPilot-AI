# Contributing to MailPilot AI

Thank you for contributing. This is a **two-developer** project; GitHub is the source of truth and OpenCode is used as an AI coding agent. These rules keep changes reviewable and the documentation trustworthy.

Full details: [docs/COLLABORATION.md](docs/COLLABORATION.md) · [docs/DEVELOPMENT_GUIDELINES.md](docs/DEVELOPMENT_GUIDELINES.md) · [AGENTS.md](AGENTS.md).

## Before You Start

1. Read [README.md](README.md), [AGENTS.md](AGENTS.md), [docs/STATUS.md](docs/STATUS.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), and [docs/PLANNING.md](docs/PLANNING.md).
2. Check `docs/STATUS.md` for the current milestone and blockers. **Do not implement a future milestone without the other developer's/owner's authorization.**
3. Open or claim a GitHub issue for your work (use the bug report / feature request / task templates).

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
