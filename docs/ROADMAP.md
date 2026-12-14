# Roadmap — MailPilot AI

Milestones M0–M12, plus the unnumbered **M-OSS (Open Source Readiness)** milestone between M1 and M2 (see the table; it does not renumber M0–M12 and is not drawn in the M0–M12 diagram below). **Detailed tasks/dependencies/acceptance criteria/testing live in [PLANNING.md](PLANNING.md)**; live state in [STATUS.md](STATUS.md). As of 2026-12-14, M0 and M1 are complete (backend PR #2 + frontend PR #3 merged; M1 integration consolidated); M-OSS PR-A (PR #5) and PR-B (PR #6, merged `b1951d6`) are merged and PR-C is in progress; M2–M12 have nothing merged into `develop` yet (open PR #7 is a separate M2.1 proposal whose latest reviewed head `084449e` is formally approved by `soubhagya-behera` with CI passing; GitHub reports it mergeable, but it remains open, unmerged, and not yet integrated into `develop` — see [STATUS.md](STATUS.md)). M2 remains pending on `develop`, and PR-C remains the current M-OSS review priority.

```mermaid
flowchart LR
    M0[M0 Docs ✅] --> M1[M1 Setup ✅]
    M1 --> M2[M2 Auth]
    M2 --> M3[M3 Gmail OAuth]
    M3 --> M4[M4 Recruiters/CSV]
    M4 --> M5[M5 Resumes]
    M4 --> M6[M6 Templates]
    M5 --> M7[M7 Campaigns]
    M6 --> M7
    M7 --> M8[M8 Queue/Scheduling]
    M8 --> M9[M9 Gmail Sending]
    M9 --> M10[M10 Tracking/Replies]
    M10 --> M11[M11 Hardening/Testing]
    M11 --> M12[M12 Production]
    M3 -.-> M9
```

| Milestone | Title | One-line outcome | Status (2026-12-14) |
|---|---|---|---|
| M0 | Documentation and project foundation | Complete docs foundation (this set) | ✅ Complete |
| M1 | Repository and application setup | Runnable frontend + backend foundations, Prisma tooling (no live DB in M1), env config, consolidated CI, health check | ✅ Complete (PR #2 backend + PR #3 frontend merged; Prisma tooling only — models in M2) |
| M-OSS | Open Source Readiness (unnumbered, between M1 and M2) | Apache-2.0 license; maintainer-led issue-first contribution workflow; consistent planning record | 🔄 In progress — PR-A (PR #5, merged `c2612a7`) + PR-B (PR #6, merged `b1951d6`) done; PR-C in progress. Formal Code of Conduct / root security-reporting policy deferred (not part of completion) |
| M2 | Authentication | Register/login/JWT; Prisma schema for users (+ core tables as needed) | ⬜ Pending on `develop` (open PR #7, latest reviewed head `084449e`, is formally approved by `soubhagya-behera` with CI passing but remains unmerged and not yet integrated into `develop`; PR-C remains the current M-OSS review priority) |
| M3 | Gmail OAuth integration | Connect/disconnect Gmail; encrypted tokens; status/refresh | ⬜ Pending |
| M4 | Recruiter management & CSV import | CRUD + validated/deduped CSV import with report | ⬜ Pending |
| M5 | Resume management | Upload/validate/store/list/download/delete (owner-only) | ⬜ Pending |
| M6 | Email template management | Template CRUD + placeholder vocabulary/rendering | ⬜ Pending |
| M7 | Campaign management | Create/edit/lifecycle (draft/start/pause/resume/cancel) + suppression-aware materialization | ⬜ Pending |
| M8 | Scheduling & queue processing | DB queue, leases/idempotency, processor endpoint, cron/external tick | ⬜ Pending |
| M9 | Gmail sending integration | Personalized send with attachment, quota deferral, error mapping | ⬜ Pending |
| M10 | Delivery tracking & reply detection | Logs, statuses (sent/failed/bounced/replied-where-detected), analytics, suppression automation | ⬜ Pending |
| M11 | Security hardening & testing | Full security suite, audits, redaction/rate-limit verification, regression pass | ⬜ Pending |
| M12 | Production deployment | Verified hosting/Postgres/OAuth/cron config; checklist; smoke tests | ⬜ Pending |

## Milestone Principles

- **Sequential by dependency** (diagram above); M5/M6 may proceed in parallel after M4, M7 depends on both.
- **No milestone is "done"** until its PLANNING.md acceptance criteria + testing requirements are met and STATUS.md is updated.
- **Future ideas** (AI drafting, non-Gmail providers, teams/admin, dedicated worker) are post-M12 candidates requiring requirements + ADRs — see PROJECT_OVERVIEW.md §6–7.
