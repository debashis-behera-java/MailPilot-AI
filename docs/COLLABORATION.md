# Collaboration — MailPilot AI (Two Developers)

GitHub is the source of truth. OpenCode is used as an AI coding agent by both developers; the same rules bind humans and agents (see AGENTS.md).

## 1. Branches

| Branch | Purpose | Rules |
|---|---|---|
| `main` | Stable, releasable | **No direct commits.** Only merged via reviewed PR from `develop` (or hotfix path below). Always green. |
| `develop` | Integration branch | Day-to-day target for feature/fix/docs PRs. Always buildable. |
| `feature/<short-name>` | New functionality | Branch from `develop`; PR back into `develop`. |
| `fix/<short-name>` | Bug fixes | Branch from `develop` (or `main` for release hotfixes — then PR to both). |
| `docs/<short-name>` | Documentation changes | Branch from `develop`; PR into `develop`. |

Examples: `feature/gmail-oauth`, `fix/queue-duplicate-send`, `docs/architecture-scheduling`.

## 2. Pull Requests & Reviews (Required)

- **Every change lands via pull request.** Direct pushes to `main` are prohibited; direct pushes to `develop` are discouraged — use PRs consistently so the other developer (and agents) have a reviewable record.
- Use [.github/PULL_REQUEST_TEMPLATE.md](../.github/PULL_REQUEST_TEMPLATE.md): link the issue, describe the change, list tests run + results, list docs updated, call out risks/open questions.
- **Code reviews:** the other developer reviews every PR before merge. With a two-person team this is lightweight but **mandatory** — author cannot approve their own PR. Address all comments or reply with reasoning; resolve threads before merging.
- **Merge criteria:** CI green (build + tests), review approved, issue linked, no secrets/PII in diff, docs (`STATUS.md`, and `PLANNING.md`/`DECISIONS.md`/`CHANGELOG.md` when applicable) updated in the same PR.
- Keep PRs small and single-purpose; split unrelated work. Large PRs get extra scrutiny/splitting requests.

## 3. Commit Messages (Meaningful)

Conventional-style, imperative, scoped (see CONTRIBUTING.md):

```text
feat(campaigns): add pause/resume endpoints
fix(queue): prevent duplicate send on retry
docs(status): mark M8 queue processing complete
test(mail): add OAuth token refresh unit tests
```

- One logical change per commit; message explains *what and why* (issue ref in PR/body: `Refs #42` / `Closes #42` at merge).
- No "wip"/"fix stuff"/"updates" commits on shared branches. (Local WIP commits before opening a PR are fine; squash/rebase policy: merge method decided by the pair and kept consistent — prefer rebasing feature branches onto `develop` over noisy merges.)

## 4. Issues

- One issue per task/bug/feature, using the templates in `.github/ISSUE_TEMPLATE/` (bug report, feature request, task).
- Issues reference milestone + requirement ids where known (e.g. "M8, FR-SEND-02") and acceptance criteria from PLANNING.md.
- AI agents create/update issues only when instructed; agents always report issue numbers in their end-of-task summary.

## 5. Hard Rules

- **No direct commits to `main`.**
- **No committing credentials, `.env` files, API keys, OAuth secrets, tokens, real resumes, or recruiter CSVs with personal data.** Verify with `git status`/`git diff --cached` before every commit. `.gitignore` is the first line of defense, not a guarantee — review the diff.
- Never force-push shared branches (`main`, `develop`) or rewrite published history without both developers agreeing.
- Do not mark work complete in `docs/STATUS.md`/`docs/PLANNING.md` until acceptance criteria are met and verified — for humans and agents alike.

## 6. Working With the AI Agent (OpenCode)

- Tasks given to the agent reference the mandatory reading (AGENTS.md §1) and the authorized milestone. The agent reports: changed files, tests run + results, remaining issues (AGENTS.md §5).
- The requesting developer reviews the agent's diff like any PR — agent output is never merged sight-unseen.
- Agent-suggested dependency/architecture changes require an ADR (DECISIONS.md) approved by a developer.

## 7. Communication Norms

- Decisions that affect architecture/process go in DECISIONS.md (ADR), not only in chat.
- Blockers go in `docs/STATUS.md` the same day they are confirmed, with the next action to unblock.
- Disagreements are resolved by writing the options + trade-offs into an issue/ADR draft — the record outlives the chat.
