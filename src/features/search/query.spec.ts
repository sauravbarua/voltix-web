import { describe, expect, it } from 'vitest';

import { MAX_QUERY_LENGTH, isSearchable, normalizeQuery } from './query';

describe('normalizeQuery', () => {
  it('trims and collapses the spaces', () => {
    expect(normalizeQuery('  ordinateur   lenovo ')).toBe('ordinateur lenovo');
  });

  it('returns null for a blank or missing text', () => {
    expect(normalizeQuery('   ')).toBeNull();
    expect(normalizeQuery(undefined)).toBeNull();
    expect(normalizeQuery(null)).toBeNull();
  });

  it('keeps at most 100 characters', () => {
    expect(normalizeQuery('a'.repeat(150))?.length).toBe(MAX_QUERY_LENGTH);
  });
});

describe('isSearchable', () => {
  it('needs two characters', () => {
    expect(isSearchable(null)).toBe(false);
    expect(isSearchable('a')).toBe(false);
    expect(isSearchable('tv')).toBe(true);
  });
});
