import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "NGN" || currency === "KES" ? 0 : 2,
  }).format(amount);
}

export function formatPercent(value: number) {
  return `${value.toFixed(2)}%`;
}

export function scoreToSeverity(score: number) {
  if (score >= 75) {
    return "Critical";
  }

  if (score >= 50) {
    return "Elevated";
  }

  if (score >= 30) {
    return "Watch";
  }

  return "Low";
}
