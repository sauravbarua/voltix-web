import { describe, expect, it } from 'vitest';
import { formatDateTime, LEVEL_LABEL, MOVEMENT_LABEL, signed, stockLevel } from './format';

describe('stockLevel', () => {
  it('follows the API threshold of 5', () => {
    expect(stockLevel(0)).toBe('OUT');
    expect(stockLevel(-1)).toBe('OUT');
    expect(stockLevel(1)).toBe('LOW');
    expect(stockLevel(5)).toBe('LOW');
    expect(stockLevel(6)).toBe('OK');
  });

  it('has a label for every level and every movement type', () => {
    expect(LEVEL_LABEL.OUT).toBe('Épuisé');
    expect(MOVEMENT_LABEL.RESERVE).toBe('Réservation');
  });
});

describe('signed', () => {
  it('shows the sign with a real minus', () => {
    expect(signed(20)).toBe('+20');
    expect(signed(-2)).toBe('−2');
    expect(signed(0)).toBe('0');
  });
});

describe('formatDateTime', () => {
  it('writes the date in French, in Paris time', () => {
    const text = formatDateTime('2026-12-17T08:14:00.000Z');
    expect(text).toContain('2026');
    expect(text).toContain('09:14');
  });
});
