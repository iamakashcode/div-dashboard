# Agency Client Management Dashboard

A multi-role dashboard for a website-design agency: **Admin**, **Employee**, and **Client** portals with project tracking, renewals, support, task assignment, and Razorpay-powered renewals.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Prisma + PostgreSQL (Neon)**, **Auth.js v5**, **Tailwind CSS**, and **Razorpay**.

## Features

**Client**
- Dashboard: active projects, services, next renewal
- Project details with milestones + change-request form
- Renewals & billing with **Razorpay** "Renew now" checkout
- Payment history + invoice numbers
- Support queries with threaded replies

**Admin**
- Overview: clients, revenue this month, open tasks, upcoming renewals
- Add clients (creates login + company + first project + billable service)
- Assign tasks to employees, set priority/due date
- Renewals across all clients
- Manage & reply to support queries

**Employee**
- See only assigned tasks, update status (To do / In progress / Done)

## Getting started

### 1. Database (Neon)
Create a project at [neon.tech](https://neon.tech), copy the **pooled** connection string.

### 2. Environment
Copy `.env.example` to `.env` and fill in:
```bash
cp .env.example .env
```
- `DATABASE_URL` — your Neon connection string
- `AUTH_SECRET` — run `npx auth secret` (a value is already generated in `.env`)
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — from Razorpay Dashboard → Settings → API Keys
- `RAZORPAY_WEBHOOK_SECRET` — set when you create the webhook
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` — same as `RAZORPAY_KEY_ID`

### 3. Create tables & seed demo data
```bash
npm run db:push     # push schema to Neon (or: npm run db:migrate)
npm run db:seed     # demo admin / employee / client accounts
```

### 4. Run
```bash
npm run dev
```
Open http://localhost:3000.

### Demo logins (after seeding)
| Role | Email | Password |
|---|---|---|
| Admin | admin@agency.com | password123 |
| Employee | employee@agency.com | password123 |
| Client | client@acme.com | password123 |

## Razorpay setup

1. Use **test mode** keys to start (`rzp_test_…`).
2. Renew flow: client clicks **Renew now** → `/api/razorpay/order` creates an order → Checkout opens → on success `/api/razorpay/verify` verifies the signature server-side → service renewal date is extended.
3. **Webhook (durable source of truth):** Dashboard → Settings → Webhooks → add `https://YOUR_DOMAIN/api/razorpay/webhook`, subscribe to `payment.captured`, set the secret as `RAZORPAY_WEBHOOK_SECRET`.
   - For local testing, expose your port with a tunnel (e.g. `ngrok http 3000`).

> Amounts are stored in **paise** (₹1 = 100). The admin form takes rupees and converts.

## Scripts
| Script | Purpose |
|---|---|
| `npm run dev` | Start dev server |
| `npm run db:push` | Sync Prisma schema to the DB |
| `npm run db:migrate` | Create a migration |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Prisma Studio (browse data) |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Production build |

## Deploying
Deploy to **Vercel**, set the same env vars, point `AUTH_URL` to your domain, and update the Razorpay webhook URL. Run `npm run db:migrate` (or `db:push`) against your production database.

## Roadmap ideas
Automated renewal reminder emails (Resend), recurring Razorpay subscriptions, domain/hosting expiry tracker, design-approval sign-off, time tracking, lead/CRM pipeline, WhatsApp notifications, audit-log UI, PDF invoice download.
