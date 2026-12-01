# AGENTS.md

## Token & Output Discipline (Highest Priority)
- Strictly conserve tokens. Be concise, direct, and skip greetings, summaries, or post-code explanations unless explicitly asked.
- Output ONLY changed code snippets or unified diffs—never rewrite entire files unless asked.
- NEVER read `node_modules` (EXCEPT `web/node_modules/next/dist/docs/` when writing Next.js 16 code), `.next`, `dist`, `package-lock.json`, or `.git`.
- Do NOT scan the whole repository. Read ONLY the files explicitly mentioned by the user plus the single relevant doc in `docs/`.
- Run terminal commands only when necessary and suppress verbose logs.

## Source of truth
- Two independent Node apps, no workspace/root manifest: `web/` (Next.js 16.4.6, React 19, Tailwind v4, shadcn/ui) and `api/` (Express 5, ESM, MongoDB Atlas, Better Auth). No CI, no root README, no test framework anywhere. `api`'s `npm test` is `exit 1` by design — never claim tests passed.
- `docs/` is the approved v2 baseline. `docs/architecture/ADR/README.md` supersedes older v1 proposals (`ADR-0001-modular-monolith.md` approves separate client/server deployments).
- Read only the single doc relevant to the task: behavior (`requirements/SRS.md`, `USE_CASES.md`, `ACCEPTANCE_CRITERIA.md`, `domain/BUSINESS_RULES.md`); structure (`architecture/SYSTEM_ARCHITECTURE.md`, relevant ADRs); HTTP (`api/API_DESIGN.md`, `api/openapi.yaml`); Mongo/transactions (`database/DATABASE_DESIGN.md`, `COLLECTION_SCHEMAS.md`, `TRANSACTION_STRATEGY.md`, `INDEX_STRATEGY.md`); scope/tests (`product/PRODUCT_DISCOVERY.md`, `planning/MILESTONES.md`, `TASK_BREAKDOWN.md`, `EPICS.md`).
- Do not invent requirements or change approved technologies. Open/deferred inputs (`AMB-*`, `DAMB-001`, `PLAN-D-01..12`, missing `TEST_STRATEGY.md`) need an owner/decision before encoding behavior; see M0 in `docs/planning/MILESTONES.md`.

## Commands (run inside the app dir)
- `web/`: `npm run typecheck` → `npm run lint` → `npm run build` (verify in this order before claiming done). Format first: `npx prettier --write <files>`.
- `web/` lint trap: `react-hooks/set-state-in-effect` fails the build — never set state synchronously in an effect (guard image `onLoad` with `img.complete`).
- `api/`: `npm run dev` = `tsx watch src/server.ts` on port 5000; `npm run typecheck`. `npm run build` fails due to missing `tsconfig.build.json` — use `typecheck`. `api/.env` (`DB_USER`, `DB_PASS`) is tracked and not gitignored.

## Quirks
- Next.js 16.4.6 is a breaking-change release: check `web/node_modules/next/dist/docs/` before writing Next code. Keep the `<!-- BEGIN:nextjs-agent-rules -->` block in `web/AGENTS.md`.
- `web/app/globals.css` (Tailwind v4 `@import "tailwindcss"` + `@theme inline`) holds brand tokens (`--color-navy-*`, `--color-signal-*`) and custom classes. Add new colors there, not inline.
- `api/` ESM: `"type": "module"` + `module: nodenext` + `rewriteRelativeImportExtensions` — relative imports MUST end in `.ts` (`import app from "./app.ts"`). `/api/v1` prefix is set in `app.ts`, not per-route.
- `api/src/modules/` currently has code only for `train`, `payment`, `availability`; the rest are `.gitkeep` placeholders. Root `.gitignore` contains only `node_modules`.
- Animations use `motion` (`motion/react`, not `framer-motion`) with `useReducedMotion()`. Social brand icons are hand-built SVGs (`lucide-react` v1 has none).

## Boundaries
- Preserve two Vercel deployables: `web/` and `api/`. `/api/v1` is the API surface; Better Auth owns `/api/auth/*`. No shared package exists yet.
- Server layering is mandatory: handler → one application service → domain module → repository/adapter. Modules: `identity`, `catalog`, `availability`, `booking`, `payment`, `notification`, `admin`, `platform`. Domain modules import no UI or provider SDKs; MongoDB access stays in repositories.
- Auth and roles are server-owned: derive `userId` and role from session, never request; enforce permission matrix server-side; reject client-supplied `role`, `status`, `capacity`, `confirmedCount`, or `bookingReference`. Passengers cannot read others' bookings.

## Correctness & MVP guardrails
- MongoDB is the source of truth for seat availability: `trains.confirmedCount` is the only counter; remaining seats are derived. Availability reads are advisory, never cached/reserved. Increment `confirmedCount` only inside payment-success transaction while `confirmedCount + quantity <= capacity` (`database/TRANSACTION_STRATEGY.md`).
- Protect booking consistency and payment idempotency with documented idempotency keys/unique indexes, bounded retry, and verified provider-success handling. Non-success statuses log `NO_OP`; duplicate/unknown transaction IDs log `200` no-ops; side effects run only after commit. Use exact `PAID_UNCONFIRMED` notice from `BUSINESS_RULES.md` BINV-010/UC-008.
- Do not add holds, capacity edits, cancellations/refunds, refund tracking/admin exception views, waitlist, seat numbers/classes, per-user limits, staff-created/amended bookings, Redis/caches, background jobs, email retry/outbox, TTL/audit collections, or deferred MVP behavior (`PRODUCT_DISCOVERY.md`, `SYSTEM_ARCHITECTURE.md` AD-006/AD-010).
- Ask approval before architectural changes, new dependencies, or destructive operations.

# Project Rules: railway-express-tickets
- Stack: Next.js,shadcn TypeScript, Express.js, MongoDB Atlas, Better Auth.
- Strictly conserve tokens. Be concise and direct.
- NEVER read `node_modules`, `.next`, `dist`, `package-lock.json`, or `.git`.
- Read ONLY the specific files I mention or the exact lines needed. Do not scan the whole repository.
- Output ONLY changed code snippets or unified diffs—never rewrite entire files unless asked.
- Skip greetings, summaries, and post-code explanations unless I explicitly ask "explain".
- Run terminal commands only when necessary, and suppress verbose logs