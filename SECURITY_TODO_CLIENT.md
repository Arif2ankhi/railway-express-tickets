# Security TODO — Client review

Last updated: 2026-12-12
Scope: `web/` — pages, forms, client components, Next.js API proxies, auth config.
Companion: `SECURITY_TODO.md` (server-side).

Status legend: `[ ]` open · `[~]` in progress · `[x]` done · `[!]` blocked

---

## Progress

| # | Severity | Issue | Status |
|---|----------|-------|--------|
| C1 | High | Open redirect via `next` (backslash bypass) | `[x]` |
| C2 | High | Operator tickets page exposes other operators' passenger PII | `[x]` |
| C3 | Medium | Booking page trusts URL fare/name/seats (UI spoofing) | `[x]` |
| C4 | Medium | Missing security headers / CSP / clickjacking protection | `[x]` |
| C5 | Medium | Avatar validation is client-only; arbitrary image stored and rendered | `[x]` |
| C6 | Low | Payment redirect trusts API-provided URL | `[x]` |
| C7 | Low | Chat markdown links / no client-side length cap | `[x]` |
| C8 | Low | Auth form/config gaps (verification, Google button, last admin) | `[~]` |
| C9 | Low | Server-only modules lack `server-only` guard | `[x]` |
| C10 | Low | Public GET proxy forwards the session cookie | `[x]` |

---

## C1 — Open redirect via `next` — `[x]` (High)

