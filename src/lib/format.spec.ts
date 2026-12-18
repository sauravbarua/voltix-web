import { describe, expect, it } from 'vitest';
import { discountPercent, formatEuros, formatRating } from './format';

/** Intl uses no-break and narrow no-break spaces; compare with plain spaces. */
const plain = (text: string): string => text.replace(/[\u00a0\u202f]/g, ' ');

describe('formatEuros', () => {
  it('formats cents with a decimal comma', () => {
    expect(plain(formatEuros(81900))).toBe('819,00 €');
  });

  it('groups thousands', () => {
    expect(plain(formatEuros(129900))).toBe('1 299,00 €');
  });

  it('formats zero', () => {
    expect(plain(formatEuros(0))).toBe('0,00 €');
  });
});

describe('formatRating', () => {
  it('always shows one decimal', () => {
    expect(formatRating(4)).toBe('4,0');
  });

  it('uses a decimal comma', () => {
    expect(formatRating(4.8)).toBe('4,8');
  });
});

describe('discountPercent', () => {
  it('rounds the reduction to a whole percent', () => {
    expect(discountPercent(81900, 96900)).toBe(15);
  });

  it('computes a larger reduction', () => {
    expect(discountPercent(69900, 99900)).toBe(30);
  });

  it('returns null without a compare-at price', () => {
    expect(discountPercent(69900, null)).toBeNull();
  });

  it('returns null when the compare-at price is not higher', () => {
    expect(discountPercent(1000, 1000)).toBeNull();
    expect(discountPercent(1000, 900)).toBeNull();
  });

  it('returns null when the reduction rounds to zero', () => {
    expect(discountPercent(99990, 100000)).toBeNull();
  });
});
