export type IntegrationStatus = 'ready' | 'sandbox' | 'requires_keys';

export type Integration = {
  name: string;
  category: string;
  status: IntegrationStatus;
  purpose: string;
};

export const integrations: Integration[] = [
  {
    name: 'Stripe / Paystack',
    category: 'Payments',
    status: 'requires_keys',
    purpose: 'Collect escrow deposits from cards, bank transfer, and local payment methods.',
  },
  {
    name: 'Wise Platform / local payout partner',
    category: 'Payouts',
    status: 'sandbox',
    purpose: 'Route approved settlements to recipient bank accounts and mobile money wallets.',
  },
  {
    name: 'Persona / Smile Identity',
    category: 'KYC',
    status: 'requires_keys',
    purpose: 'Verify identity documents, liveness, and business representatives.',
  },
  {
    name: 'ComplyAdvantage / sanctions API',
    category: 'Compliance',
    status: 'requires_keys',
    purpose: 'Screen counterparties against sanctions, PEP, adverse media, and watchlists.',
  },
  {
    name: 'Exchange rate feed',
    category: 'Market data',
    status: 'ready',
    purpose: 'Price corridors with configurable fee tiers and quote expiry.',
  },
  {
    name: 'Ledger and audit events',
    category: 'Core platform',
    status: 'ready',
    purpose: 'Track escrow funding, holds, releases, refunds, and dispute decisions.',
  },
];

export const launchMetrics = [
  { label: 'Quote response', value: '< 1s' },
  { label: 'Escrow release SLA', value: '15 min' },
  { label: 'Risk rules', value: '9 active' },
  { label: 'Supported corridors', value: '21' },
];
