import { describe, expect, it } from 'vitest';
import { calculateExchangeQuote, convertCurrency } from './money';

describe('money domain', () => {
  it('calculates exchange quotes with escrow and tier fees', () => {
    const quote = calculateExchangeQuote({
      amount: 1000,
      from: 'USD',
      to: 'NGN',
      customerTier: 'verified',
    });

    expect(quote.recipientAmount).toBe(1495000);
    expect(quote.feeAmount).toBe(12);
    expect(quote.escrowFee).toBe(4.5);
    expect(quote.totalDebit).toBe(1016.5);
  });

  it('converts any supported currency back to USD', () => {
    expect(convertCurrency(1495, 'NGN', 'USD')).toBe(1);
  });

  it('rejects invalid quote amounts', () => {
    expect(() =>
      calculateExchangeQuote({
        amount: 0,
        from: 'USD',
        to: 'GBP',
        customerTier: 'starter',
      }),
    ).toThrow('Amount must be a positive number.');
  });
});
