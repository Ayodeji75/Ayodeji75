# MyMoni

MyMoni is a web MVP for secure currency exchange with escrow-backed settlement and fraud-risk
mitigation. The app demonstrates the product experience, operating dashboard, escrow state machine,
risk scoring rules, launch integration checklist, and compliance controls required to prepare for a
real pilot.

## What is included

- Responsive marketing and dashboard UI for the MyMoni brand.
- Exchange quote builder with currency pair, fee, and recipient amount calculations.
- Escrow lifecycle model for quote creation, KYC gates, funding, hold, review, release, disputes,
  cancellation, and audit logs.
- Fraud-risk scoring for KYC status, sanctions/PEP flags, corridor risk, amount thresholds,
  transaction velocity, IP mismatch, device trust, and trade history.
- MVP integration checklist for KYC/AML, FX rates, payment collection/payout, escrow ledger,
  notifications, and risk thresholds.
- Vitest coverage for the risk engine.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build and tests

```bash
npm run build
npm test
```

## Environment

Copy the example file and fill credentials from regulated providers before handling live users,
personal data, or funds:

```bash
cp .env.example .env
```

Key provider categories:

- **KYC/AML:** Sumsub, Onfido, or equivalent identity, liveness, sanctions, and PEP provider.
- **FX rates:** Frankfurter, Fixer, Open Exchange Rates, or a banking partner quote API.
- **Payments:** Paystack, Flutterwave, Stripe Connect, or a licensed money movement partner.
- **Escrow:** A regulated custodial or escrow account with webhook-confirmed balance states.
- **Notifications:** Email/SMS provider for customer and operations lifecycle updates.

## Compliance note

This repository is an MVP application and product prototype. A real currency exchange and escrow
business normally requires legal review, money transmitter or equivalent licensing, AML program
approval, provider onboarding, data protection controls, transaction monitoring, dispute processes,
and live custody arrangements before launch.
