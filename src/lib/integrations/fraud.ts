import { RiskLevel } from "@prisma/client";

import { env } from "@/lib/env";
import { assessTransactionRisk, type RiskAssessment } from "@/lib/risk";

type FraudInput = {
  userKycStatus: Parameters<typeof assessTransactionRisk>[0]["userKycStatus"];
  amountMinor: number;
  sourceCountry: string;
  recipientCountry: string;
  fundingMethod: string;
  payoutMethod: string;
  purpose: string;
  recipientAccount: string;
  priorCompletedTransactions: number;
};

export type FraudScreeningResult = RiskAssessment & {
  provider: string;
  decision: "approve" | "review" | "block";
  reference: string;
};

function getDecision(level: RiskLevel): FraudScreeningResult["decision"] {
  switch (level) {
    case RiskLevel.CRITICAL:
      return "block";
    case RiskLevel.HIGH:
      return "review";
    default:
      return "approve";
  }
}

export async function runFraudScreening(input: FraudInput): Promise<FraudScreeningResult> {
  const risk = assessTransactionRisk(input);

  return {
    ...risk,
    provider: env.FRAUD_PROVIDER,
    decision: getDecision(risk.level),
    reference: `${env.FRAUD_PROVIDER}_${Date.now()}`,
  };
}
