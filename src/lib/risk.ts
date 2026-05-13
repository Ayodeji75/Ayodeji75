import { HIGH_RISK_COUNTRIES, RISKY_KEYWORDS } from "@/lib/config";

type RiskInput = {
  amount: number;
  sourceCurrency: string;
  destinationCurrency: string;
  beneficiaryCountry: string;
  customerEmail: string;
  purpose: string;
  releaseCondition: string;
};

export type RiskDecision = {
  score: number;
  reasons: string[];
  kycStatus: "PENDING" | "CLEARED" | "FLAGGED";
  sanctionsStatus: "PENDING" | "CLEARED" | "FLAGGED";
};

export function evaluateRisk(input: RiskInput): RiskDecision {
  let score = 18;
  const reasons: string[] = [];

  if (input.amount >= 10000) {
    score += 25;
    reasons.push("High settlement size requires enhanced review.");
  } else if (input.amount >= 5000) {
    score += 12;
    reasons.push("Mid-sized transfer should be monitored.");
  }

  if (input.sourceCurrency !== input.destinationCurrency) {
    score += 7;
    reasons.push("Cross-currency exchange corridor requires rate verification.");
  }

  if (HIGH_RISK_COUNTRIES.includes(input.beneficiaryCountry)) {
    score += 22;
    reasons.push("Beneficiary destination is configured for enhanced due diligence.");
  }

  if (/@gmail\.com$|@yahoo\.com$|@outlook\.com$/i.test(input.customerEmail)) {
    score += 8;
    reasons.push("Free-mail onboarding receives additional verification.");
  }

  if (
    RISKY_KEYWORDS.some((keyword) =>
      input.purpose.toLowerCase().includes(keyword),
    )
  ) {
    score += 20;
    reasons.push("Narrative contains a keyword associated with fraud patterns.");
  }

  if (input.releaseCondition.toLowerCase().includes("proof")) {
    score += 8;
    reasons.push("Manual release evidence is needed before escrow release.");
  }

  if (input.amount < 1000 && input.beneficiaryCountry === "Nigeria") {
    score -= 4;
    reasons.push("Low-value known corridor qualifies for lighter monitoring.");
  }

  score = Math.min(Math.max(score, 5), 99);

  const kycStatus = score >= 70 ? "FLAGGED" : score >= 35 ? "PENDING" : "CLEARED";
  const sanctionsStatus = HIGH_RISK_COUNTRIES.includes(input.beneficiaryCountry)
    ? "PENDING"
    : "CLEARED";

  return { score, reasons, kycStatus, sanctionsStatus };
}
