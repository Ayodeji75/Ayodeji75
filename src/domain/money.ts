export type CurrencyCode = 'USD' | 'GBP' | 'EUR' | 'NGN' | 'GHS' | 'KES' | 'ZAR';

export type QuoteRequest = {
  from: CurrencyCode;
  to: CurrencyCode;
  amount: number;
  customerTier: 'starter' | 'verified' | 'business';
};

export type ExchangeQuote = QuoteRequest & {
  rate: number;
  feeRate: number;
  feeAmount: number;
  escrowFee: number;
  recipientAmount: number;
  totalDebit: number;
  expiresInMinutes: number;
};

const usdRates: Record<CurrencyCode, number> = {
  USD: 1,
  GBP: 0.79,
  EUR: 0.92,
  NGN: 1495,
  GHS: 12.9,
  KES: 129,
  ZAR: 18.1,
};

const feeRates: Record<QuoteRequest['customerTier'], number> = {
  starter: 0.018,
  verified: 0.012,
  business: 0.008,
};

export const currencyNames: Record<CurrencyCode, string> = {
  USD: 'US Dollar',
  GBP: 'British Pound',
  EUR: 'Euro',
  NGN: 'Nigerian Naira',
  GHS: 'Ghanaian Cedi',
  KES: 'Kenyan Shilling',
  ZAR: 'South African Rand',
};

export const currencies = Object.keys(currencyNames) as CurrencyCode[];

export function calculateExchangeQuote(request: QuoteRequest): ExchangeQuote {
  if (request.amount <= 0 || !Number.isFinite(request.amount)) {
    throw new Error('Amount must be a positive number.');
  }

  const rate = usdRates[request.to] / usdRates[request.from];
  const feeRate = feeRates[request.customerTier];
  const feeAmount = roundMoney(request.amount * feeRate);
  const escrowFee = roundMoney(Math.max(request.amount * 0.0045, 3));
  const recipientAmount = roundMoney(request.amount * rate);
  const totalDebit = roundMoney(request.amount + feeAmount + escrowFee);

  return {
    ...request,
    rate,
    feeRate,
    feeAmount,
    escrowFee,
    recipientAmount,
    totalDebit,
    expiresInMinutes: 12,
  };
}

export function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  return roundMoney(amount * (usdRates[to] / usdRates[from]));
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'NGN' || currency === 'KES' ? 0 : 2,
  }).format(amount);
}

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}
