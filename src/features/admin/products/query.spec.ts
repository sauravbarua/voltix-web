import { describe, expect, it } from 'vitest';
import {
  cleanSearch,
  parseProductListParams,
  productListHref,
  productListQuery,
  withParams,
  type ProductListParams,
} from './query';

const CATEGORY = '11111111-1111-4111-8111-111111111111';
const NONE: ProductListParams = { page: 1, q: null, status: null, categoryId: null };

describe('parseProductListParams', () => {
  it('has no filter by default', () => {
    expect(parseProductListParams(new URLSearchParams())).toEqual(NONE);
  });

  it('reads valid values and cleans the search', () => {
    const search = new URLSearchParams({
      page: '3',
      q: '  casque   audio ',
      statut: 'ARCHIVED',
      categorie: CATEGORY,
    });
    expect(parseProductListParams(search)).toEqual({
      page: 3,
      q: 'casque audio',
      status: 'ARCHIVED',
      categoryId: CATEGORY,
    });
  });

  it('ignores invalid values', () => {
    for (const page of ['abc', '0', '-2', '1.5', '99999']) {
      expect(parseProductListParams(new URLSearchParams({ page })).page).toBe(1);
    }
    const search = new URLSearchParams({ statut: 'DELETED', categorie: 'nope' });
    expect(parseProductListParams(search)).toEqual(NONE);
  });
});

describe('cleanSearch', () => {
  it('turns blank text into null and caps the length', () => {
    expect(cleanSearch('   ')).toBeNull();
    expect(cleanSearch(null)).toBeNull();
    expect(cleanSearch('a'.repeat(150))).toHaveLength(100);
  });
});

describe('productListQuery', () => {
  it('sends only the defined values', () => {
    expect(productListQuery(NONE)).toEqual({ page: 1, pageSize: 20 });
    expect(productListQuery({ page: 2, q: 'a', status: 'ACTIVE', categoryId: CATEGORY })).toEqual({
      page: 2,
      pageSize: 20,
      search: 'a',
      status: 'ACTIVE',
      categoryId: CATEGORY,
    });
  });
});

describe('productListHref', () => {
  it('leaves defaults out of the URL', () => {
    expect(productListHref(NONE)).toBe('/admin/produits');
    expect(productListHref({ page: 2, q: 'casque', status: 'ACTIVE', categoryId: null })).toBe(
      '/admin/produits?q=casque&statut=ACTIVE&page=2',
    );
  });
});

describe('withParams', () => {
  it('goes back to page 1 when a filter changes, unless the page is set', () => {
    const current = { ...NONE, page: 4 };
    expect(withParams(current, { status: 'DRAFT' })).toEqual({ ...NONE, status: 'DRAFT', page: 1 });
    expect(withParams(current, { page: 5 }).page).toBe(5);
  });
});
