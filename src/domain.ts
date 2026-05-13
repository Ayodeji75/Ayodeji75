export type CurrencyCode = "NGN" | "USD" | "GBP" | "EUR" | "GHS" | "KES";

export type KycStatus = "not_started" | "pending" | "verified" | "rejected";

export type EscrowStatus =
  | "quote_created"
  | "kyc_required"
  | "awaiting_funding"
  | "funds_secured"
  | "counterparty_confirmed"
  | "release_pending"
  | "released"
  | "disputed"
  | "cancelled";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export type RiskAction =
  | "auto_approve"
  | "manual_review"
  | "hold_in_escrow"
  | "reject";

export interface CustomerProfile {
  id: string;
  fullName: string;
  country: string;
  kycStatus: KycStatus;
  completedTrades: number;
  monthlyVolumeUsd: number;
  deviceTrust: number;
  sanctionsHit: boolean;
  pepHit: boolean;
}

export interface ExchangeRequest {
  id: string;
  sender: CustomerProfile;
  recipientName: string;
  recipientCountry: string;
  sourceCurrency: CurrencyCode;
  targetCurrency: CurrencyCode;
  sourceAmount: number;
  exchangeRate: number;
  feePercent: number;
  purpose: string;
  paymentMethod: "bank_transfer" | "card" | "mobile_money";
  velocity24h: number;
  ipCountryMismatch: boolean;
  createdAt: string;
}

export interface RiskFactor {
  label: string;
  impact: number;
  detail: string;
}

export interface RiskAssessment {
  score: number;
  level: RiskLevel;
  action: RiskAction;
  factors: RiskFactor[];
  summary: string;
}

export interface EscrowEvent {
  id: string;
  at: string;
  actor: string;
  title: string;
  detail: string;
}

export interface EscrowTransaction {
  id: string;
  request: ExchangeRequest;
  targetAmount: number;
  feeAmount: number;
  status: EscrowStatus;
  risk: RiskAssessment;
  auditTrail: EscrowEvent[];
}

export interface IntegrationItem {
  name: string;
  category: "KYC/AML" | "FX Rates" | "Payments" | "Escrow" | "Risk" | "Notifications";
  status: "ready" | "needs_credentials" | "sandbox";
  envVars: string[];
  description: string;
}
