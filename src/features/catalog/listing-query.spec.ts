import { describe, expect, it } from 'vitest';
import type { CategoryTreeNode } from './listing-schemas';
import {
  EMPTY_PARAMS,
  apiQuery,
  centsToEuros,
  clearFilters,
  flattenCategories,
  listingHref,
  parseEuros,
  parseListingParams,
  removeFilterPatch,
  toQueryString,
  totalPagesOf,
} from './listing-query';

describe('parseListingParams', () => {
  it('returns the defaults for an empty query', () => {
    expect(parseListingParams({})).toEqual(EMPTY_PARAMS);
  });

  it('reads every supported parameter', () => {
    expect(
      parseListingParams({
        brand: 'apple',
        category: 'macbook',
        minPrice: '30000',
        maxPrice: '150000',
        inStock: 'true',
        onSale: 'true',
        minRating: '4',
        sort: 'price_asc',
        page: '3',
      }),
    ).toEqual({
      brand: 'apple',
      category: 'macbook',
      minPriceCents: 30000,
      maxPriceCents: 150000,
      inStock: true,
      onSale: true,
      minRating: 4,
      sort: 'price_asc',
      page: 3,
    });
  });

  it('ignores invalid values', () => {
    expect(
      parseListingParams({
        brand: 'Apple;DROP',
        category: '',
        minPrice: '-5',
        maxPrice: '1e3',
        inStock: 'yes',
        onSale: '1',
        minRating: '7',
        sort: 'bogus',
        page: '0',
      }),
    ).toEqual(EMPTY_PARAMS);
  });

  it('drops a maximum price below the minimum', () => {
    const params = parseListingParams({ minPrice: '2000', maxPrice: '1000' });

    expect(params.minPriceCents).toBe(2000);
    expect(params.maxPriceCents).toBeNull();
  });

  it('takes the first value of a repeated parameter and the first slug of a list', () => {
    expect(parseListingParams({ brand: ['apple', 'asus'], page: ['2', '3'] })).toMatchObject({
      brand: 'apple',
      page: 2,
    });
    expect(parseListingParams({ brand: 'apple,asus' }).brand).toBe('apple');
  });
});

describe('toQueryString and listingHref', () => {
  it('leaves the defaults out and keeps a stable order', () => {
    expect(toQueryString(EMPTY_PARAMS)).toBe('');
    expect(
      toQueryString({
        ...EMPTY_PARAMS,
        brand: 'apple',
        minPriceCents: 100,
        inStock: true,
        sort: 'price_desc',
        page: 2,
      }),
    ).toBe('brand=apple&minPrice=100&inStock=true&sort=price_desc&page=2');
  });

  it('goes back to page 1 when a filter changes, and drops an emptied query', () => {
    expect(listingHref('/c', { ...EMPTY_PARAMS, page: 3 }, { inStock: true })).toBe(
      '/c?inStock=true',
    );
    expect(listingHref('/c', { ...EMPTY_PARAMS, inStock: true }, { inStock: false })).toBe('/c');
  });

  it('keeps the page when the patch sets it', () => {
    expect(listingHref('/c', EMPTY_PARAMS, { page: 2 })).toBe('/c?page=2');
  });
});

describe('clearFilters and removeFilterPatch', () => {
  it('clears every filter but keeps the sort', () => {
    expect(clearFilters({ ...EMPTY_PARAMS, brand: 'apple', sort: 'price_asc', page: 4 })).toEqual({
      ...EMPTY_PARAMS,
      sort: 'price_asc',
    });
  });

  it('maps an applied filter of the API to the parameter it removes', () => {
    expect(removeFilterPatch({ key: 'brand', label: 'Apple', value: 'apple' })).toEqual({
      brand: null,
    });
    expect(removeFilterPatch({ key: 'minPrice', label: 'x', value: '1' })).toEqual({
      minPriceCents: null,
    });
    expect(removeFilterPatch({ key: 'q', label: 'x', value: 'y' })).toEqual({});
  });
});

describe('apiQuery', () => {
  it('sends only the page size when nothing is set', () => {
    expect(apiQuery(EMPTY_PARAMS, { category: 'smartphones' })).toEqual({
      pageSize: '24',
      category: 'smartphones',
    });
  });

  it('lets the route fix the brand and sends every filter in the API format', () => {
    expect(
      apiQuery(
        {
          ...EMPTY_PARAMS,
          brand: 'asus',
          minPriceCents: 100,
          maxPriceCents: 900,
          inStock: true,
          onSale: true,
          minRating: 3,
          sort: 'rating_desc',
          page: 2,
        },
        { brand: 'apple' },
      ),
    ).toEqual({
      pageSize: '24',
      brand: 'apple',
      minPrice: '100',
      maxPrice: '900',
      inStock: 'true',
      onSale: 'true',
      minRating: '3',
      sort: 'rating_desc',
      page: '2',
    });
  });
});

describe('euros and pages', () => {
  it('reads what a shopper types in a price field', () => {
    expect(parseEuros('')).toEqual({ valid: true, cents: null });
    expect(parseEuros('300')).toEqual({ valid: true, cents: 30000 });
    expect(parseEuros('1 299,90')).toEqual({ valid: true, cents: 129990 });
    expect(parseEuros('19.99')).toEqual({ valid: true, cents: 1999 });
    expect(parseEuros('abc')).toEqual({ valid: false });
    expect(parseEuros('12,345')).toEqual({ valid: false });
    expect(parseEuros('1234567')).toEqual({ valid: false });
  });

  it('writes cents back as a field value', () => {
    expect(centsToEuros(null)).toBe('');
    expect(centsToEuros(30000)).toBe('300');
    expect(centsToEuros(129990)).toBe('1299,90');
    expect(centsToEuros(1999)).toBe('19,99');
  });

  it('counts at least one page', () => {
    expect(totalPagesOf(0, 24)).toBe(1);
    expect(totalPagesOf(24, 24)).toBe(1);
    expect(totalPagesOf(25, 24)).toBe(2);
  });
});

describe('flattenCategories', () => {
  it('lists the tree in order with its depth', () => {
    const node = (slug: string, children: CategoryTreeNode[] = []): CategoryTreeNode => ({
      id: slug,
      name: slug.toUpperCase(),
      slug,
      productCount: 1,
      children,
    });

    expect(flattenCategories([node('a', [node('b')]), node('c')])).toEqual([
      { slug: 'a', name: 'A', depth: 0 },
      { slug: 'b', name: 'B', depth: 1 },
      { slug: 'c', name: 'C', depth: 0 },
    ]);
  });
});
