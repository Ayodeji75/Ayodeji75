import type { CurrencyCode } from "../domain";

export const currencyLabels: Record<CurrencyCode, string> = {
  NGN: "Nigerian naira",
  USD: "US dollar",
  GBP: "British pound",
  EUR: "Euro",
  GHS: "Ghanaian cedi",
  KES: "Kenyan shilling",
};

const demoRates: Record<CurrencyCode, Partial<Record<CurrencyCode, number>>> = {
  USD: { NGN: 1520, GBP: 0.79, EUR: 0.92, GHS: 12.4, KES: 129.5 },
  NGN: { USD: 0.00066, GBP: 0.00052, EUR: 0.00061, GHS: 0.0082, KES: 0.085 },
  GBP: { USD: 1.27, NGN: 1931, EUR: 1.16, GHS: 15.75, KES: 164.5 },
  EUR: { USD: 1.09, NGN: 1652, GBP: 0.86, GHS: 13.52, KES: 141.1 },
  GHS: { USD: 0.081, NGN: 122.5, GBP: 0.064, EUR: 0.074, KES: 10.45 },
  KES: { USD: 0.0077, NGN: 11.73, GBP: 0.0061, EUR: 0.0071, GHS: 0.096 },
};

export function getDemoRate(source: CurrencyCode, target: CurrencyCode) {
  if (source === target) return 1;
  const rate = demoRates[source][target];

  if (!rate) {
    throw new Error(`No demo rate configured for ${source}/${target}`);
  }

  return rate;
}

export function formatCurrency(value: number, currency: CurrencyCode) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "NGN" || currency === "KES" ? 0 : 2,
  }).format(value);
}

export function formatPercent(value: number) {
  return new Intl.NumberFormat("en", {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(value);
}
