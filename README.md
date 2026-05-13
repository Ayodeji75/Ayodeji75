# MyMoni

MyMoni is a web-based MVP for **cross-border currency exchange with escrow-backed fraud controls**.

The application is built to act as the **customer experience and control layer** for:

- FX quote creation
- escrow deal initiation
- risk scoring
- KYC and sanctions review states
- operational event logging

The codebase is intentionally designed so that **licensed partners** can handle the regulated movement and safeguarding of funds while MyMoni manages the workflow, visibility, and release rules.

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Prisma ORM
- SQLite for local development

## Core features

- polished marketing landing page
- database-backed dashboard
- quote preview flow
- escrow deal creation flow
- fraud-risk scoring
- manual review queue
- recent quote and event timeline panels
- provider adapters for FX, escrow, KYC/sanctions, and notifications
- provider webhook placeholder route

## Quick start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

3. Create the database and generate the Prisma client:

   ```bash
   npm run db:push
   ```

4. Seed the demo workspace:

   ```bash
   npm run db:seed
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000`

## Environment variables

See `.env.example` for the baseline configuration.

Important settings:

- `DATABASE_URL`: Prisma database connection string
- `FX_LIVE_QUOTES`: set to `true` to try live quotes
- `FX_API_URL`: quote API URL
- `*_PROVIDER_NAME`: provider labels displayed in the UI

## Routes

- `/` marketing site
- `/dashboard` operator + deal workspace
- `/api/quotes` quote preview endpoint
- `/api/deals` deal creation endpoint
- `/api/webhooks/provider` provider webhook placeholder

## Notes on production launch

This repository provides a **strong MVP software foundation**, but a real-money launch still requires:

- legal and regulatory review in your target jurisdictions
- contracts with licensed KYC / AML / treasury / payout partners
- live credentials and webhook setup
- customer legal documents and support runbooks

Additional launch research is documented in:

- `docs/research-and-launch.md`
