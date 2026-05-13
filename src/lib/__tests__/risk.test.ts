import { KycStatus, RiskLevel } from "@prisma/client";
import { describe, expect, it } from "vitest";

import { assessTransactionRisk } from "@/lib/risk";

describe("assessTransactionRisk", () => {
  it("marks verified returning customers as low risk", () => {
    const result = assessTransactionRisk({
      userKycStatus: KycStatus.VERIFIED,
      amountMinor: 50_000,
      sourceCountry: "United Kingdom",
      recipientCountry: "United Kingdom",
      fundingMethod: "bank transfer",
      payoutMethod: "bank payout",
      purpose: "Salary transfer for contractor invoice",
      recipientAccount: "1234567890",
      priorCompletedTransactions: 3,
    });

    expect(result.level).toBe(RiskLevel.LOW);
    expect(result.score).toBeLessThan(25);
  });

  it("escalates unverified large card-funded cash transfers", () => {
    const result = assessTransactionRisk({
      userKycStatus: KycStatus.PENDING,
      amountMinor: 2_500_000,
      sourceCountry: "United States",
      recipientCountry: "Kenya",
      fundingMethod: "debit card",
      payoutMethod: "cash pickup",
      purpose: "Urgent payment",
      recipientAccount: "12345",
      priorCompletedTransactions: 0,
    });

    expect(result.level).toBe(RiskLevel.CRITICAL);
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.reasons.length).toBeGreaterThan(2);
  });
});
