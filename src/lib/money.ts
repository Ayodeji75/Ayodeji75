const ZERO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW"]);

export function getCurrencyFractionDigits(currency: string) {
  return ZERO_DECIMAL_CURRENCIES.has(currency.toUpperCase()) ? 0 : 2;
}

export function formatMoney(minorAmount: number, currency: string) {
  const digits = getCurrencyFractionDigits(currency);
  const divisor = 10 ** digits;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(minorAmount / divisor);
}

export function parseMoneyInput(value: FormDataEntryValue | null, currency: string) {
  const amount = typeof value === "string" ? Number(value) : Number.NaN;

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Enter a valid amount.");
  }

  const digits = getCurrencyFractionDigits(currency);
  return Math.round(amount * 10 ** digits);
}
