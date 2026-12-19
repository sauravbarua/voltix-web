import { describe, expect, it } from 'vitest';
import {
  EMPTY_PRODUCT,
  toCreateProductBody,
  toUpdateProductBody,
  validateProduct,
  type ProductValues,
} from './product-form';

const values = (patch: Partial<ProductValues> = {}): ProductValues => ({
  name: ' Galaxy Aria ',
  brandId: 'b1',
  categoryId: 'c1',
  slug: '',
  shortDescription: ' Un smartphone ',
  description: ' Une description ',
  ...patch,
});

describe('validateProduct', () => {
  it('accepts a complete product', () => {
    expect(validateProduct(values(), true)).toEqual({});
  });

  it('asks for every required field', () => {
    expect(Object.keys(validateProduct(EMPTY_PRODUCT, true)).sort()).toEqual([
      'brandId',
      'categoryId',
      'description',
      'name',
      'shortDescription',
    ]);
  });

  it('does not ask for the category when editing', () => {
    expect(validateProduct(values({ categoryId: '' }), false)).toEqual({});
  });

  it('checks the lengths and the slug', () => {
    expect(
      validateProduct(values({ shortDescription: 'x'.repeat(301) }), true).shortDescription,
    ).toBeTruthy();
    expect(
      validateProduct(values({ description: 'x'.repeat(10_001) }), true).description,
    ).toBeTruthy();
    expect(validateProduct(values({ slug: 'Galaxy Aria' }), true).slug).toBeTruthy();
    expect(validateProduct(values({ slug: 'galaxy-aria' }), true).slug).toBeUndefined();
  });
});

describe('toCreateProductBody', () => {
  const variant = {
    sku: 'A',
    priceCents: 100,
    stock: 0,
    isActive: true,
    attributes: {},
    swatches: {},
  };

  it('trims the text and leaves out an empty slug', () => {
    expect(toCreateProductBody(values(), { screen: 6.1 }, variant)).toEqual({
      brandId: 'b1',
      categoryId: 'c1',
      name: 'Galaxy Aria',
      shortDescription: 'Un smartphone',
      description: 'Une description',
      specs: { screen: 6.1 },
      variants: [variant],
    });
    expect(toCreateProductBody(values({ slug: ' galaxy ' }), {}, variant).slug).toBe('galaxy');
  });
});

describe('toUpdateProductBody', () => {
  it('sends the slug only when it changed, and the specs only when given', () => {
    expect(toUpdateProductBody(values({ slug: 'galaxy-aria' }), 'galaxy-aria', null)).toEqual({
      name: 'Galaxy Aria',
      brandId: 'b1',
      shortDescription: 'Un smartphone',
      description: 'Une description',
    });
    const changed = toUpdateProductBody(values({ slug: 'galaxy-2' }), 'galaxy-aria', {
      screen: 6.1,
    });
    expect(changed.slug).toBe('galaxy-2');
    expect(changed.specs).toEqual({ screen: 6.1 });
    expect(toUpdateProductBody(values({ slug: '' }), 'galaxy-aria', {}).slug).toBeUndefined();
  });
});
