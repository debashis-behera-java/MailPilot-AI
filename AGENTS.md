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

- Branches: `main` (stable), `develop` (integration), `feature/*`, `fix/*`, `docs/*`.
- No direct commits to `main`. All changes via pull request with review and issue references.
- Meaningful commit messages (see CONTRIBUTING.md).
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

## 6. When in Doubt

Stop and ask the project owners. Prefer a clarifying question over a guessed implementation, an invented credential/limit/URL, or an irreversible change (history rewrites, force pushes, deletions).

## 7. Current Authorization Boundary

As of 2026-12-09, only **M0 (documentation)** is complete; **M1–M12 are pending and not authorized** until a project owner says otherwise. See [docs/STATUS.md](docs/STATUS.md).
