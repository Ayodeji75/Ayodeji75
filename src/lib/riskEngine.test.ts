import { describe, expect, it } from "vitest";
import type { ExchangeRequest } from "../domain";
import { customers } from "../data/sample";
import { assessExchangeRisk } from "./riskEngine";

const baseRequest: ExchangeRequest = {
  id: "txn-test",
  sender: customers[0],
  recipientName: "Recipient",
  recipientCountry: "NG",
  sourceCurrency: "GBP",
  targetCurrency: "NGN",
  sourceAmount: 500,
  exchangeRate: 1931,
  feePercent: 0.012,
  purpose: "Family support",
  paymentMethod: "bank_transfer",
  velocity24h: 1,
  ipCountryMismatch: false,
  createdAt: new Date("2026-05-13T00:00:00.000Z").toISOString(),
};

describe("assessExchangeRisk", () => {
  it("auto-approves a verified low-risk transfer", () => {
    const risk = assessExchangeRisk(baseRequest);

    expect(risk.level).toBe("low");
    expect(risk.action).toBe("auto_approve");
    expect(risk.score).toBeLessThan(35);
  });

  it("rejects sanctions hits before escrow can be funded", () => {
    const risk = assessExchangeRisk({
      ...baseRequest,
      sender: {
        ...baseRequest.sender,
        sanctionsHit: true,
      },
    });

    expect(risk.level).toBe("critical");
    expect(risk.action).toBe("reject");
    expect(risk.factors.some((factor) => factor.label === "Sanctions match")).toBe(true);
  });

  it("holds high-risk transfers in escrow for manual compliance review", () => {
    const risk = assessExchangeRisk({
      ...baseRequest,
      recipientCountry: "GH",
      sourceAmount: 11_500,
      velocity24h: 6,
      ipCountryMismatch: true,
      sender: {
        ...baseRequest.sender,
        completedTrades: 0,
        deviceTrust: 40,
      },
    });

    expect(risk.level).toBe("high");
    expect(risk.action).toBe("hold_in_escrow");
  });
});
