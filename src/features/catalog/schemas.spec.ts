import { describe, expect, it } from 'vitest';
import { brandSummarySchema, categorySummarySchema, productCardSchema } from './schemas';

/** A card exactly as GET /api/v1/home returned it (LG UltraGear). */
const apiCard = {
  id: '7ba03085-55d2-420a-b9dc-9bb99736bb8f',
  slug: 'lg-ultragear-27gr95qe',
  name: 'LG UltraGear 27GR95QE',
  brand: { id: '3a95edab-e8c9-4aeb-a2b8-9503541c09c5', name: 'LG', slug: 'lg' },
  image: {
    publicId: 'voltix/products/7ba03085-55d2-420a-b9dc-9bb99736bb8f/73569cdf',
    alt: 'LG UltraGear 27GR95QE',
  },
  priceFromCents: 69900,
  compareAtFromCents: 99900,
  hasMultiplePrices: false,
  rating: { average: null, count: 0 },
  availability: 'LOW_STOCK',
  lowStockQuantity: 5,
  keySpecs: [
    { label: "Taille d'écran", value: '26,5 pouces' },
    { label: 'Résolution', value: 'WQHD' },
  ],
  badges: ['SALE'],
};

describe('productCardSchema', () => {
  it('accepts a card as the API sends it', () => {
    expect(productCardSchema.safeParse(apiCard).success).toBe(true);
  });

  it('accepts a card without image, price reduction or rating', () => {
    const result = productCardSchema.safeParse({
      ...apiCard,
      image: null,
      compareAtFromCents: null,
      badges: [],
    });
    expect(result.success).toBe(true);
  });

  it('rejects an availability it does not know', () => {
    expect(productCardSchema.safeParse({ ...apiCard, availability: 'SOLD' }).success).toBe(false);
  });

  it('drops fields it does not know', () => {
    const result = productCardSchema.parse({ ...apiCard, internalNote: 'x' });
    expect('internalNote' in result).toBe(false);
  });
});

describe('categorySummarySchema', () => {
  it('accepts a category without image', () => {
    const result = categorySummarySchema.safeParse({
      id: 'df6c8317-dd65-4c35-96b0-e086041daddb',
      name: 'Smartphones',
      slug: 'smartphones',
      image: null,
      productCount: 13,
    });
    expect(result.success).toBe(true);
  });
});

describe('brandSummarySchema', () => {
  it('accepts a brand with a logo and no description', () => {
    const result = brandSummarySchema.safeParse({
      id: 'c41c474f-8276-49b0-99c4-131684d5e398',
      name: 'Apple',
      slug: 'apple',
      description: null,
      logo: { publicId: 'voltix/brands/c41c474f', alt: 'Apple' },
      productCount: 21,
    });
    expect(result.success).toBe(true);
  });
});
