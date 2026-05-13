# MyMoni launch checklist

## Product

- [x] Marketing homepage
- [x] Customer signup and login
- [x] Customer dashboard
- [x] Transfer request flow
- [x] Escrow status tracking
- [x] Dispute trigger
- [x] Admin operations queue

## Integrations

- [x] FX quote adapter
- [x] KYC adapter interface
- [x] Fraud adapter interface
- [x] Notification adapter
- [x] Escrow provider interface
- [x] Webhook endpoints for external providers

## Operations

- [x] Risk scoring
- [x] Audit event logging
- [x] Notification logging
- [x] Demo seed data

## Before a live market launch

- [ ] choose a regulated payments / custody / escrow partner
- [ ] complete legal review for money transmission and cross-border settlement
- [ ] register required entities and licenses in each target jurisdiction
- [ ] add sanctions screening and transaction monitoring from your chosen compliance provider
- [ ] move from SQLite to PostgreSQL
- [ ] enable live provider credentials
- [ ] add production observability and incident response tooling
- [ ] define terms of service, privacy policy, and dispute rules

## Suggested first corridor strategy

Start narrow and operationally manageable:

1. choose 1-2 origin countries
2. choose 1-2 destination corridors
3. support only bank transfer funding at first
4. keep high-risk payout methods behind manual review
5. only release funds after verified funding confirmation
