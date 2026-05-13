# MyMoni

MyMoni is a market-ready MVP for secure currency exchange with escrow-based fraud-risk mitigation. The app demonstrates how customers can request an FX quote, fund escrow, pass risk checks, resolve disputes, and release funds only when the platform has enough evidence to protect both sides.

## MVP capabilities

- Responsive landing page and product flow for a fintech exchange brand.
- Currency quote calculator with fee tiers, escrow protection fee, total debit, and quote expiry.
- Escrow workflow for personal transfers and SME supplier payments.
- Fraud-risk scoring engine with KYC, device, velocity, dispute, and corridor signals.
- Dispute operations section for evidence vault, resolution playbooks, and support queue.
- Integration readiness cards for payments, payouts, KYC, sanctions screening, rates, ledgering, and support.
- Unit tests for quote and risk engines.

## Tech stack

- React 19
- TypeScript
- Vite
- Vitest
- Lucide icons

## Local development

```bash
npm install
npm run dev
```

## Verification

```bash
npm test
npm run build
```

## Integration setup

Copy `.env.example` to `.env.local` and add sandbox keys for the providers you want to test:

- Payment collection: Stripe and/or Paystack
- Payout rails: Wise Platform or a local bank/mobile-money payout partner
- KYC/KYB: Persona or Smile Identity
- Sanctions and PEP screening: ComplyAdvantage or similar
- FX market data: exchange-rate feed with API key
- Support and messaging: Intercom or support inbox

The current MVP ships with deterministic in-app quote/risk logic so reviewers can evaluate the full product flow without provider credentials. Production launch still requires regulated payment partners, compliance review, and provider-specific webhook hardening before live customer funds are processed.
