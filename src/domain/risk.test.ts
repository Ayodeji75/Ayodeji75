import { describe, expect, it } from 'vitest';
import { assessTradeRisk } from './risk';

const baseInput = {
  amountUsd: 500,
  senderVerified: true,
  receiverVerified: true,
  senderCountry: 'US',
  receiverCountry: 'US',
  currencyPair: 'USD/GBP' as const,
  previousDisputes: 0,
  deviceTrusted: true,
  velocity24h: 1,
};

describe('risk domain', () => {
  it('auto-approves low-risk escrow releases', () => {
    const risk = assessTradeRisk(baseInput);

    expect(risk.tier).toBe('low');
    expect(risk.action).toBe('auto_approve');
    expect(risk.score).toBe(4);
  });

  it('routes incomplete KYC and cross-border trades to review', () => {
    const risk = assessTradeRisk({
      ...baseInput,
      receiverVerified: false,
      receiverCountry: 'NG',
      currencyPair: 'USD/NGN',
    });

    expect(risk.tier).toBe('review');
    expect(risk.action).toBe('manual_review');
    expect(risk.score).toBeGreaterThanOrEqual(25);
  });

  it('holds and escalates high-value disputed velocity patterns', () => {
    const risk = assessTradeRisk({
      ...baseInput,
      amountUsd: 15000,
      previousDisputes: 2,
      deviceTrusted: false,
      velocity24h: 5,
    });

    expect(risk.tier).toBe('high');
    expect(risk.action).toBe('hold_and_escalate');
    expect(risk.score).toBeGreaterThanOrEqual(55);
  });
});
