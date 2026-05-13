import type { CurrencyCode } from './money';

export type RiskSignal = {
  label: string;
  points: number;
  severity: 'low' | 'medium' | 'high';
};

export type RiskInput = {
  amountUsd: number;
  senderVerified: boolean;
  receiverVerified: boolean;
  senderCountry: string;
  receiverCountry: string;
  currencyPair: `${CurrencyCode}/${CurrencyCode}`;
  previousDisputes: number;
  deviceTrusted: boolean;
  velocity24h: number;
};

export type RiskAssessment = {
  score: number;
  tier: 'low' | 'review' | 'high';
  action: 'auto_approve' | 'manual_review' | 'hold_and_escalate';
  signals: RiskSignal[];
  summary: string;
};

const elevatedCorridors = new Set(['USD/NGN', 'GBP/NGN', 'EUR/NGN', 'USD/GHS', 'USD/KES']);

export function assessTradeRisk(input: RiskInput): RiskAssessment {
  const signals: RiskSignal[] = [];

  if (input.amountUsd >= 10000) {
    signals.push({
      label: 'High-value transaction requires enhanced due diligence',
      points: 22,
      severity: 'high',
    });
  } else if (input.amountUsd >= 3000) {
    signals.push({
      label: 'Moderate-value transaction routed through escrow controls',
      points: 10,
      severity: 'medium',
    });
  }

  if (!input.senderVerified || !input.receiverVerified) {
    signals.push({
      label: 'One or more parties has incomplete KYC verification',
      points: 20,
      severity: 'high',
    });
  }

  if (input.senderCountry !== input.receiverCountry) {
    signals.push({
      label: 'Cross-border counterparty pairing',
      points: 8,
      severity: 'medium',
    });
  }

  if (elevatedCorridors.has(input.currencyPair)) {
    signals.push({
      label: 'Elevated monitoring corridor based on liquidity and dispute history',
      points: 8,
      severity: 'medium',
    });
  }

  if (input.previousDisputes > 0) {
    signals.push({
      label: `${input.previousDisputes} prior dispute${input.previousDisputes > 1 ? 's' : ''} on this account`,
      points: input.previousDisputes * 12,
      severity: 'high',
    });
  }

  if (!input.deviceTrusted) {
    signals.push({
      label: 'New device or location detected',
      points: 12,
      severity: 'medium',
    });
  }

  if (input.velocity24h >= 4) {
    signals.push({
      label: 'Multiple transfer attempts in the last 24 hours',
      points: 14,
      severity: 'high',
    });
  }

  const score = Math.min(
    100,
    Math.max(4, signals.reduce((total, signal) => total + signal.points, 0)),
  );

  if (score >= 55) {
    return {
      score,
      tier: 'high',
      action: 'hold_and_escalate',
      signals,
      summary: 'Funds stay locked in escrow while compliance reviews identity, source of funds, and counterparty evidence.',
    };
  }

  if (score >= 25) {
    return {
      score,
      tier: 'review',
      action: 'manual_review',
      signals,
      summary: 'Escrow is created immediately, with payout pending risk-ops approval and delivery confirmation.',
    };
  }

  return {
    score,
    tier: 'low',
    action: 'auto_approve',
    signals,
    summary: 'Low-risk transfer eligible for automated escrow release after both parties confirm settlement.',
  };
}
