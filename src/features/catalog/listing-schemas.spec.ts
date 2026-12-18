import { describe, expect, it } from 'vitest';
import { brandsSchema, categoryTreeSchema, listingSchema } from './listing-schemas';

const product = {
  id: '526f0082-88f0-4a68-bba8-94c69a23affe',
  slug: 'iphone-17-pro-max',
  name: 'iPhone 17 Pro Max',
  brand: { id: 'c41c474f', name: 'Apple', slug: 'apple' },
  image: { publicId: 'voltix/products/a/b', alt: 'Vue de face' },
  priceFromCents: 147900,
  compareAtFromCents: null,
  hasMultiplePrices: true,
  rating: { average: 4, count: 1 },
  availability: 'IN_STOCK',
  lowStockQuantity: null,
  keySpecs: [{ label: 'Stockage', value: '256 / 512 Go' }],
  badges: ['NEW'],
};

const facets = {
  brands: [{ value: 'apple', label: 'Apple', count: 21 }],
  price: { min: 2500, max: 229900 },
  inStockCount: 68,
  ratings: [{ min: 4, count: 30 }],
  attributes: [],
};

describe('listingSchema', () => {
  it('parses a real listing answer and ignores the spec facets', () => {
    const listing = listingSchema.parse({
      items: [product],
      page: 1,
      pageSize: 24,
      total: 70,
      category: null,
      facets,
      appliedFilters: [{ key: 'brand', label: 'Apple', value: 'apple' }],
    });

    expect(listing.items[0]?.slug).toBe('iphone-17-pro-max');
    expect(listing.facets.brands[0]?.count).toBe(21);
    expect(listing.appliedFilters).toHaveLength(1);
    expect(listing.facets).not.toHaveProperty('attributes');
  });

  it('accepts an empty listing with no price bounds', () => {
    const listing = listingSchema.parse({
      items: [],
      page: 999,
      pageSize: 24,
      total: 0,
      category: null,
      facets: { ...facets, price: { min: null, max: null } },
      appliedFilters: [],
    });

    expect(listing.items).toEqual([]);
    expect(listing.facets.price).toEqual({ min: null, max: null });
  });
});

describe('tree and brands wrappers', () => {
  it('parses the nested category tree and the brands list', () => {
    const tree = categoryTreeSchema.parse({
      items: [
        {
          id: '1',
          name: 'Smartphones',
          slug: 'smartphones',
          image: null,
          productCount: 13,
          children: [
            { id: '2', name: 'iPhone', slug: 'iphone', image: null, productCount: 5, children: [] },
          ],
        },
      ],
    });
    const brands = brandsSchema.parse({
      items: [
        { id: '3', name: 'Acer', slug: 'acer', description: null, logo: null, productCount: 3 },
      ],
    });

    expect(tree.items[0]?.children[0]?.slug).toBe('iphone');
    expect(brands.items[0]?.name).toBe('Acer');
  });
});
