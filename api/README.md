# Railway Express — API

Backend service for **Railway Express**, a railway ticket booking platform. It provides train search, seat availability, booking management, SSLCommerz payment processing, admin reporting and an AI travel assistant — built on Express 5, TypeScript and MongoDB Atlas.

<p>
  <a href="https://YOUR-API-LIVE-URL"><img alt="Live API" src="https://img.shields.io/badge/Live%20API-Visit-14b8a6?style=flat-square"></a>
  <a href="https://github.com/YOUR-USERNAME/railway-express-tickets-api"><img alt="Repository" src="https://img.shields.io/badge/GitHub-Repository-181717?style=flat-square&logo=github"></a>
  <img alt="Node" src="https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-ESM-3178C6?style=flat-square&logo=typescript&logoColor=white">
</p>

> **Links**
> - 🔗 **Live API:** https://YOUR-API-LIVE-URL
> - 📦 **Repository:** https://github.com/YOUR-USERNAME/railway-express-tickets-api
> - 🖥️ **Web client:** https://github.com/YOUR-USERNAME/railway-express-tickets-web

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Authentication & Roles](#authentication--roles)
- [Booking & Payment Flow](#booking--payment-flow)
- [Deployment](#deployment)
- [Roadmap](#roadmap)

---

## Overview

The API is a stateless REST service consumed by the Railway Express web client. Its responsibilities include:

- **Train catalog** — create and list scheduled trains with routes, fares and capacity.
- **Seat availability** — read-only availability checks plus a Server-Sent Events stream for live updates.
- **Bookings** — transactional booking creation with seat-capacity enforcement and reference generation.
- **Payments** — SSLCommerz checkout initialization, success/IPN callbacks, failure handling and idempotent verification.
- **Admin** — platform summary metrics for administrators.
- **AI assistant** — a Gemini-powered chat endpoint with tool access to the catalog and availability data.

Seat availability is always derived from MongoDB (`trains.confirmedCount` vs `capacity`). Reads are advisory and never reserve seats; the counter is only incremented inside a successful payment transaction.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Runtime | Node.js (ESM, `"type": "module"`) |
| Language | TypeScript (`nodenext`, strict mode, `erasableSyntaxOnly`) |
| Framework | Express 5 |
| Database | MongoDB Atlas (`mongodb` driver) |
| Auth | Better Auth sessions (validated server-side) |
| Payments | SSLCommerz (LTS) |
| AI | Google Gen AI SDK (Gemini) |
| Config | `dotenv` |
| Tooling | `tsx` (watch mode), `tsc --noEmit` for type checking |

---

## Architecture

The service follows a layered, modular-monolith structure:

```
HTTP request
  → router            (src/modules/*/*.route.ts)
  → controller        (validation + request/response shaping)
  → service           (business logic, transactions)
  → model / repository (MongoDB access)
```

- Every module is self-contained and owns its routes, controllers, services and models.
- MongoDB access stays inside models/services — no database calls in controllers.
- The API prefix `/api/v1` is applied once in `src/app.ts`.
- Booking and payment flows use MongoDB transactions and idempotent callbacks to prevent double booking and duplicate payment processing.

---

## Project Structure

```
api/
├─ src/
│  ├─ app.ts                    # Express app, middleware, /api/v1 mount
│  ├─ server.ts                 # HTTP server bootstrap
│  ├─ config/
│  │  ├─ db.ts                  # MongoDB connection
│  │  └─ env.ts                 # Environment access helpers
│  ├─ routes/
│  │  └─ index.ts               # Versioned router composition
│  ├─ modules/
│  │  ├─ train/                 # Catalog: routes, controller, service, model
│  │  ├─ availability/          # Availability reads + SSE events
│  │  ├─ booking/               # Bookings, validation, reference generation
│  │  ├─ payment/               # SSLCommerz init, success, IPN, failure
│  │  ├─ admin/                 # Admin summary / reporting
│  │  ├─ identity/              # Auth middleware & role guards
│  │  └─ chat/                  # Gemini assistant with tool calling
│  └─ types/                    # Ambient type declarations
├─ .env
├─ package.json
└─ tsconfig.json
```

---

## Getting Started

### Prerequisites

- Node.js 20 or newer
- A MongoDB Atlas cluster (or any MongoDB 6+ instance)
- SSLCommerz sandbox credentials (for payment testing)
- A Google Gemini API key (for the AI assistant)

### Installation

```bash
git clone https://github.com/YOUR-USERNAME/railway-express-tickets-api.git
cd railway-express-tickets-api
npm install
```

### Configure

```bash
cp .env.example .env   # then fill in the values below
```

### Run

```bash
npm run dev        # tsx watch src/server.ts → http://localhost:5000
```

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the API in watch mode on port `5000` |
| `npm run typecheck` | Type-check the project with `tsc --noEmit` |
| `npm run start` | Start the compiled server (`dist/server.js`) |

> There is no automated test suite at this stage; `npm test` intentionally exits with an error.

---

## Environment Variables

Create a `.env` file in the project root:

| Variable | Required | Description |
| --- | --- | --- |
| `DB_USER` | ✅ | MongoDB Atlas user name |
| `DB_PASS` | ✅ | MongoDB Atlas user password |
| `SERVER_HOST_URL` | ✅ | Public base URL of this API (used in payment callbacks) |
| `CLIENT_HOST_URL` | ✅ | Public base URL of the web client (payment redirects) |
| `SSLCOMMERZ_STORE_ID` | ✅ | SSLCommerz store ID |
| `SSLCOMMERZ_STORE_PASS` | ✅ | SSLCommerz store password |
| `SSLCOMMERZ_STORE_IS_LIVE` | ✅ | `true` for production, `false` for sandbox |
| `GEMINI_API_KEY` | ⚠️ | Google Gemini API key (AI chat) |
| `GEMINI_AI_MODEL` | ⚠️ | Gemini model name (e.g. `gemini-2.5-flash`) |

> ⚠️ Required for full functionality. `GEMINI_API_KEY` is optional if the assistant is disabled.

---

## API Reference

Base URL: `http://localhost:5000/api/v1`

### Trains

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/trains` | Public | List trains (searchable/filterable) |
| `POST` | `/trains` | Admin/Operator | Create a scheduled train |

### Availability

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/availability` | Public | Check seats remaining for a route/date |
| `GET` | `/availability/events` | Public | Server-Sent Events stream of availability changes |

### Bookings

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/bookings` | Passenger | Create a booking (transactional capacity check) |
| `GET` | `/bookings/mine` | Passenger | List the caller's own bookings |
| `GET` | `/bookings/all` | Staff | List bookings (operators see only their trains) |
| `GET` | `/bookings/:bookingId` | Owner/Staff | Fetch a single booking |
| `GET` | `/bookings/summary` | Staff | Aggregated booking statistics |

### Payments

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/payments/init` | Passenger | Initialize an SSLCommerz checkout session |
| `POST` | `/payments/success` | Callback | Handle gateway success redirect |
| `POST` | `/payments/ipn` | Callback | Instant Payment Notification (idempotent) |
| `POST` | `/payments/failure` | Callback | Handle failed/cancelled payments |
| `GET` | `/payments` | Admin | List all payments |

### Admin

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/summary` | Admin | Platform KPIs (trains, bookings, revenue, passengers) |

### AI Assistant

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/chats/general` | Optional | Chat with the Gemini assistant (also aliased at `/chats/messages`) |

---

## Authentication & Roles

- Authentication is issued by **Better Auth** and consumed by the web client at `/api/auth/*`; the API validates the session per request through `identity/auth.middleware.ts`.
- Roles are server-owned — the client can never send or change its own role.

| Role | Capabilities |
| --- | --- |
| `passenger` | Search trains, book seats, pay, view own bookings |
| `operator` | Manage trains they operate, view bookings for those trains |
| `admin` | Full train/user management, all bookings, payments, platform summary |

---

## Booking & Payment Flow

1. **Search** — client queries `/trains` and `/availability` (advisory only).
2. **Create booking** — `POST /bookings` verifies `confirmedCount + quantity <= capacity` and creates the booking with a unique reference.
3. **Initialize payment** — `POST /payments/init` opens an SSLCommerz session and stores a payment record with an idempotency key.
4. **Gateway callbacks** — `/payments/success` and `/payments/ipn` are verified against the provider; only a verified success increments `confirmedCount` inside a transaction and marks the booking `PAID`.
5. **Failure handling** — non-success statuses log a `NO_OP`; duplicate or unknown transaction IDs return `200` no-ops, keeping retries safe.
6. **Notifications** — user-facing confirmation runs only after the transaction commits.

---

## Deployment

The API is designed as an independent deployable (e.g. Render / Railway / Vercel Node runtime).

1. Set all [environment variables](#environment-variables) in the hosting dashboard.
2. Set `SERVER_HOST_URL` to the deployed API origin and `CLIENT_HOST_URL` to the deployed web origin.
3. Point SSLCommerz callback URLs at `<SERVER_HOST_URL>/api/v1/payments/success`, `/ipn` and `/failure`.
4. Deploy with `npm start` after a production build.

**Live API:** https://YOUR-API-LIVE-URL

---

## Roadmap

- [ ] Automated test suite (unit + integration)
- [ ] API documentation generation from OpenAPI
- [ ] Rate limiting and request tracing
- [ ] Email/SMS ticket delivery

---

<div align="center">

Built with Node.js, Express 5 and MongoDB Atlas · Part of the **Railway Express** project

</div>
