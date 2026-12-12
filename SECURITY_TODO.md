# Security TODO — API review

Last updated: 2026-12-12
Scope: `api/src` (server), plus the Next.js proxy routes that touch payments.
Client-side review: see `SECURITY_TODO_CLIENT.md`.

Status legend: `[ ]` open · `[~]` in progress · `[x]` done · `[!]` blocked (needs decision/owner)

---

## Progress

| # | Severity | Issue | Status |
|---|----------|-------|--------|
| 1 | P0 | Payment confirmation forgery (free tickets) | `[x]` |
| 2 | P0 | Credentials leaked in git history | `[ ]` |
| 3 | P1 | Public dump of all payments | `[x]` |
| 4 | P1 | Unauthenticated / unscoped payment init | `[x]` |
| 5 | P1 | Seat counter never incremented (overselling, no audit row) | `[ ]` |
| 6 | P1 | Operator IDOR on bookings / passenger PII | `[~]` |
| 7 | P2 | Auth ignores Better Auth cookie signature | `[ ]` |
| 8 | P2 | No CSRF defense | `[ ]` |
| 9 | P2 | No rate limiting (paid LLM + DB abuse) | `[ ]` |
| 10 | P2 | `previousInteractionId` not bound to user | `[ ]` |
| 11 | P2 | PII sent to Gemini with `store: true` | `[ ]` |
| 12 | P2 | Verbose logging of gateway/PII payloads | `[ ]` |
| 13 | P2 | No security headers / CORS policy | `[ ]` |
| 14 | P3 | Unbounded list endpoints | `[ ]` |
| 15 | P3 | Missing input length caps | `[ ]` |
| 16 | P3 | DB connection failure swallowed | `[ ]` |

Done this round: 1, 3, 4, and the payment-data scope part of 6 (chat tool).
Note: `cancel_url` hardcode was also fixed while touching the payment route.

---

## P0 — do first

### 1. Payment confirmation forgery — `[x]`
Free tickets were possible by posting `{ bookingId }` to `/payments/ipn` or `/payments/success`, because validation was skipped when `value_a` was absent. The `val_id` path also never checked amount/tran/booking.
- Fixed in `api/src/modules/payment/payment.route.ts` (`confirmBooking`) and `web/app/api/payments/result/route.ts`.
- Callback now requires `value_a` + `val_id` + `tran_id`, calls SSLCommerz `validate`, and pins transaction, amount, currency, and booking id.
- `/init` persists the gateway `tran_id` on the booking (`providerTransactionId`).
- Done when: a `{ bookingId }`-only POST to `/payments/success` returns failure and the booking stays `PENDING_PAYMENT`.

### 2. Secrets in git history — `[ ]`
`api/.env` was committed in `ef992c0` (2026-11-30) and deleted in `907ce9a` (2026-12-09). The blobs remain.
- Exposed: `DB_USER`, `DB_PASS`, `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASS`, `GEMINI_API_KEY`.
- Steps:
  - [ ] Rotate the Mongo Atlas database user/password.
  - [ ] Rotate the SSLCommerz store credentials.
  - [ ] Rotate the Gemini API key.
  - [ ] Update the local/Vercel env vars.
  - [ ] If the repo was ever pushed: purge history (`git filter-repo`) and force-push, or treat the repo as compromised.
- Done when: old credentials no longer authenticate and history no longer contains the file.

---

## P1

### 3. Public dump of all payments — `[x]`
`GET /api/v1/payments` returned every payment unauthenticated.
- Fixed: `requireAuth` + `requireRole("admin")` in `payment.route.ts`.
- Done when: anonymous → 401, passenger/operator → 403, admin → 200.

### 4. Unauthenticated / unscoped payment init — `[x]`
`POST /api/v1/payments/init` accepted any `bookingId`.
- Fixed: `requireAuth`; passengers can only init their own booking (404 otherwise); non-`PENDING_PAYMENT` → 409.
- Done when: passenger cannot init someone else's booking; sessionless request → 401.

### 5. Seat counter integrity — `[ ]`
`train.confirmedCount` is never incremented, and `payments` is never written. Remaining seats therefore never drop, and there is no audit trail.
- Where: `api/src/modules/booking/booking.service.ts:25`, `api/src/modules/payment/payment.route.ts` (`confirmBooking`).
- Required (per `docs/database/TRANSACTION_STRATEGY.md`):
  - [ ] On verified payment, open a Mongo session/transaction.
  - [ ] Conditional `$inc confirmedCount` where `confirmedCount + quantity <= capacity`.
  - [ ] If seats are gone: set `PAID_UNCONFIRMED` + exact refund notice (`BINV-010` / UC-008).
  - [ ] Insert the `payments` row.
  - [ ] Run side effects only after commit; log `NO_OP` for non-success/duplicate callbacks.
