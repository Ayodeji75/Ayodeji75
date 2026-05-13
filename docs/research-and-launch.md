# MyMoni MVP research and launch posture

## Product position

MyMoni is best positioned as a **cross-border exchange orchestration platform with escrow-protected settlement**. For an MVP, the safest operating model is:

1. **MyMoni owns the customer experience and transaction logic**
2. **Licensed providers own money movement, custody, and regulated screening**
3. **The platform keeps a tamper-evident record of quote creation, risk scoring, compliance state, and release events**

This keeps the product close to market while reducing the risk of behaving like an unlicensed money transmitter or escrow custodian.

## Research findings that informed the build

### 1. Stay out of direct flow of funds

For a fintech or marketplace-style escrow product, the platform should avoid holding customer funds directly unless it has the required licenses or a licensed entity structure. The app therefore uses provider adapters for:

- escrow and treasury
- FX quoting
- KYC
- sanctions screening
- notifications

### 2. Compliance must be part of the workflow, not an afterthought

The MVP includes explicit states for:

- KYC review
- sanctions review
- manual review routing
- escrow release conditions
- event timeline / audit evidence

### 3. Fraud mitigation requires layered controls

The MVP risk engine scores deals using amount, corridor, beneficiary country, email risk hints, purpose text, and release-condition complexity. This is not a final fraud model, but it is a practical first layer that can trigger enhanced review.

### 4. FX should be provider-swappable

The product uses a mock FX source by default, but it is already structured to use a live API by environment variable. This lets MyMoni demo reliably and later cut over to a commercial quote provider.

## Recommended production integrations

These are categories rather than hard requirements. Final selection depends on target jurisdictions and legal structure.

### Identity / KYC

- Persona
- Sumsub
- Veriff

### Sanctions / AML screening

- ComplyAdvantage
- Unit21
- Alloy

### Treasury / escrow / safeguarded funds

- Stripe Treasury / Stripe Connect (where available and appropriate)
- MANGOPAY
- Modern Treasury plus sponsor-bank setup
- Airwallex or regional licensed payout partners

### Notifications

- Resend for transactional email
- Twilio for SMS / WhatsApp alerts

### FX quotes / conversions

- A bank or treasury provider FX API
- Regional payout partner quote API
- A commercial rates provider for indicative pricing

## MVP capabilities delivered in this repository

- marketing homepage for MyMoni
- dashboard for quote preview and escrow deal creation
- database-backed quote and deal records
- seeded demo data
- risk scoring and manual review queue
- provider adapters with mock fallbacks
- webhook endpoint placeholder for provider events
- docs and environment scaffolding

## Remaining business launch requirements outside code

The application is MVP-ready in software terms, but a real money launch still requires:

1. jurisdiction-specific legal review
2. regulated partner contracts
3. privacy policy, terms, AML policy, and customer disclosures
4. live credentials for KYC, sanctions, treasury, and payout providers
5. operational runbooks for dispute handling, chargebacks, suspicious activity, and customer support
