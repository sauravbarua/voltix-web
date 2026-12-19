import { describe, expect, it } from 'vitest';
import { dashboardHref, parisToday, parsePeriod, previousRange, rangeFor } from './period';

describe('parsePeriod', () => {
  it('reads 7, 30 and 90 and falls back to 30', () => {
    expect(parsePeriod(new URLSearchParams('periode=7'))).toBe(7);
    expect(parsePeriod(new URLSearchParams('periode=90'))).toBe(90);
    expect(parsePeriod(new URLSearchParams('periode=12'))).toBe(30);
    expect(parsePeriod(new URLSearchParams())).toBe(30);
  });
});

describe('parisToday', () => {
  it('uses the Paris calendar day, not the UTC one', () => {
    expect(parisToday(new Date('2026-12-18T23:30:00Z'))).toBe('2026-12-19');
    expect(parisToday(new Date('2026-12-19T10:00:00Z'))).toBe('2026-12-19');
  });
});

describe('ranges', () => {
  it('covers the last N days, today included', () => {
    expect(rangeFor(30, '2026-12-17')).toEqual({ from: '2026-11-18', to: '2026-12-17' });
    expect(rangeFor(7, '2026-12-17')).toEqual({ from: '2026-12-11', to: '2026-12-17' });
  });

  it('puts the previous period right before', () => {
    expect(previousRange({ from: '2026-11-18', to: '2026-12-17' }, 30)).toEqual({
      from: '2026-10-19',
      to: '2026-11-17',
    });
  });
});

describe('dashboardHref', () => {
  it('leaves out the default period', () => {
    expect(dashboardHref(30)).toBe('/admin');
    expect(dashboardHref(7)).toBe('/admin?periode=7');
  });
});