- Done when: concurrent confirms cannot exceed capacity; a payment row exists per confirmed booking.

### 6. Operator IDOR on bookings / passenger PII — `[~]`
Payment data scope fixed (operators see only the latest payment via chat; admins only for the full list). Booking reads are still unscoped.
- Done:
  - [x] `GET /bookings?trainId=` — operators are scoped to trains they created.
  - [x] `GET /bookings/:bookingId` — operators get 404 for other operators' trains.
  - [x] Chat `get_booking_details` uses the same scoping.
- Remaining:
  - [ ] Scope `/admin/summary` for operators (aggregate currently network-wide).
- Done when: operator A gets 403/404 for operator B's train/booking.

---

## P2

### 7. Auth ignores Better Auth signature — `[ ]`
`auth.middleware.ts:45-68` splits the cookie token and looks it up directly, bypassing Better Auth's signed-cookie verification.
- [ ] Use `auth.api.getSession()` or verify the HMAC.
- [ ] Accept only `__Secure-` cookie names in production.
- Done when: a manually constructed cookie without a valid signature is rejected.

### 8. No CSRF defense — `[ ]`
Cookie-authenticated state-changing POSTs (`/bookings`, `/payments/init`) with `urlencoded` parsing and no Origin/CSRF check.
- [ ] Verify `Origin`/`Referer` on state-changing routes, or add a CSRF token.
- Done when: cross-origin form POST is rejected.

### 9. No rate limiting — `[ ]`
Public chat calls a paid LLM (`store: true`, up to 4 tool hops); bookings/payment init are also unthrottled.
- [ ] Per-IP limits on `/chats/*`, `/bookings`, `/payments/init`.
- [ ] Set `trust proxy` correctly for the deployment.
- Done when: bursts are throttled without affecting normal use.

### 10. `previousInteractionId` not bound to user — `[ ]`
`chat.routes.ts:15-16`, `chat.service.ts:54` — a leaked interaction id can resume another user's conversation and tool results.
- [ ] Store interaction id → user id server-side and reject mismatches.
- Done when: user A cannot resume user B's interaction.

### 11. PII sent to Gemini with `store: true` — `[ ]`
Tool results include passenger names, transaction ids, and amounts.
- [ ] Decide retention/compliance policy.
- [ ] Use `store: false` or redact before sending.
- Done when: no PII is retained by the model provider without an approved policy.

### 12. Verbose logging — `[ ]`
`console.log` of the gateway `validate` payload and raw driver errors can leak card/customer data.
- [ ] Log ids/status only; scrub PII from errors.
- Done when: no sensitive fields appear in logs.

### 13. Security headers / CORS — `[ ]`
`cors` is installed but unused; no `helmet`, no `x-powered-by` disable.
- [ ] Add `helmet`.
- [ ] Add an explicit CORS allowlist before exposing the API directly.
- Done when: headers are present and only approved origins can call the API.

---

## P3 — cleanup

### 14. Unbounded list endpoints — `[ ]`
`GET /trains` and `GET /payments` return everything.
- [ ] Add pagination/limits.

### 15. Missing input length caps — `[ ]`
Passenger names and train fields are only bounded by the 100 kb body limit.
- [ ] Add max lengths in `booking.validation.ts` and `train.validation.ts`.

### 16. DB connection failure swallowed — `[ ]`
`server.ts:5-7` + `db.ts:11-13` keep listening when Mongo fails.
- [ ] Fail fast / exit on startup connection error.

---

## Suggested order
1. #2 rotate credentials (today, independent of code).
2. #5 seat counter transaction (highest remaining correctness/security risk).
3. #6 operator IDOR.
4. #7, #8, #9.
5. Rest as hardening.

## Verification checklist (run after each change)
- `api`: `npm run typecheck`
- `web`: `npm run typecheck` → `npm run lint` → `npm run build`
- Manual: anonymous vs passenger vs operator vs admin against each changed route.
- Reminder: `api`'s `npm test` is `exit 1` by design — do not claim tests passed.
