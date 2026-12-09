# AGENTS.md — Instructions for AI Coding Agents (and Humans)

This file is the operating contract for every coding agent (including OpenCode) and every developer working on MailPilot AI. Read it before touching anything.

## 1. Mandatory Reading Before Starting Any Task

Before starting **any** task, read — in this order:

1. [README.md](README.md)
2. [AGENTS.md](AGENTS.md) (this file)
3. [docs/STATUS.md](docs/STATUS.md) — current milestone, blockers, next action
4. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
5. [docs/PLANNING.md](docs/PLANNING.md)

Then read the task-relevant documents (e.g. `DATABASE_DESIGN.md` for schema work, `SECURITY.md` for auth work, `API_DOCUMENTATION.md` for endpoint work).

## 2. Non-Negotiable Rules

1. **Read the mandatory documents first** (above) before starting a task.
2. **Never assume an unimplemented feature exists.** If [docs/STATUS.md](docs/STATUS.md) or [docs/PLANNING.md](docs/PLANNING.md) does not mark it complete, it does not exist. Planned endpoints in `API_DOCUMENTATION.md` are *planned, not implemented*.
3. **Follow the documented architecture.** Work within `ARCHITECTURE.md`, `SYSTEM_DESIGN.md`, `DATABASE_DESIGN.md`, and `API_DOCUMENTATION.md`.
4. **Never silently change technology choices.** The confirmed stack (React+Vite+TypeScript+Tailwind; Node+Express+TypeScript; PostgreSQL+Prisma; Gmail API+OAuth 2.0; Vercel) may only change via an ADR in [docs/DECISIONS.md](docs/DECISIONS.md).
5. **Record significant architectural changes in `docs/DECISIONS.md`** as a new ADR *before or alongside* the change.
6. **Update `docs/STATUS.md` after completing work** — progress, completed/in-progress/pending items, known issues, blockers, next action, last-updated date.
7. **Update `docs/PLANNING.md` when tasks change** — keep objectives, tasks, dependencies, deliverables, acceptance criteria, and testing requirements current.
8. **Add or update tests for every code change** (see [docs/TESTING_STRATEGY.md](docs/TESTING_STRATEGY.md)). Untested behavior changes are incomplete.
9. **Never commit secrets, API keys, OAuth credentials, `.env` files, or personal data.** This includes resumes, recruiter CSVs with real addresses, and Gmail tokens. Use `.env.example` placeholders only.
10. **Do not mark incomplete tasks as completed.** A task is complete only when its acceptance criteria in `PLANNING.md` are met and verified.
11. **Do not skip failed tests or hide build errors.** Report failures honestly; fix them or escalate as a blocker in `STATUS.md`.
12. **Do not implement future milestones without authorization.** Work only on the milestone(s) named in the current task / `STATUS.md`. Authorization means an explicit instruction from a project owner.
13. **Avoid unnecessary dependencies.** Prefer the confirmed stack and standard libraries. Any new dependency needs a justification recorded in `DECISIONS.md` (and usually an ADR).
14. **Never overwrite existing user work.** Inspect files before editing; preserve unrelated changes; if a file's contents are unexpected, stop and ask.
15. **Report after every task:** changed files, tests executed and their results, and remaining issues. See §5.
16. **Mandatory Pull Request workflow — every change, no exceptions.** Never push or commit directly to `main` or `develop`; never force-push; never bypass review. Every change is developed on its own branch (`feature/*`, `fix/*`, `docs/*`, `refactor/*`, `test/*`, `chore/*`) created from an up-to-date `develop`, pushed to GitHub, and submitted as a Pull Request targeting `develop`. Only approved release PRs (`develop` → `main`) target `main`. A task is **not** fully submitted until its PR exists and review has been requested (§4.5 — the **nine-step** agent workflow; [docs/COLLABORATION.md](docs/COLLABORATION.md) §3 contains the more detailed **sixteen-step** collaboration workflow). `main`/`develop` are **policy-protected by this documented workflow**; GitHub-enforced branch protection/rulesets are a separate, not-yet-configured-and-verified setting — **never claim GitHub technically blocks direct pushes until that has been verified in GitHub** (see COLLABORATION.md §1).
17. **Symmetric two-developer review policy.** When **Debashish (`debashis-behera-java`)** authors a PR, **Soubhagya (`soubhagya-behera`)** must review it. When **Soubhagya (`soubhagya-behera`)** authors a PR, **Debashish (`debashis-behera-java`)** must review it. The PR author can never approve their own PR. Select the reviewer from the PR author's GitHub username; before requesting, verify that reviewer has repository access and that GitHub accepts the review request. Never substitute another reviewer without authorization; if the reviewer is unavailable or GitHub refuses the request, stop and report to the repository owner. **Never merge automatically** — wait for human review and approval. (A *submitted* review request is not an approval.)
18. **If PR creation fails (auth, permissions, access), stop and report honestly.** Never claim a PR was created or review requested when it was not. State the exact failure and the remediation (e.g. `gh auth login`) in the end-of-task report.

