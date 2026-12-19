import { describe, expect, it } from 'vitest';
import { formatDate, VISIBILITY_LABEL } from './format';

describe('formatDate', () => {
  it('writes a short French date', () => {
    expect(formatDate('2026-12-08T10:00:00.000Z')).toBe('8 déc. 2026');
  });
});

describe('VISIBILITY_LABEL', () => {
  it('names the three filters', () => {
    expect(Object.values(VISIBILITY_LABEL)).toEqual(['Toutes', 'Visibles', 'Masqués']);
  });
});
