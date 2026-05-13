# MyMoni architecture

## Overview

MyMoni is built as a single Next.js application so product, operations, and integration workflows
live in one deployable service.

## Core layers

### 1. App Router pages

- marketing site at `/`
- auth flows at `/login` and `/signup`
- customer dashboard at `/dashboard`
- transaction detail view at `/transactions/[id]`
- admin console at `/admin`

### 2. Server actions

Server actions handle:

- account signup and login
- KYC completion
- transfer request creation
- dispute initiation
- admin escrow progression and escalation

### 3. Data model

Prisma models include:

- `User`
- `Session`
- `Quote`
- `EscrowTransaction`
- `FraudCheck`
- `NotificationLog`
- `AuditEvent`

This supports an auditable trust workflow from signup to release.

### 4. Provider adapters

Adapter modules live under `src/lib/integrations/`:

- `rates.ts`
- `kyc.ts`
- `fraud.ts`
- `escrow.ts`
- `notifications.ts`

These modules allow mock-mode development today and provider substitution later.

### 5. Risk engine

`src/lib/risk.ts` assigns a risk score based on:

- KYC status
- transfer amount
- cross-border routing
- funding method
- payout method
- customer history
- transfer metadata quality

### 6. Escrow state machine

`src/lib/escrow.ts` defines valid transitions:

- draft
- under review
- pending KYC
- ready to fund
- funds secured
- in escrow
- released
- disputed
- cancelled

This prevents accidental release and gives the admin console a predictable workflow.

## Deployment note

For production, replace SQLite with PostgreSQL and provision real provider credentials through
environment variables. The app structure is already designed for that migration.
