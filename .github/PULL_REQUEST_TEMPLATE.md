<!--
MailPilot AI — Mandatory Pull Request workflow (see AGENTS.md §4.5, CONTRIBUTING.md,
docs/COLLABORATION.md §3–§5). Complete EVERY section below. Keep it factual:
link the issue/milestone, name the branch/target, list tests actually run with
results. Never claim a check/test/result that did not happen.

Normal PRs target `develop`. Only an approved release PR targets `main`.
Reviewer for every PR (symmetric policy — pick by author username, verify
repository access before requesting): Debashish (debashis-behera-java) authored
→ soubhagya-behera reviews; Soubhagya (soubhagya-behera) authored →
debashis-behera-java reviews. The author never approves their own PR.
Note: `main`/`develop` are policy-protected by documented workflow; GitHub-enforced
branch protection is separate and currently UNVERIFIED (COLLABORATION.md §1) —
do not claim GitHub blocks direct pushes.
Do NOT merge automatically — a human merges after review approval.
-->

## Summary

<!-- What changes and why, in 1–3 sentences. -->

## Problem being solved

<!-- The issue/need this PR addresses. Link the issue (Closes #…). -->

## Changes made

<!-- Bullet the meaningful changes. Note files created/modified/deleted. -->

-
-

## Implementation details

<!-- How it works: key design decisions, files/modules touched, trade-offs.
     Link ADRs (docs/DECISIONS.md) when a significant decision is involved. -->

-
-

## Tests executed

<!-- Commands run (exact). For docs-only PRs write "Docs-only — no code tests"
     and list the documentation validations actually run instead. -->

- [ ] Build/typecheck/lint:
- [ ] Unit tests:
- [ ] Integration/API tests:
- [ ] E2E/manual:
- [ ] Documentation validation (links/consistency):

## Test results

<!-- Pass/fail counts and outcome for each command above. Never hide failures:
     report them here and fix or escalate as a blocker in docs/STATUS.md. -->

-
-

## Documentation updated

- [ ] `docs/STATUS.md` (required after completing work)
- [ ] `docs/PLANNING.md` (tasks/milestones changed)
- [ ] `docs/DECISIONS.md` (new/updated ADR for significant changes)
- [ ] `CHANGELOG.md` (user-visible change under `Unreleased`)
- [ ] Other docs: <!-- e.g. API_DOCUMENTATION.md, DATABASE_DESIGN.md -->
- [ ] Not applicable — reason:

## Security considerations

<!-- Secrets handling, authz/isolation impact, input validation, logging/PII,
     dependency changes. Write "None — reason" only if genuinely none. -->

-
-

## Known limitations

<!-- Residual risks, follow-ups, unverified assumptions. "None" only if true. -->

-
-

## Related issue or milestone

- Issue: <!-- Closes #… / Refs #… -->
- Milestone: <!-- M0–M12 / docs -->
- Requirement IDs (if known): <!-- e.g. FR-SEND-02 -->

## Type of change

- [ ] Feature (`feature/…`)
- [ ] Fix (`fix/…`)
- [ ] Documentation (`docs/…`)
- [ ] Test (`test/…`)
- [ ] Refactor (`refactor/…`)
- [ ] Chore/maintenance (`chore/…`)

## Reviewer checklist

<!-- For author before requesting review, and reviewer when approving. -->

- [ ] Branch is `feature/*`, `fix/*`, `docs/*`, `refactor/*`, `test/*`, or `chore/*`, created from up-to-date `develop`; **no direct pushes/commits to `main` or `develop` (documented policy; GitHub-enforced protection unverified — COLLABORATION.md §1); no force-push**
- [ ] PR target is `develop` (normal) — or `main` only for an approved release PR (`develop` → `main`)
- [ ] Scoped to the linked issue/task; complete diff reviewed; no unrelated changes
- [ ] Tests added/updated for code changes; all tests executed with results recorded above; no tests skipped/deleted/hidden to force green
- [ ] No secrets, credentials, `.env` files, tokens, real resumes, API keys, or personal data in the diff
- [ ] No new dependency without justification (DECISIONS.md entry/ADR)
- [ ] No incomplete task marked complete in `docs/STATUS.md` / `docs/PLANNING.md`
- [ ] `docs/STATUS.md` updated; `PLANNING.md` / `DECISIONS.md` / `CHANGELOG.md` updated if applicable
- [ ] Review requested from the symmetric reviewer — Debashish (`debashis-behera-java`) authored → **`soubhagya-behera`**; Soubhagya (`soubhagya-behera`) authored → **`debashis-behera-java`** (repository access verified; GitHub accepted the request)
  <!-- PR #1 state (recorded 2026-12-09): review was requested from soubhagya-behera and the submission was verified on GitHub (collaborator check HTTP 204; PR reviewRequests showed soubhagya-behera). She then submitted a CHANGES_REQUESTED review, so the pending request cleared. Submitted ≠ approved: approval remains PENDING until the reviewer actually approves. -->
- [ ] **Not merged automatically** — awaiting human review and approval
