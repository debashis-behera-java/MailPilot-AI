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
| `main` | Stable, releasable. **No direct commits.** |
| `develop` | Integration branch for ongoing work |
| `feature/<short-name>` | New functionality |
| `fix/<short-name>` | Bug fixes |
| `docs/<short-name>` | Documentation changes |

Branch from `develop` (features/fixes/docs targeting the next release). Promotion to `main` happens via a reviewed pull request.

## Workflow

1. Create the branch from an up-to-date `develop`.
2. Make small, focused commits with meaningful messages (below).
3. Keep the change scoped to its issue — no drive-by refactors unless agreed.
4. Add/update tests for code changes (see [docs/TESTING_STRATEGY.md](docs/TESTING_STRATEGY.md)).
5. Update documentation in the same PR when behavior, architecture, API, or status changes:
   - `docs/STATUS.md` (always, after completing work)
   - `docs/PLANNING.md` (when tasks/milestones change)
   - `docs/DECISIONS.md` (new ADR for significant architectural changes)
   - `CHANGELOG.md` (user-visible changes under `Unreleased`)
6. Open a **pull request** using the PR template: link the issue (`Closes #123`), describe changes, list tests run and results, note docs updated and any remaining risks.
7. **Code review:** the other developer reviews before merge. Address all comments; a PR needs approval before merging.
8. Merge only when CI/tests pass. Never merge with failing tests or hidden build errors.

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

- **No direct commits to `main`.**
- **No committing credentials, `.env` files, API keys, OAuth client secrets, tokens, real resumes, or personal data.** `.gitignore` covers these — check `git status` before committing. Use `.env.example` with placeholders if/when setup exists.
- **Never store Gmail refresh tokens in plaintext** (design requirement — see [docs/SECURITY.md](docs/SECURITY.md)).
- Do not mark incomplete tasks complete in `docs/STATUS.md` / `docs/PLANNING.md`.
- Do not introduce new dependencies or change the confirmed stack without an ADR in [docs/DECISIONS.md](docs/DECISIONS.md).

## Pull Request Checklist (Summary)

- [ ] Linked issue; scoped change; branched from `develop`
- [ ] Tests added/updated and passing; build succeeds
- [ ] `STATUS.md` updated; `PLANNING.md` / `DECISIONS.md` / `CHANGELOG.md` updated if applicable
- [ ] No secrets or personal data in the diff
- [ ] Other-developer review requested

See [.github/PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md).