`web/lib/navigation.ts:1-5` accepts any value starting with `/` but not `//`. A value like `/\evil.com` passes, and URL normalization resolves it to `https://evil.com/` (verified with Node's `URL`). It is then used by:
- `web/app/(auth)/sign-in/page.tsx:23,37,54,76`
- `web/app/(auth)/sign-up/page.tsx:18,29`
- `web/components/auth/sign-in-form.tsx:37` (`router.push(next)`)
- `web/components/auth/sign-in-form.tsx:45` / `sign-up-form.tsx:76` (Google `callbackURL`)
- `web/components/auth/google-sign-in.ts:6`

Exploit: send `/sign-in?next=/\evil.com`; after login the user lands on an attacker site (phishing).

Steps:
- [x] Replace `safeNextPath` with a strict check: reject `\`, control chars, encoded backslashes (`%5c`), and any value whose `new URL(value, origin)` has a different origin.
- [x] Keep only path + search + hash from the parsed URL.
- [x] Re-check the Google `callbackURL` against the same rule (better-auth also has explicit `trustedOrigins`).
- Done when: `/sign-in?next=/\evil.com`, `/%5cevil.com`, `//evil.com` all fall back to `/dashboard`.

---

## C2 — Operator tickets page exposes other operators' PII — `[x]` (High)

`web/app/dashboard/trains/[trainId]/tickets/page.tsx:42-50` only checks role (`/dashboard/trains`), then calls `getBookingsByTrain(trainId)` with any id from the URL. The API currently returns every booking for that train, so client navigation to another operator's train renders passenger names and totals.
This is the client exposure of server issue #6 — fix server-side first, then tighten the UI.

Steps:
- [x] Server: scope operator reads to trains they created (`canManageTrain`).
- [ ] Client: hide the “View tickets” link for trains the operator does not own (needs `createdBy` in the train payload) — optional polish.
- [x] Unauthorized reads return an empty list / 404 (same as “not found”).
- Done when: operator A cannot see operator B's train tickets even by editing the URL.

---

## C3 — Booking page trusts URL params for fare/train/seats — `[x]` (Medium)

`web/app/booking/[trainId]/page.tsx:81-94,168-174` builds the displayed train name, fare and seats from `searchParams` (`name`, `number`, `fare`, `seats`). `SearchPanel` generates those params from API data, but they are tamperable.
Impact: a crafted link can display a fake fare/route/seats. Payment still uses the DB fare on the payment page, but the user can be misled (social engineering / support disputes).
- [x] Fetch the train by `trainId` server-side (or via `GET /api/v1/trains/:id`) and ignore client-supplied `name`/`number`/`fare`/`seats`.
- [x] Keep only `date` and `passengers` from the query string.
- Done when: `/booking/<id>?fare=1` still shows the real fare.

---

## C4 — Missing security headers — `[x]` (Medium)

`web/next.config.ts` is empty. No CSP, HSTS, `X-Frame-Options`/`frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`; `X-Powered-By` is not disabled.
Relevant because the app renders LLM markdown and user-supplied avatars — CSP is the main defense-in-depth if a render bug appears.

Steps:
- [x] Add `async headers()` in `next.config.ts` for `/:path*` with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` (camera/mic/geolocation off).
- [x] Add HSTS in production only.
- [x] Add a CSP, starting in report-only mode (Next inline scripts need care — nonce or `'unsafe-inline'` until migrated).
- [x] Set `poweredByHeader: false`.
- [ ] Verify with `curl -I` and promote CSP to enforcing once the reports are clean.
- Done when: `curl -I` shows the headers and the app still works.

---

## C5 — Avatar validation is client-only — `[x]` (Medium)

`web/components/auth/sign-up-form.tsx:14,23-45` enforces `image/*` and 1 MB only in the browser, then sends a base64 data URL through `signUp.email({ image })` (`web/lib/auth.ts:20-30`). Anyone calling the auth API directly can bypass it.
Risks: multi-MB images stored in `user.image` (Mongo 16 MB doc limit, huge session payloads), `image/svg+xml` accepted, or an arbitrary remote URL that every viewer/admin browser fetches (tracking pixel, IP leak, mixed content).
- [x] Validate size and MIME server-side (allow `image/jpeg`, `image/png`, `image/webp`; reject SVG and non-`data:`/non-HTTPS values).
- [ ] Prefer storing files in object storage and keeping only a URL in the user record (needs approval).
- [x] Keep rendering in `<img>` context only (never background/`<object>`).
- Done when: direct API signup with a 10 MB image or SVG is rejected.

---

## C6 — Payment redirect URL not validated — `[x]` (Low)

`web/components/payment/pay-now-button.tsx:32` calls `window.location.assign(result.url)` with whatever the API returns. The API pulls it from SSLCommerz, but a misconfiguration/compromise becomes a client-side open redirect (worse without HSTS).
- [x] Require `https:` and a host matching the SSLCommerz sandbox/live domain before redirecting; otherwise show an error.

---

## C7 — Chat markdown links / input cap — `[x]` (Low)

`web/components/dashboard/chat-markdown.tsx:17-26` renders LLM-provided links with `target="_blank"` and `rel="noreferrer"` (missing `noopener`, though `noreferrer` implies it in modern browsers). `react-markdown` v10 already escapes raw HTML and sanitizes unsafe protocols, so this is defense-in-depth.
- [x] Restrict link protocols to `http:`/`https:` explicitly (`urlTransform`).
- [x] Add `rel="noopener noreferrer"` and consider showing the target host.
- [x] Add a client-side `maxLength` on the textarea (server already caps at 1000).
- Note: assistant content is not injected via `dangerouslySetInnerHTML` — good.

---

## C8 — Auth form/config gaps — `[~]` (Low)

- `web/lib/auth.ts:16-18` enables email/password but not email verification; password policy is only `minLength={8}` in the form.
- `web/components/auth/google-button.tsx` is always shown, but `GOOGLE_CLIENT_ID`/`SECRET` are empty in `web/.env`, so clicking it fails (`auth.ts:5-11` gate).
- `web/app/dashboard/users/actions.ts:20-28` lets an admin change their own role or demote the last admin, locking out role management.
- [ ] Enable email verification (needs an email provider — decision pending).
- [ ] Require a stronger password policy (product decision).
- [x] Render the Google button only when the provider is configured.
- [x] Block self-demotion and last-admin demotion.
- [x] Set `trustedOrigins` explicitly (cookies remain Better Auth defaults: `HttpOnly`, `SameSite=Lax`, `Secure` in production).

---

## C9 — Server-only modules lack a guard — `[x]` (Low)

`web/lib/db.ts`, `web/lib/auth.ts`, `web/lib/users.ts`, `web/lib/admin.ts` access Mongo/auth and are imported by server components/actions. Nothing prevents a future client component from importing them (Next would usually fail the build, but the error can be confusing and risky).
- [x] Add `import "server-only"` at the top of each.

---

## C10 — Public GET proxy forwards the session cookie — `[x]` (Low)

`web/app/api/trains/route.ts:10` forwards the user's cookie to the public `/api/v1/trains` endpoint; the data is public, so this only spreads credentials unnecessarily.
- [x] Do not forward `cookie` on the public GET (keep it on POST).

---

## Suggested order
1. C1 (open redirect) — small, high impact.
2. C2 together with server #6 (operator IDOR).
3. C3 (fare spoofing).
4. C4 (headers/CSP).
5. C5, then C6–C10.

## Verification
- `web`: `npm run typecheck` → `npx eslint <changed files>` → `npm run build`
- Manual: anonymous / passenger / operator / admin on each changed page.
- Reminder: full `web` lint currently fails on pre-existing `components/ui/carousel.tsx` and `hooks/use-mobile.ts`; do not treat that as caused by these changes.
