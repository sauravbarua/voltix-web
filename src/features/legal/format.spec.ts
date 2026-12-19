import { describe, expect, it } from 'vitest';

import { formatLegalDate } from './format';

describe('formatLegalDate', () => {
  it('writes the first of the month as 1er', () => {
    expect(formatLegalDate('2026-12-01')).toBe('1er décembre 2026');
  });

  it('writes the other days as numbers, without a leading zero', () => {
    expect(formatLegalDate('2026-02-09')).toBe('9 février 2026');
    expect(formatLegalDate('2026-08-31')).toBe('31 août 2026');
  });

  it('returns what it cannot read', () => {
    expect(formatLegalDate('demain')).toBe('demain');
    expect(formatLegalDate('2026-13-01')).toBe('2026-13-01');
  });
});
