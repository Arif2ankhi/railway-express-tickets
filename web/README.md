# Railway Express — Web

Front-end application for **Railway Express**, a modern railway ticket booking platform. Travelers can search schedules, check live seat availability, book and pay for tickets, and chat with an AI travel assistant — while operators and administrators manage trains, bookings and users from a role-aware dashboard.

<p>
  <a href="https://YOUR-WEB-LIVE-URL"><img alt="Live Demo" src="https://img.shields.io/badge/Live%20Demo-Visit-14b8a6?style=flat-square"></a>
  <a href="https://github.com/YOUR-USERNAME/railway-express-tickets-web"><img alt="Repository" src="https://img.shields.io/badge/GitHub-Repository-181717?style=flat-square&logo=github"></a>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat-square&logo=next.js">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white">
</p>

> **Links**
> - 🔗 **Live Site:** https://railbuddy-client-wheat.vercel.app
> - 📦 **Repository:** https://github.com/Arif2ankhi/railway-express-tickets
> - ⚙️ **Web(Client) service:** https://railbuddy-client-wheat.vercel.app
> - ⚙️ **API(Server) service:** https://api-teal-ten-61.vercel.app



## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Pages & Routes](#pages--routes)
- [Authentication & Roles](#authentication--roles)
- [Design System](#design-system)
- [Deployment](#deployment)

---

## Overview

Railway Express Web is the customer- and staff-facing client of the Railway Express platform. It is a Next.js App Router application that talks to the Railway Express API (`/api/v1`) and uses Better Auth for session management.

Key principles:

- **Server-owned trust** — user identity, roles and permissions are resolved on the server; the browser can never grant itself elevated access.
- **Advisory availability** — seat counts are always fetched live from the API; nothing is reserved in the browser.
- **Fail-safe payments** — checkout is redirect-based via SSLCommerz, with dedicated success, failure and cancellation states.

---

## Features

### For passengers
- Landing page with hero search (from/to, date, passengers).
- Train search and filtering, with live seat availability.
- Booking flow with passenger details and fare summary.
- Secure SSLCommerz checkout with success, failure and cancel pages.
- Personal booking history ("My Bookings") with ticket references.
- AI travel assistant with Markdown-formatted, streamed answers.

### For operators & administrators
- Role-aware dashboard with navigation tailored to permissions.
- Train management: create trains, view schedules and per-train tickets.
- Booking oversight: all bookings, operator-scoped views and summaries.
- User management with role assignment.
- Platform KPIs and metrics (charts, revenue, passenger counts).

### Account & platform
- Email + password and Google OAuth sign-in / sign-up.
- Session-aware header, navigation and protected routes.
- Fully responsive, accessible UI with dark-mode support and reduced-motion respect.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Next.js 16.4.6 (App Router, React Server Components) |
| UI Library | React 19.3.1 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 (`@theme inline` tokens), `tw-animate-css` |
| Component System | shadcn/ui, `@base-ui/react`, `class-variance-authority` |
| Icons | `lucide-react` + hand-built social SVGs |
| Animation | `motion` (`motion/react`) with `useReducedMotion` |
| Auth | Better Auth (`better-auth`, `@better-auth/mongo-adapter`) |
| Data | MongoDB driver (server-side reads), REST via the Railway Express API |
| AI Chat | `react-markdown` + `remark-gfm`, `shiki` syntax highlighting |
| Forms & Input | native forms, `input-otp`, `react-day-picker`, `cmdk` |
| Data Viz | `recharts` |
| Misc | `embla-carousel-react`, `react-resizable-panels`, `next-themes`, `date-fns` |
| Tooling | ESLint 9, Prettier (+ Tailwind plugin), `tsc --noEmit` |

---

## Project Structure

```
web/
├─ app/
│  ├─ (auth)/                  # Sign-in & sign-up route group
│  ├─ api/                     # BFF endpoints
│  │  ├─ auth/[...all]/        # Better Auth handler
│  │  ├─ bookings/             # Booking creation proxy
│  │  ├─ chat/                 # AI assistant proxy
│  │  ├─ payments/init|result/ # Checkout initialization & callback
│  │  └─ trains/               # Catalog reads
│  ├─ booking/[trainId]/       # Seat selection & booking form
│  ├─ dashboard/               # Role-aware dashboard
│  │  ├─ bookings/             # All bookings (staff)
│  │  ├─ chat/                 # AI assistant
│  │  ├─ my-bookings/          # Passenger bookings
│  │  ├─ trains/               # Train management (+ new, tickets)
│  │  └─ users/                # User management (admin)
│  ├─ payment/[bookingId]/     # Checkout page
│  ├─ payment/success|failure|cancel/
│  ├─ search/                  # Search results
│  ├─ trains/                  # Train catalog
│  ├─ layout.tsx
│  └─ globals.css              # Tailwind v4 theme + brand tokens
├─ components/
│  ├─ auth/ booking/ brand/ dashboard/ home/ payment/ search/ ui/
├─ lib/                        # auth, db, api clients, roles, helpers
├─ public/
├─ .env
├─ next.config.ts
└─ tsconfig.json
```

---

## Getting Started

### Prerequisites

- Node.js 20 or newer
- A running [Railway Express API](../api) instance (default `http://localhost:5000`)
- A MongoDB Atlas database (for Better Auth persistence)
- Google OAuth credentials (optional, for social sign-in)

### Installation

```bash
git clone https://github.com/YOUR-USERNAME/railway-express-tickets-web.git
cd railway-express-tickets-web
npm install
```

### Configure

Create `.env` (or `.env.local`) with the values documented below.

### Run

```bash
npm run dev        # http://localhost:3000
```

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm run format` | Format with Prettier |

> Recommended verification order: `npm run typecheck` → `npm run lint` → `npm run build`.

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `API_URL` | ✅ | Base URL of the Railway Express API (e.g. `http://localhost:5000`) |
| `BETTER_AUTH_SECRET` | ✅ | Secret used to sign sessions (32+ random characters) |
| `BETTER_AUTH_URL` | ✅ | Public base URL of this app (e.g. `http://localhost:3000`) |
| `BETTER_AUTH_DB_URI` | ✅ | MongoDB connection string for auth collections |
| `GOOGLE_CLIENT_ID` | ⚠️ | Google OAuth client ID (for social sign-in) |
| `GOOGLE_CLIENT_SECRET` | ⚠️ | Google OAuth client secret |

> ⚠️ Required only when Google sign-in is enabled.

```env
API_URL=http://localhost:5000
BETTER_AUTH_SECRET=change-me
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_DB_URI=mongodb+srv://...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

---

## Pages & Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Landing page with search |
| `/search` | Public | Search results with availability |
| `/trains` | Public | Train catalog |
| `/booking/[trainId]` | Passenger | Passenger details & booking |
| `/payment/[bookingId]` | Passenger | SSLCommerz checkout |
| `/payment/success` | Public | Payment confirmation |
| `/payment/failure` `/payment/cancel` | Public | Payment failure / cancellation |
| `/sign-in` `/sign-up` | Public | Authentication |
| `/dashboard` | Authenticated | Overview |
| `/dashboard/my-bookings` | Passenger | Own bookings |
| `/dashboard/bookings` | Staff | All bookings |
| `/dashboard/trains` `/dashboard/trains/new` | Staff | Train management |
| `/dashboard/trains/[trainId]/tickets` | Staff | Tickets for a train |
| `/dashboard/users` | Admin | User & role management |
| `/dashboard/chat` | Authenticated | AI travel assistant |

---

## Authentication & Roles

Authentication is powered by **Better Auth** and mounted at `/api/auth/*`. Sessions are validated on the server; `lib/auth.ts`, `lib/auth-session.ts` and `lib/dashboard-access.ts` enforce access before a dashboard route renders.

| Role | Access |
| --- | --- |
| `passenger` | Booking, payments, own bookings, AI chat |
| `operator` | Train management and bookings for owned trains |
| `admin` | Full dashboard: trains, users, bookings, payments, KPIs |

Client-supplied `role`, `status`, `capacity`, `confirmedCount` and `bookingReference` values are ignored — they are set server-side only.

---

## Design System

- **Tailwind CSS v4** configured via `@import "tailwindcss"` and `@theme inline` in `app/globals.css`.
- Brand tokens: `--color-navy-*` (primary surface) and `--color-signal-*` (CTAs/accents). Add new colors there — never inline hex values.
- shadcn/ui primitives in `components/ui`, composed into feature components.
- Accessibility: keyboard-navigable components, focus-visible states, `aria-*` attributes, and `prefers-reduced-motion` support via `useReducedMotion()`.
- Dark mode through `next-themes`.

---

## Deployment

The web app is an independent Vercel deployable.

1. Push the repository to GitHub and import it into Vercel.
2. Add the [environment variables](#environment-variables) in the Vercel dashboard.
3. Set `BETTER_AUTH_URL` to the production URL, and `API_URL` to the deployed API origin.
4. In Google Cloud Console, add `<production-url>/api/auth/callback/google` to the authorized redirect URIs.
5. Deploy — `next build` runs automatically.

**Live Site:** https://YOUR-WEB-LIVE-URL

---

<div align="center">

Built with Next.js 16, React 19 and Tailwind CSS v4 · Part of the **Railway Express** project

</div>

<!-- PS C:\Projects\Module-10\railway-express-tickets>  -->
