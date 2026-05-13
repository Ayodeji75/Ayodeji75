import { addMinutes } from "date-fns";

type QuoteInput = {
  amount: number;
  from: string;
  to: string;
};

type QuoteResult = {
  destinationAmount: number;
  fxRate: number;
  feeAmount: number;
  providerReference: string;
  providerName: string;
  expiresAt: Date;
};

const mockRates: Record<string, number> = {
  "USD:NGN": 1490,
  "GBP:NGN": 1892,
  "EUR:NGN": 1604,
  "USD:KES": 129.5,
  "USD:GHS": 15.1,
  "EUR:GHS": 16.4,
};

function getFallbackRate(from: string, to: string) {
  return mockRates[`${from}:${to}`] ?? 1;
}

async function getLiveRate(from: string, to: string) {
  const baseUrl = process.env.FX_API_URL ?? "https://api.frankfurter.app/latest";
  const response = await fetch(`${baseUrl}?from=${from}&to=${to}`, {
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`FX provider failed with ${response.status}`);
  }

  const payload = (await response.json()) as { rates?: Record<string, number> };
  const rate = payload.rates?.[to];

  if (!rate) {
    throw new Error("FX provider did not return a rate");
  }

  return rate;
}

export async function createFxQuote(input: QuoteInput): Promise<QuoteResult> {
  const liveEnabled = process.env.FX_LIVE_QUOTES === "true";
  const rate = liveEnabled
    ? await getLiveRate(input.from, input.to).catch(() =>
        getFallbackRate(input.from, input.to),
      )
    : getFallbackRate(input.from, input.to);

  const feeRate = input.amount >= 10000 ? 0.0125 : 0.015;
  const feeAmount = Number((input.amount * feeRate).toFixed(2));
  const destinationAmount = Number(((input.amount - feeAmount) * rate).toFixed(2));

  return {
    destinationAmount,
    fxRate: rate,
    feeAmount,
    providerReference: `FX-${Date.now()}`,
    providerName: process.env.FX_PROVIDER_NAME ?? "Mock FX Oracle",
    expiresAt: addMinutes(new Date(), 15),
  };
}

export async function createEscrowIntent(dealId: string) {
  return {
    providerName: process.env.ESCROW_PROVIDER_NAME ?? "Stripe Treasury / MANGOPAY adapter",
    providerReference: `ESCROW-${dealId.slice(0, 8).toUpperCase()}`,
  };
}

export async function notifyDealCreated(customerEmail: string, dealId: string) {
  return {
    providerName:
      process.env.NOTIFICATION_PROVIDER_NAME ?? "Resend + Twilio adapter",
    deliveryTarget: customerEmail,
    messageId: `MSG-${dealId.slice(0, 8).toUpperCase()}`,
  };
}
