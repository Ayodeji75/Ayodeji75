import type {
  ExchangeRequest,
  RiskAction,
  RiskAssessment,
  RiskFactor,
  RiskLevel,
} from "../domain";

const highRiskCountries = new Set(["IR", "KP", "SY", "RU"]);
const elevatedRiskCountries = new Set(["NG", "GH", "KE", "PK", "TR"]);

const clampScore = (score: number) => Math.max(0, Math.min(100, Math.round(score)));

const getLevel = (score: number): RiskLevel => {
  if (score >= 85) return "critical";
  if (score >= 65) return "high";
  if (score >= 35) return "medium";
  return "low";
};

const getAction = (score: number, hasSanctionsHit: boolean): RiskAction => {
  if (hasSanctionsHit || score >= 85) return "reject";
  if (score >= 65) return "hold_in_escrow";
  if (score >= 35) return "manual_review";
  return "auto_approve";
};

export function assessExchangeRisk(request: ExchangeRequest): RiskAssessment {
  const factors: RiskFactor[] = [];
  let score = 8;

  const addFactor = (label: string, impact: number, detail: string) => {
    score += impact;
    factors.push({ label, impact, detail });
  };

  if (request.sender.kycStatus !== "verified") {
    addFactor("KYC incomplete", 28, "Sender has not completed identity verification.");
  }

  if (request.sender.sanctionsHit) {
    addFactor("Sanctions match", 100, "Screening returned a sanctions list match.");
  }

  if (request.sender.pepHit) {
    addFactor("PEP exposure", 18, "Sender is marked as politically exposed.");
  }

  if (highRiskCountries.has(request.recipientCountry)) {
    addFactor("Restricted corridor", 42, "Recipient country is blocked for MVP operations.");
  } else if (elevatedRiskCountries.has(request.recipientCountry)) {
    addFactor("Elevated corridor risk", 12, "Recipient corridor requires enhanced monitoring.");
  }

  if (request.sourceAmount >= 10_000) {
    addFactor("Large transaction", 22, "Amount is above the MVP enhanced due diligence threshold.");
  } else if (request.sourceAmount >= 2_500) {
    addFactor("Moderate transaction size", 10, "Amount is above normal retail transfer size.");
  }

  if (request.velocity24h >= 5) {
    addFactor("Velocity spike", 16, "Sender created multiple transfers in the past 24 hours.");
  }

  if (request.ipCountryMismatch) {
    addFactor("Location mismatch", 14, "Device IP country differs from sender profile country.");
  }

  if (request.sender.deviceTrust < 60) {
    addFactor("Low device trust", 12, "Device fingerprint is new or has weak trust history.");
  }

  if (request.sender.completedTrades >= 10 && request.sender.kycStatus === "verified") {
    addFactor("Positive trade history", -10, "Sender has a reliable completed trade history.");
  }

  const normalizedScore = clampScore(score);
  const level = getLevel(normalizedScore);
  const action = getAction(normalizedScore, request.sender.sanctionsHit);

  return {
    score: normalizedScore,
    level,
    action,
    factors,
    summary: getSummary(level, action),
  };
}

function getSummary(level: RiskLevel, action: RiskAction) {
  if (action === "reject") {
    return "Reject the transfer and route the case to compliance before any funds move.";
  }

  if (action === "hold_in_escrow") {
    return "Hold secured funds in escrow until a compliance reviewer clears the transfer.";
  }

  if (action === "manual_review") {
    return "Collect enhanced evidence and allow operations to approve or cancel the trade.";
  }

  return level === "low"
    ? "Eligible for automated escrow funding and release workflow."
    : "Eligible for review-light processing with standard monitoring.";
}
