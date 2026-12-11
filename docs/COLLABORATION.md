# Collaboration — MailPilot AI (Two Developers)

GitHub is the source of truth: https://github.com/debashis-behera-java/MailPilot-AI. OpenCode is used as an AI coding agent by both developers; the same rules bind humans and agents (see AGENTS.md).

**Repository owner:** `debashis-behera-java` · **Integration branch:** `develop` · **Production/stable branch:** `main` · **Developers/reviewers (symmetric):** Debashish — `debashis-behera-java` ↔ Soubhagya — `soubhagya-behera` (the non-author reviews; §5)

## 1. Absolute Git Rules

- **NEVER push directly to `main`. NEVER push directly to `develop`.** Never commit application changes directly to either policy-protected branch.
- Every change is developed on a separate topic branch; **every pushed topic branch must have a corresponding Pull Request**.
- All normal development PRs target **`develop`**. Only approved release PRs (`develop` → `main`) target `main`.
- **Never force-push. Never bypass review requirements. Never merge automatically** — wait for human review and approval.

### Documented policy vs GitHub-enforced protection (read carefully)

**A. Documented project policy (this repository's rules — always in force):** no direct pushes to `main`/`develop`; changes land via PRs; PR review and approval are mandatory; normal PRs target `develop`; release PRs target `main`.

**B. GitHub-enforced protection (separate — NOT yet configured or verified):** actual branch-protection rules or repository rulesets must be independently configured and verified in GitHub settings. **Current enforcement status: UNVERIFIED.** Do not claim that GitHub technically blocks direct pushes to `main`/`develop` unless/until this has been checked in GitHub (Settings → Branches / rulesets, or `gh api repos/debashis-behera-java/MailPilot-AI/branches/main/protection`). The word “protected” for `main`/`develop` elsewhere in these docs means *policy-protected under (A)* unless enforcement under (B) has been verified. No GitHub settings are changed by documentation PRs without explicit owner authorization.

## 2. Branches & Naming

| Branch | Purpose | Rules |
|---|---|---|
| `main` | Stable/production | **Policy-protected** (GitHub enforcement unverified — §1B). No direct pushes/commits. Only an approved release PR from `develop` lands here. Always green. |
| `develop` | Integration | **Policy-protected** (GitHub enforcement unverified — §1B). No direct pushes/commits. Day-to-day PR target. Always buildable. |
| `feature/<name>` | New functionality | Branch from `develop`; PR → `develop`. |
| `fix/<name>` | Bug fixes | Branch from `develop`; PR → `develop`. (Production hotfixes: fix on `fix/*` from `develop`, release via the normal release PR — never a direct push to `main`.) |
| `docs/<name>` | Documentation changes | Branch from `develop`; PR → `develop`. |
| `refactor/<name>` | Refactoring, no behaviour change | Branch from `develop`; PR → `develop`. |
| `test/<name>` | Test-only changes | Branch from `develop`; PR → `develop`. |
| `chore/<name>` | Maintenance/tooling | Branch from `develop`; PR → `develop`. |

Examples: `feature/gmail-oauth`, `fix/queue-duplicate-send`, `docs/architecture-scheduling`, `refactor/queue-claim`, `test/import-edge-cases`, `chore/ci-node-version`.

## 3. Mandatory Pull Request Workflow — sixteen steps (every task)

> This is the detailed sixteen-step collaboration workflow. AGENTS.md §4.5 contains the condensed **nine-step** agent version of the same workflow — both say the same thing; the numbering difference is intentional.

A task is **not fully submitted** until its PR is created and review has been requested:

1. Read AGENTS.md and the relevant documentation.
2. Check `git status`; synchronize with `origin/develop` (fetch / fast-forward pull).
3. Create a new topic branch from `develop` (§2 naming).
4. Implement only the authorized task.
5. Run relevant tests and validation.
6. Update `docs/STATUS.md`.
7. Update `docs/PLANNING.md` when necessary.
8. Update `CHANGELOG.md` when appropriate.
9. Review the complete Git diff.
10. Check for secrets and unintended files.
11. Commit using conventional commit messages (§4).
12. Push the topic branch to GitHub (never force-push).
13. Immediately create a Pull Request targeting `develop` (release PRs: target `main`).
14. Open/verify the PR URL is accessible.
15. Request review from the symmetric reviewer (§5): Debashish (`debashis-behera-java`) authored → `soubhagya-behera`; Soubhagya (`soubhagya-behera`) authored → `debashis-behera-java`.
16. Report the PR URL and all verification results. **Do not merge** — wait for human review.

If GitHub authentication, permissions, or PR creation fails: **stop and report the problem clearly. Never claim a PR was created when it was not.**

## 4. Pull Requests, Reviews & Commits

### Pull requests

- Use [.github/PULL_REQUEST_TEMPLATE.md](../.github/PULL_REQUEST_TEMPLATE.md) in full — every PR must contain: **Summary · Problem being solved · Changes made · Implementation details · Tests executed · Test results · Documentation updated · Security considerations · Known limitations · Related issue or milestone · Reviewer checklist**.
- Link the issue/milestone (`Closes #123` where applicable). Keep PRs small and single-purpose; split unrelated work.
- **Merge criteria:** CI green (build + tests), review **approved by the non-author reviewer** (symmetric policy, §5), issue linked, no secrets/PII in diff, docs (`STATUS.md`, plus `PLANNING.md`/`DECISIONS.md`/`CHANGELOG.md` when applicable) updated in the same PR. Author cannot approve their own PR. Address all comments or reply with reasoning; resolve threads before merging. (A submitted review *request* is not an approval.)
- Merging is a **human** action after approval — agents and authors never auto-merge.

### Release workflow

```text
Normal development:  topic branch → PR (review: symmetric non-author reviewer, §5) → develop
Production release:  develop → release PR (review + passing checks) → main
```

### Commits

Conventional-style, imperative, scoped (see CONTRIBUTING.md):

```text
feat(campaigns): add pause/resume endpoints
fix(queue): prevent duplicate send on retry
docs(status): mark M8 queue processing complete
test(mail): add OAuth token refresh unit tests
```

- One logical change per commit; message explains *what and why* (issue ref in PR/body: `Refs #42` / `Closes #42` at merge).
- No "wip"/"fix stuff"/"updates" commits. **Never force-push** — not to `main`/`develop`, and not to a published topic branch either. Rebase only local, unpushed commits (e.g. onto updated `develop` before first push); once pushed, fix forward with new conventional commits.

## 5. Reviewer Requirements — Symmetric Two-Developer Policy

Reviewer selection is **conditional on the PR author's GitHub username**:

| PR author | Required reviewer |
|---|---|
| Debashish (`debashis-behera-java`) | Soubhagya (`soubhagya-behera`) |
| Soubhagya (`soubhagya-behera`) | Debashish (`debashis-behera-java`) |

- Request review from the required reviewer on every PR (GitHub UI or `gh pr create --reviewer <username>` with the username from the table above).
- **The PR author cannot approve their own PR.** A *submitted* review request is not an approval — approval exists only once the reviewer actually approves.
- Before requesting: **verify the selected reviewer has repository access** (a request GitHub rejects — e.g. non-collaborator — means access is missing; OpenCode must verify this, e.g. collaborator check returns HTTP 204) and **confirm GitHub accepts the review request**.
- **Never substitute another reviewer without authorization.** If the required reviewer is unavailable or the request fails, report it and ask the repository owner (`debashis-behera-java`) for instructions.
- **Do not auto-merge** — wait for human review and approval; merging (when criteria in §4 are met) is a human action.

## 6. Issues

- One issue per task/bug/feature, using the templates in `.github/ISSUE_TEMPLATE/` (bug report, feature request, task).
- Issues reference milestone + requirement ids where known (e.g. "M8, FR-SEND-02") and acceptance criteria from PLANNING.md.
- AI agents create/update issues only when instructed; agents always report issue numbers in their end-of-task summary.
- **External contributors — issue-first, prior approval:** Debashis and Soubhagya are the two primary maintainers and control scope, assignment, roadmap, review, approval, and merging. An external contributor proposes work by finding an existing issue or opening a new one and commenting with the problem, proposed solution, and intended scope, and must wait for explicit approval from either maintainer before implementing — see [CONTRIBUTING.md](../CONTRIBUTING.md) §External Contributors for the full workflow (not duplicated here). A maintainer confirms the scope and may assign the task; approved work then follows §3–§5 above (either maintainer may review external PRs; the symmetric policy in §5 applies to maintainer-authored PRs; the author never self-approves; no automatic merge). No particular issue label is required for a proposal to be considered.

## 7. Hard Rules

- **Never push or commit directly to `main` or `develop`. Never force-push. Never bypass review.** Every pushed branch has a PR; normal PRs target `develop`, only approved release PRs target `main`. (`main`/`develop` are *policy*-protected per §1A; GitHub-enforced protection per §1B is unverified — never claim GitHub blocks direct pushes until verified.)
- **No committing credentials, `.env` files, API keys, OAuth secrets, tokens, real resumes, or recruiter CSVs with personal data.** Verify with `git status`/`git diff --cached` before every commit. `.gitignore` is the first line of defense, not a guarantee — review the diff.
- Never rewrite published history. Do not mark work complete in `docs/STATUS.md`/`docs/PLANNING.md` until acceptance criteria are met and verified — for humans and agents alike.

## 8. Working With the AI Agent (OpenCode)

- Tasks given to the agent reference the mandatory reading (AGENTS.md §1) and the authorized milestone. The agent follows the §3 workflow end-to-end (branch → tests → docs → diff/secret check → commit → push → PR → review request to the symmetric reviewer (§5)) and reports: changed files, tests run + results, remaining issues, **PR URL + reviewer-request status** (AGENTS.md §5).
- The requesting developer reviews the agent's diff like any PR — agent output is never merged sight-unseen.
- Agent-suggested dependency/architecture changes require an ADR (DECISIONS.md) approved by a developer.

## 9. Communication Norms

- Decisions that affect architecture/process go in DECISIONS.md (ADR), not only in chat.
- Blockers go in `docs/STATUS.md` the same day they are confirmed, with the next action to unblock.
- Disagreements are resolved by writing the options + trade-offs into an issue/ADR draft — the record outlives the chat.
