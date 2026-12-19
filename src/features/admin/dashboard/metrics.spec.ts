import { describe, expect, it } from 'vitest';
import { averageBasketCents, formatPercent, percentChange, sparklinePoints } from './metrics';

describe('percentChange', () => {
  it('compares with the previous figure', () => {
    expect(percentChange(125, 100)).toBe(25);
    expect(percentChange(50, 100)).toBe(-50);
  });

  it('has nothing to say without a previous figure', () => {
    expect(percentChange(10, 0)).toBeNull();
  });
});

describe('formatPercent', () => {
  it('writes the sign, one decimal and a comma', () => {
    expect(formatPercent(12.43)).toBe('+12,4 %');
    expect(formatPercent(-2.31)).toBe('−2,3 %');
    expect(formatPercent(0)).toBe('0 %');
    expect(formatPercent(0.01)).toBe('0 %');
  });
});

describe('averageBasketCents', () => {
  it('rounds and survives zero orders', () => {
    expect(averageBasketCents(1000, 3)).toBe(333);
    expect(averageBasketCents(0, 0)).toBe(0);
  });
});

describe('sparklinePoints', () => {
  it('maps the lowest value to the bottom and the highest to the top', () => {
    expect(sparklinePoints([0, 10])).toBe('0,22 80,2');
  });

  it('draws a flat series in the middle and needs two values', () => {
    expect(sparklinePoints([5, 5, 5])).toBe('0,12 40,12 80,12');
    expect(sparklinePoints([5])).toBeNull();
  });
});
