import { KycStatus, RiskLevel } from "@prisma/client";

type RiskInput = {
  userKycStatus: KycStatus;
  amountMinor: number;
  sourceCountry: string;
  recipientCountry: string;
  fundingMethod: string;
  payoutMethod: string;
  purpose: string;
  recipientAccount: string;
  priorCompletedTransactions: number;
};

export type RiskAssessment = {
  score: number;
  level: RiskLevel;
  reasons: string[];
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function determineRiskLevel(score: number): RiskLevel {
  if (score >= 75) return RiskLevel.CRITICAL;
  if (score >= 50) return RiskLevel.HIGH;
  if (score >= 25) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
}

export function assessTransactionRisk(input: RiskInput): RiskAssessment {
  let score = 0;
  const reasons: string[] = [];

  if (input.userKycStatus !== KycStatus.VERIFIED) {
    score += 35;
    reasons.push("Identity verification is not complete.");
  }

  if (input.amountMinor >= 500_000) {
    score += 20;
    reasons.push("Transfer amount exceeds the enhanced review threshold.");
  }

  if (input.amountMinor >= 1_500_000) {
    score += 15;
    reasons.push("Large-value transfer requires manual dual approval.");
  }

  if (normalize(input.fundingMethod).includes("card")) {
    score += 10;
    reasons.push("Card funding increases chargeback exposure.");
  }

  if (
    normalize(input.payoutMethod).includes("cash") ||
    normalize(input.payoutMethod).includes("crypto")
  ) {
    score += 15;
    reasons.push("Payout method is harder to recover after release.");
  }

  if (normalize(input.sourceCountry) !== normalize(input.recipientCountry)) {
    score += 10;
    reasons.push("Cross-border settlement route needs sanctions screening.");
  }

  if (input.priorCompletedTransactions === 0) {
    score += 10;
    reasons.push("New customer without settled transaction history.");
  }

  if (input.purpose.trim().length < 12) {
    score += 8;
    reasons.push("Payment purpose is too brief for audit review.");
  }

  if (input.recipientAccount.trim().length < 8) {
    score += 8;
    reasons.push("Recipient destination reference looks incomplete.");
  }

  if (input.amountMinor % 10_000 === 0 && input.amountMinor >= 100_000) {
    score += 5;
    reasons.push("Round-number transfer pattern flagged for review.");
  }

  return {
    score,
    level: determineRiskLevel(score),
    reasons,
  };
}
