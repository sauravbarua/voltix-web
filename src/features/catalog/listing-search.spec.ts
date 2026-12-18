import { describe, expect, it } from 'vitest';

import {
  EMPTY_PARAMS,
  apiQuery,
  clearFilters,
  listingHref,
  resolveSearchSort,
  sortFromValue,
  toQueryString,
} from './listing-query';

const search = { ...EMPTY_PARAMS, q: 'ordinateur lenovo', sort: 'relevance' as const };

describe('search text in the listing helpers', () => {
  it('keeps q in the links and leaves the default relevance sort out', () => {
    expect(toQueryString(search)).toBe('q=ordinateur+lenovo');
    expect(toQueryString({ ...search, sort: 'newest' })).toBe('q=ordinateur+lenovo&sort=newest');
    expect(listingHref('/recherche', search, { inStock: true })).toBe(
      '/recherche?q=ordinateur+lenovo&inStock=true',
    );
  });

  it('keeps the search text when the filters are cleared', () => {
    expect(clearFilters({ ...search, inStock: true, brand: 'lenovo' })).toMatchObject({
      q: 'ordinateur lenovo',
      inStock: false,
      brand: null,
    });
  });

  it('always sends the sort with a search text, and leaves q out otherwise', () => {
    expect(apiQuery(search, {})).toMatchObject({ q: 'ordinateur lenovo', sort: 'relevance' });
    expect(apiQuery({ ...search, sort: 'newest' }, {})).toMatchObject({ sort: 'newest' });
    expect(apiQuery(EMPTY_PARAMS, {})).not.toHaveProperty('q');
    expect(apiQuery(EMPTY_PARAMS, {})).not.toHaveProperty('sort');
  });
});

describe('search sort', () => {
  it('defaults to relevance and accepts the other known sorts', () => {
    expect(resolveSearchSort(undefined)).toBe('relevance');
    expect(resolveSearchSort('nonsense')).toBe('relevance');
    expect(resolveSearchSort('price_asc')).toBe('price_asc');
    expect(sortFromValue('relevance')).toBe('relevance');
    expect(sortFromValue('price_desc')).toBe('price_desc');
  });
});
