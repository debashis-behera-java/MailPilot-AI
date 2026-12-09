# MailPilot AI — Frontend

React + Vite + TypeScript + Tailwind CSS app (M1 foundation). Architecture:
[../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) · API contract:
[../docs/API_DOCUMENTATION.md](../docs/API_DOCUMENTATION.md) · Status:
[../docs/STATUS.md](../docs/STATUS.md).

> **Scope:** foundation only — app shell, routing, API client, health widget,
> and tests. No auth (M2), Gmail (M3), recruiters/resumes/templates/campaigns
> (M4–M7), scheduling, or analytics yet. The matching backend foundation is
> merged on `develop` (`../backend`); this frontend integrates
> with it purely through the documented API contract + `VITE_API_BASE_URL`.

## Requirements

- Node.js ≥ 20

## Setup (local development)

```bash
cd frontend
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:4000/api/v1 (default works too)
npm ci
npm run dev            # http://localhost:5173
```

The home page probes `GET /api/v1/health` on the backend — run the backend
(`../backend`) on port 4000 to see “Backend: OK”; otherwise the widget
shows its unavailable/error state (by design, never a fake success).

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server (port 5173) |
| `npm run build` | Typecheck + production build → `dist/` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint |
| `npm test` | Vitest + Testing Library (jsdom) |
| `npm audit --audit-level=critical` | Dependency audit gate (also in CI) |

## Layout

```text
src/
  main.tsx            entry: StrictMode + BrowserRouter
  App.tsx             route composition (layout → Home / Not Found)
  pages/              HomePage, NotFoundPage (feature pages arrive per milestone)
  components/
    layout/AppLayout  responsive shell (header/nav/main/footer)
    HealthStatus      backend connectivity widget (loading/ok/error states)
  lib/
    config.ts         VITE_API_BASE_URL resolution (no secrets in frontend env)
    apiClient.ts      fetch client: runtime envelope validation, ApiError, whole-request timeout + caller cancellation; getHealth()
  test/setup.ts       jest-dom matchers
```

## Key decisions (frontend foundation)

- **Standalone `frontend/` package** (no npm workspaces yet) — mirrors the
  backend's standalone layout (ADR-010, merged backend in `../backend`);
  workspace/shared-docs consolidation is a separate authorized decision.
- **React Router** (`react-router-dom`) for the documented route-based shell,
  with only foundation routes in M1; feature routes are added by their milestones.
- **Tailwind CSS v3** via PostCSS (`tailwind.config.js`) — explicit config,
  utility styling only; design tokens/components grow with feature milestones.
- **API base URL via `VITE_API_BASE_URL`** defaulting to
  `http://localhost:4000/api/v1`; frontend holds no tokens/secrets (auth in M2).
- **Tests:** Vitest + jsdom + Testing Library (config, API client, HealthStatus
  states, routing shell). E2E (Playwright) remains a later-milestone item per
  docs/TESTING_STRATEGY.md.

## Notes

- **Never commit `.env`** or real credentials — `.env.example` placeholders only.
- Authorization is always server-side; client route guards (later) are UX only.
