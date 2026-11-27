# Salon Booking & Management System

Booking and back-office system for a hair salon: customers book services online, and staff manage appointments, clients, services and revenue from a login-protected dashboard.

**Status: in progress, not deployed.** The backend (schema, booking and admin APIs, auth) and the dashboard UI are built, but they aren't connected yet: the dashboard shows sample data and the customer booking page doesn't call the booking API. See [Known gaps](#known-gaps).

**Stack:** Next.js 15 (App Router), React 19, TypeScript, PostgreSQL, Prisma 7 (with the `pg` driver adapter), Tailwind CSS 4, bcrypt.

## What's built

**Backend:**

- **Availability API:** computes each stylist's open slots for a day from their weekly hours, minus breaks and existing appointments, stepped by slot length.
- **Booking API:** rejects a time that overlaps an existing appointment, then creates the customer and the appointment, with a snapshot of each service's name, duration and price, in one transaction.
- **Admin API:** appointments, clients, services and staff, with every handler checking for the `ADMIN` role.
- **Auth:** email and password login (bcrypt), random session tokens stored in the database with a 14-day expiry, two roles (`STAFF` and `ADMIN`), and logout that deletes the session.

**Frontend:**

- **Customer site:** home page, services menu, and a three-step booking flow (services, date and time, confirm).
- **Dashboard** behind login: today's appointments, a calendar with per-day utilization, clients, services by category, payments, and revenue charts. These pages currently render sample data defined in the code.

## How it works

```text
 Browser                         Next.js route handlers                 PostgreSQL (Prisma)
 /book (customer)        GET  >  /api/booking/availability       >     Staff, StaffHours, StaffBreak
                         POST >  /api/booking/book               >     Customer, Appointment,
                                   overlap check, then one                AppointmentService
                                   transaction
 /dashboard/* (staff)    >       middleware: no session cookie
                                   > redirect to /login
                         >       /api/admin/*: load the session        User, Session
                                   from the DB and check the role
                                   in every handler
```

The arrows from the pages show the intended wiring; today the APIs are called directly (for example with curl) rather than from the UI.

**Design decisions:**

- **Sessions live in the database, not in JWTs,** so logging out or deactivating a user takes effect immediately.
- **Every admin handler re-checks the role.** Middleware only checks that a session cookie exists, so a route it misses still can't leak admin data.
- **Working hours are stored as minutes from midnight** per weekday (`540`–`1020` is 9:00–17:00). Availability becomes integer interval arithmetic with no dates or time zones involved.
- **Appointments snapshot service details,** so later price or name changes don't rewrite past appointments or revenue.

## Data model

| Model | Purpose |
| --- | --- |
| `Service`, `StaffService` | Services offered (duration, price range, add-ons, level pricing) and which stylists offer them |
| `Staff`, `StaffHours`, `StaffBreak` | Stylists and their weekly schedule, in minutes from midnight |
| `Customer` | Contact details for people who book |
| `Appointment`, `AppointmentService` | A booking (stylist, customer, start and end, status) and its service line items with snapshots |
| `User`, `Session` | Staff logins with a role and an `active` flag, and their database-backed sessions |

The full schema is in [`prisma/schema.prisma`](prisma/schema.prisma).

## Running locally

**Requirements:** Node.js 20.19+ (required by Prisma 7) and a PostgreSQL database.

```bash
npm install
cp .env.example .env                # then set DATABASE_URL
npx prisma migrate deploy           # create the tables
npx prisma db seed                  # services, a demo stylist with weekday hours, two demo logins
npm run dev                         # http://localhost:3000
```

No local Postgres? This starts a disposable one; set `USER:PASSWORD` in `.env` to `salon:salon`:

```bash
docker run -d --name salon-pg -e POSTGRES_USER=salon -e POSTGRES_PASSWORD=salon \
  -e POSTGRES_DB=salon -p 5432:5432 postgres:16-alpine
```

**Demo logins** created by the seed script, for local development only:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@demo.com` | `admin123` |
| Staff | `staff@demo.com` | `staff123` |

Sign in at `/login` to reach `/dashboard`. Change these credentials before seeding any database that's reachable from the internet.

**Try the APIs** once the dev server is running:

```bash
# Open slots for the seeded stylist on a weekday
curl "http://localhost:3000/api/booking/availability?date=2026-12-01"
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build, including the type check |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

## API

| Route | Methods | Access |
| --- | --- | --- |
| `/api/booking/availability?date=YYYY-MM-DD[&staffId=][&serviceId=][&slotM=30]` | GET | Public |
| `/api/booking/book` | POST | Public |
| `/api/services`, `/api/staff` | GET | Public |
| `/api/auth/login`, `/api/auth/logout` | POST | Public |
| `/api/admin/appointments`, `/api/admin/appointments/[id]` | GET, PATCH | Admin |
| `/api/admin/clients`, `/api/admin/clients/[id]` | GET, PATCH | Admin |
| `/api/admin/services`, `/api/admin/services/[id]` | GET, POST, PATCH, DELETE | Admin |
| `/api/admin/staff`, `/api/admin/staff/[id]`, `/api/admin/staff/appointments` | GET, POST, PATCH | Admin |

`POST /api/booking/book` takes `staffId`, `startAt` and `endAt` (ISO timestamps), `serviceIds`, `customer` (`name`, plus optional `email` and `phone`) and optional `notes`.

## Project layout

```text
app/
  (site)/              customer pages: home, services menu, booking
  (dashboard)/         staff dashboard: appointments, calendar, clients, services, payments
  api/                 route handlers (booking, auth, admin)
  components/          booking flow, services UI, layout
  lib/                 prisma client, auth and session helpers, validation, service data
common/                shared UI (buttons, modals, logout, date pickers)
prisma/                schema, migrations, seed script
middleware.ts          redirects unauthenticated /dashboard requests to /login
```

## Known gaps

In the order I'd fix them:

1. **The UI isn't connected to the APIs.** The dashboard pages render sample data instead of calling `/api/admin/*`, and the booking page's date and time step is a plain input that doesn't use `/api/booking/availability` or submit to `/api/booking/book`.
2. **A race between the overlap check and the insert.** The check runs just before the transaction, not inside it. A PostgreSQL exclusion constraint on each stylist's time range would let the database reject the second of two simultaneous bookings.
3. **Duplicate customers.** Every booking creates a new `Customer`. Returning customers should be matched by email or phone.
4. **Status codes.** A taken slot returns `400`; `409 Conflict` would let the client tell "slot taken" apart from invalid input.
5. **No automated tests yet.** The availability calculation and the booking transaction are the first candidates.
