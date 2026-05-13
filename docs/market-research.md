# MyMoni market research summary

## Problem

Customers exchanging currency across borders often face three trust gaps:

1. poor fee transparency
2. uncertainty about who releases funds and when
3. elevated fraud risk during onboarding and payout

MyMoni addresses those gaps by combining quotes, escrow controls, and risk review in one web app.

## MVP position

The product is best positioned as a **trust-first FX transfer platform** for:

- freelancers and agencies paying overseas contractors
- diaspora and family support use cases
- small businesses paying suppliers across currency corridors

## Integration research outcomes

### KYC / AML

- **Persona** is a strong MVP choice when developer flexibility and custom onboarding flows matter.
- **Sumsub** is attractive when you want a broader KYC + AML + monitoring bundle.

### FX pricing

- **CurrencyAPI** and **Open Exchange Rates** both offer commercial quote APIs suitable for MVP pricing.
- The app also includes a fallback quote engine for sandbox or demo usage.

### Fraud controls

- **SEON** and **Sift** are widely used fraud and abuse platforms for fintech and marketplace products.
- MyMoni ships with an internal heuristic scoring engine so transactions can still be reviewed today.

### Escrow infrastructure

- A production launch typically requires a regulated payment or escrow partner.
- The repository models escrow as a provider-backed lifecycle with hold, dispute, and release states.
- The code is structured so a custodial provider can replace the mock implementation later.

### Messaging

- **Resend** is a pragmatic MVP email provider for onboarding and transfer notifications.

## Competitive wedge

MyMoni’s differentiation is not just “exchange rates.” It is:

- transparent workflow visibility
- escrow-backed release rules
- built-in fraud scoring
- customer-facing trust signals
- operator tooling for review and disputes

## Business messaging

Recommended tagline:

> Exchange with confidence. Release with proof.

Recommended positioning statement:

> MyMoni helps customers move money across currencies with transparent quotes, escrow protection,
> and fraud-aware release workflows.
