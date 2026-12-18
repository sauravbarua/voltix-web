import { describe, expect, it } from 'vitest';
import { makeProduct } from './fixtures';
import { makeDetail } from './product-fixtures';
import { productDetailSchema, relatedSchema, reviewsSchema } from './product-schemas';

describe('productDetailSchema', () => {
  it('parses a product detail without changing it', () => {
    expect(productDetailSchema.parse(makeDetail())).toEqual(makeDetail());
  });
});

describe('reviews and related wrappers', () => {
  it('parses a page of reviews and a list of related products', () => {
    const reviews = reviewsSchema.parse({
      items: [
        {
          id: 'r1',
          rating: 4,
          title: 'Très bien',
          body: 'Bon produit.',
          authorName: 'Julien P.',
          createdAt: '2026-11-09T10:00:00.000Z',
          updatedAt: '2026-11-09T10:00:00.000Z',
        },
      ],
      page: 1,
      pageSize: 5,
      total: 1,
    });
    const related = relatedSchema.parse({ items: [makeProduct()] });

    expect(reviews.items[0]?.authorName).toBe('Julien P.');
    expect(related.items).toHaveLength(1);
  });
});
