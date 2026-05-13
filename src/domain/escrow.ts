export type EscrowStepStatus = 'complete' | 'current' | 'pending' | 'blocked';

export type EscrowStep = {
  title: string;
  detail: string;
  status: EscrowStepStatus;
};

export type EscrowScenario = {
  id: string;
  title: string;
  value: string;
  counterparty: string;
  riskTier: 'low' | 'review' | 'high';
  steps: EscrowStep[];
};

export const escrowScenarios: EscrowScenario[] = [
  {
    id: 'retail-ngn',
    title: 'Personal USD to NGN exchange',
    value: '$2,500.00',
    counterparty: 'Verified seller in Lagos',
    riskTier: 'review',
    steps: [
      {
        title: 'Buyer funds escrow',
        detail: 'Card, bank transfer, or stablecoin payment is authorized and ledgered.',
        status: 'complete',
      },
      {
        title: 'Risk checks run',
        detail: 'KYC, device fingerprint, sanctions screening, and velocity checks complete.',
        status: 'complete',
      },
      {
        title: 'Seller receives release request',
        detail: 'Seller confirms local payout details before MyMoni releases settlement.',
        status: 'current',
      },
      {
        title: 'Dispute window closes',
        detail: 'Funds release automatically when both parties confirm or support resolves evidence.',
        status: 'pending',
      },
    ],
  },
  {
    id: 'sme-import',
    title: 'SME supplier payment',
    value: 'GBP 8,400.00',
    counterparty: 'Electronics supplier in Accra',
    riskTier: 'high',
    steps: [
      {
        title: 'Invoice uploaded',
        detail: 'Buyer attaches commercial invoice and beneficiary ownership documents.',
        status: 'complete',
      },
      {
        title: 'Enhanced review',
        detail: 'Source-of-funds review and sanctions screening are required before release.',
        status: 'current',
      },
      {
        title: 'Escrow lock',
        detail: 'Payout cannot be initiated until risk operations approves the evidence package.',
        status: 'blocked',
      },
      {
        title: 'Supplier settlement',
        detail: 'Release proceeds via bank payout with audit-ready confirmations.',
        status: 'pending',
      },
    ],
  },
];

export const escrowProtections = [
  'Dual confirmation before release',
  'Evidence upload for disputes',
  'Immutable event timeline',
  'Risk-based release holds',
  'Counterparty KYC and sanctions checks',
];
