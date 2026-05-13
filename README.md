# MyMoni

MyMoni is a web application for currency exchange with an escrow-backed anti-fraud workflow.
It ships as an MVP-ready Next.js product with:

- customer onboarding and authentication
- KYC gating
- FX quote generation with live-provider adapters and mock fallback
- escrow transaction lifecycle controls
- fraud scoring and manual review workflows
- admin operations dashboard
- webhook endpoints for KYC, fraud, and escrow updates
- launch, architecture, and compliance documentation

## Demo accounts

After seeding the database:

- Customer: `customer@mymoni.app` / `Passw0rd!`
- Admin: `admin@mymoni.app` / `Passw0rd!`

## Tech stack

- **Framework:** Next.js 16 + React 19 + App Router
- **Database:** Prisma + SQLite for local MVP mode
- **Auth:** cookie-backed session layer with hashed tokens
- **Styling:** Tailwind CSS v4
- **Testing:** Vitest

## Provider strategy

The application runs immediately in `mock` mode and includes adapters for:

- **FX pricing:** CurrencyAPI or Open Exchange Rates
- **KYC / AML:** Persona or Sumsub
- **Fraud:** SEON or Sift
- **Notifications:** Resend
- **Escrow orchestration:** Mock interface ready for Escrow.com, Mangopay, or similar providers

Because no live credentials are available in this repository, provider adapters are wired to
environment variables and safe fallbacks. That means the app is fully usable for demo and MVP
validation, while still being structurally ready for production integrations.

## Local setup

```bash
npm install
cp .env.example .env
npm run db:migrate -- --name init
npm run seed
npm run dev
```

Open `http://localhost:3000`.

## Useful commands

```bash
npm run dev
npm run build
npm run test
npm run db:migrate -- --name init
npm run seed
```

## Key routes

- `/` - marketing site and product overview
- `/signup` - customer signup
- `/login` - customer/admin login
- `/dashboard` - customer command center
- `/transactions/[id]` - transfer details, risk notes, dispute controls
- `/admin` - operations queue
- `/api/rates` - quote endpoint
- `/api/webhooks/kyc` - KYC callback endpoint
- `/api/webhooks/fraud` - fraud callback endpoint
- `/api/webhooks/escrow` - escrow callback endpoint

## Documentation

- [`docs/market-research.md`](docs/market-research.md)
- [`docs/architecture.md`](docs/architecture.md)
- [`docs/launch-checklist.md`](docs/launch-checklist.md)

## Compliance note

This repository includes launch-oriented compliance guidance, but operating a real currency
exchange or remittance business may require:

- FinCEN MSB registration
- money transmitter licensing in each relevant jurisdiction
- formal AML policies and sanctions screening
- ongoing transaction monitoring and suspicious activity reporting

Treat this app as an MVP product foundation, not as a substitute for legal and regulatory advice.