## 3. Project Constraints Agents Must Respect

- Two-developer collaborative project; **GitHub is the source of truth**.
- Documentation must be understandable by both developers **and** AI agents — write explicitly, avoid tribal knowledge.
- **Do not invent** completed functionality, credentials, URLs, deployment configurations, plan limits, or API results. If unverified, say so and record it as an open question in `STATUS.md`.
- **Multi-user isolation from the beginning:** every user-owned record is scoped to its owner; never expose one user's data to another.
- **Responsible email delivery:** never bypass Gmail quotas/spam protections; never claim guaranteed inbox placement. See [docs/EMAIL_DELIVERABILITY.md](docs/EMAIL_DELIVERABILITY.md).
- **Serverless reality:** Vercel Functions are not persistent workers. Scheduled work must use the database-backed queue design in `SYSTEM_DESIGN.md` (idempotent, locked, retryable) — never in-memory timers (`setTimeout`/`setInterval` loops) as a scheduling mechanism.
- **Gmail refresh tokens are never stored in plaintext** (see [docs/SECURITY.md](docs/SECURITY.md)).

## 4. Working Conventions (Summary)

Full detail: [docs/DEVELOPMENT_GUIDELINES.md](docs/DEVELOPMENT_GUIDELINES.md), [docs/COLLABORATION.md](docs/COLLABORATION.md).

- Branches: `main` (stable/production), `develop` (integration), `feature/*`, `fix/*`, `docs/*`, `refactor/*`, `test/*`, `chore/*`.
- **No direct pushes or commits to `main` or `develop` — ever** (documented policy; GitHub-enforced branch protection is separate and currently **unverified** — see rule 16). Every pushed branch has a corresponding PR. Normal PRs target `develop`; only approved release PRs (`develop` → `main`) target `main`. **Symmetric reviewer:** Debashish (`debashis-behera-java`) authors → Soubhagya (`soubhagya-behera`) reviews; Soubhagya authors → Debashish reviews; author never self-approves; never substitute without authorization. Never force-push, never merge automatically.
- Meaningful (conventional) commit messages (see CONTRIBUTING.md).

### 4.5 Mandatory Pull Request Workflow — nine steps for agents (every task)

> This is the nine-step agent workflow. [docs/COLLABORATION.md](docs/COLLABORATION.md) §3 contains the more detailed sixteen-step collaboration workflow for humans + agents.

1. Read AGENTS.md + relevant docs; check `git status`; sync with `origin/develop` (fetch/pull fast-forward).
2. Create a new branch from `develop` (`feature/…`, `fix/…`, `docs/…`, `refactor/…`, `test/…`, or `chore/…`).
3. Implement only the authorized task; run relevant tests/validation; update `docs/STATUS.md` (always), `docs/PLANNING.md` (when tasks change), `CHANGELOG.md` (when appropriate).
4. Review the complete diff; check for secrets and unintended files.
5. Commit with conventional messages; push the branch (never force-push).
6. Immediately open a PR targeting `develop` using [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md); verify the PR URL is accessible.
7. Request review from the symmetric reviewer (Debashish `debashis-behera-java` authored → `soubhagya-behera`; Soubhagya `soubhagya-behera` authored → `debashis-behera-java`); verify repo access first; confirm GitHub accepts the request.
8. Report the PR URL + all verification results. **Do not merge** — wait for human review/approval.
9. If auth/permissions/PR creation fails: stop, report the exact problem, never claim success.
- TypeScript everywhere; strict mode; no unjustified `any`.
- API responses follow the envelope in `DEVELOPMENT_GUIDELINES.md`; errors are structured, never stack traces to clients.
- Every code change updates tests and, where behavior/architecture changes, the relevant docs.

## 5. Required End-of-Task Report

After every task, report to the user:

1. **Changed files** — created / modified / deleted, with paths.
2. **Tests executed** — commands run and results (pass/fail counts). If no tests were run, say why.
3. **Verification performed** — builds, link checks, consistency checks done.
4. **Remaining issues** — known issues, blockers, open questions.
5. **Documentation updated** — which of `STATUS.md`, `PLANNING.md`, `DECISIONS.md`, `CHANGELOG.md` were touched (or explicitly "none, because …").
6. **Pull Request** — branch name, commit hash(es), **PR URL + target branch (`develop`, or `main` for an approved release)**, reviewer-request status for the symmetric reviewer (Debashish `debashis-behera-java` ↔ Soubhagya `soubhagya-behera`; distinguish *requested* vs *approved*), and merge status (expected: *not merged — awaiting human review*). If PR creation failed, state that plainly (rule 18) — never claim a PR that does not exist.

## 6. When in Doubt

Stop and ask the project owners. Prefer a clarifying question over a guessed implementation, an invented credential/limit/URL, or an irreversible change (history rewrites, force pushes, deletions).

## 7. Current Authorization Boundary

As of 2026-12-09, only **M0 (documentation)** is complete; **M1–M12 are pending and not authorized** until a project owner says otherwise. See [docs/STATUS.md](docs/STATUS.md).
