export type DashboardMetrics = {
  totalDeals: number;
  activeEscrows: number;
  releasedDeals: number;
  manualReviews: number;
  volumeUsd: number;
};

export type DashboardAlert = {
  id: string;
  customerName: string;
  severity: string;
  score: number;
  reasons: string[];
};

export type DashboardEvent = {
  id: string;
  createdAt: string;
  actor: string;
  type: string;
  description: string;
};

export type DashboardDeal = {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerTier: string;
  sourceCurrency: string;
  destinationCurrency: string;
  sourceAmount: number;
  destinationAmount: number;
  feeAmount: number;
  beneficiaryName: string;
  beneficiaryCountry: string;
  payoutMethod: string;
  purpose: string;
  releaseCondition: string;
  tradeStatus: string;
  kycStatus: string;
  sanctionsStatus: string;
  riskScore: number;
  riskReasons: string[];
  escrowProvider: string | null;
  providerReference: string | null;
  events: DashboardEvent[];
};

export type DashboardQuote = {
  id: string;
  createdAt: string;
  customerName: string;
  sourceCurrency: string;
  destinationCurrency: string;
  sourceAmount: number;
  destinationAmount: number;
  feeAmount: number;
  expiresAt: string;
  providerName: string | null;
};

export type DashboardPayload = {
  metrics: DashboardMetrics;
  alerts: DashboardAlert[];
  deals: DashboardDeal[];
  quotes: DashboardQuote[];
};
