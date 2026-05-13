import { env } from "@/lib/env";

const FALLBACK_RATES: Record<string, Record<string, number>> = {
  USD: { NGN: 1450, GBP: 0.79, EUR: 0.92, GHS: 15.2, KES: 128 },
  NGN: { USD: 1 / 1450, GBP: 0.00054, EUR: 0.00063, GHS: 0.0104, KES: 0.088 },
  GBP: { USD: 1.27, NGN: 1840, EUR: 1.16, GHS: 19.3, KES: 163 },
  EUR: { USD: 1.09, NGN: 1590, GBP: 0.86, GHS: 16.6, KES: 140 },
};

function getFallbackRate(base: string, quote: string) {
  if (base === quote) {
    return 1;
  }

  const direct = FALLBACK_RATES[base]?.[quote];
  if (direct) {
    return direct;
  }

  const inverse = FALLBACK_RATES[quote]?.[base];
  if (inverse) {
    return 1 / inverse;
  }

  return 1;
}

async function fetchCurrencyApiRate(base: string, quote: string) {
  const url = new URL("https://api.currencyapi.com/v3/latest");
  url.searchParams.set("apikey", env.FX_API_KEY);
  url.searchParams.set("base_currency", base);
  url.searchParams.set("currencies", quote);

  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("CurrencyAPI quote failed.");
  }

  const payload = (await response.json()) as {
    data?: Record<string, { value: number }>;
  };

  const rate = payload.data?.[quote]?.value;
  if (!rate) {
    throw new Error("CurrencyAPI did not return the requested pair.");
  }

  return rate;
}

async function fetchOpenExchangeRate(base: string, quote: string) {
  const url = new URL("https://openexchangerates.org/api/latest.json");
  url.searchParams.set("app_id", env.FX_API_KEY);
  url.searchParams.set("symbols", [base, quote].join(","));

  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Open Exchange Rates quote failed.");
  }

  const payload = (await response.json()) as {
    rates?: Record<string, number>;
  };

  const usdToBase = base === "USD" ? 1 : payload.rates?.[base];
  const usdToQuote = quote === "USD" ? 1 : payload.rates?.[quote];

  if (!usdToBase || !usdToQuote) {
    throw new Error("Open Exchange Rates did not return both currencies.");
  }

  return usdToQuote / usdToBase;
}

export async function getFxQuote(input: {
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmountMinor: number;
}) {
  const sourceCurrency = input.sourceCurrency.toUpperCase();
  const targetCurrency = input.targetCurrency.toUpperCase();
  let rate = getFallbackRate(sourceCurrency, targetCurrency);
  let provider = "mock";

  try {
    if (env.FX_PROVIDER === "currencyapi" && env.FX_API_KEY) {
      rate = await fetchCurrencyApiRate(sourceCurrency, targetCurrency);
      provider = "currencyapi";
    } else if (env.FX_PROVIDER === "openexchangerates" && env.FX_API_KEY) {
      rate = await fetchOpenExchangeRate(sourceCurrency, targetCurrency);
      provider = "openexchangerates";
    }
  } catch {
    rate = getFallbackRate(sourceCurrency, targetCurrency);
    provider = "mock";
  }

  const feeAmountMinor = Math.max(Math.round(input.sourceAmountMinor * 0.018), 150);
  const netSource = Math.max(input.sourceAmountMinor - feeAmountMinor, 0);
  const quotedAmountMinor = Math.round(netSource * rate);

  return {
    provider,
    rate,
    feeAmountMinor,
    quotedAmountMinor,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  };
}
