import { describe, expect, it } from 'vitest';

import { formatDateTime, formatDay, formatPhone, formatTime } from './display';

describe('order display helpers', () => {
  it('formats dates in French, in Paris time', () => {
    expect(formatDay('2026-12-17T10:00:00.000Z')).toBe('17 décembre 2026');
    expect(formatDateTime('2026-12-12T08:14:00.000Z')).toBe('12 déc. 2026, 09:14');
    expect(formatTime('2026-12-12T08:44:00.000Z')).toBe('09:44');
  });

  it('formats a normalised French phone number', () => {
    expect(formatPhone('+33612345678')).toBe('06 12 34 56 78');
  });

  it('leaves any other phone format alone', () => {
    expect(formatPhone('0612345678')).toBe('0612345678');
  });
});
