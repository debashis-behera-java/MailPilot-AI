# MailPilot AI — Backend

Node.js + Express + TypeScript API (M1 backend foundation). Architecture:
[../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) · Planned API:
[../docs/API_DOCUMENTATION.md](../docs/API_DOCUMENTATION.md) · Decisions:
[../docs/DECISIONS.md](../docs/DECISIONS.md) (ADR-010).

## Requirements

- Node.js ≥ 20
- A PostgreSQL URL in `.env` is needed for `prisma generate`/later milestones;
  the M1 health endpoint itself does not connect to the database.

## Setup (local development)

```bash
cd backend
cp .env.example .env     # placeholder values; edit DATABASE_URL etc. as needed
npm install              # runs `prisma generate` via postinstall
npm run dev              # tsx watch — API on http://localhost:4000
```

Verify:

```bash
curl http://localhost:4000/api/v1/health
# {"success":true,"data":{"status":"ok"}}
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server with watch (`tsx`) |
| `npm run build` | Compile `src/` → `dist/` (`tsc`) |
| `npm start` | Run the built server (`node dist/index.js`) |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint |
| `npm test` | Vitest (unit + integration) |
| `npm run db:generate` | Regenerate Prisma client (models arrive in M2) |

## Layout

```text
src/
  index.ts            entry point: env → listen → graceful shutdown
  app.ts              createApp() factory (transport-agnostic; Vercel adapter seam for M12)
  routes/             HTTP wiring only (health in M1)
  middleware/         errorHandler, requestLogger, validate
  lib/                config (zod, fail-fast), logger (JSON + redaction), prisma, apiError, shutdown
tests/                Vitest + Supertest (health smoke, config, logger, errors, validate, shutdown)
prisma/schema.prisma  tooling only in M1 — models land in M2 (docs/DATABASE_DESIGN.md)
```

## Notes

- **Never commit `.env`** or real credentials — `.env.example` placeholders only.
- Errors use the standard envelope; 5xx never leak internals (see `src/middleware/errorHandler.ts`).
- No auth, Gmail, campaigns, or scheduling yet — those are M2+ (see `../docs/PLANNING.md`).
