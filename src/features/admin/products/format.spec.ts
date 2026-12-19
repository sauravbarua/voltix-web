import { describe, expect, it } from 'vitest';
import { formatPrice, leafCategoryOptions, productCountLabel, variantCountLabel } from './format';

describe('formatPrice', () => {
  it('formats cents as euros', () => {
    expect(formatPrice(72900)).toMatch(/^729,00\s€$/);
    expect(formatPrice(115900)).toMatch(/^1\s159,00\s€$/);
  });
});

describe('labels', () => {
  it('uses the right singular and plural', () => {
    expect(variantCountLabel(0)).toBe('Aucune variante');
    expect(variantCountLabel(1)).toBe('1 variante');
    expect(variantCountLabel(3)).toBe('3 variantes');
    expect(productCountLabel(0)).toBe('Aucun produit');
    expect(productCountLabel(1)).toBe('1 produit');
    expect(productCountLabel(21)).toBe('21 produits');
  });
});

describe('leafCategoryOptions', () => {
  it('lists only final categories, with their path, sorted', () => {
    const options = leafCategoryOptions([
      { id: 'a', parentId: null, name: 'Téléphonie' },
      { id: 'b', parentId: 'a', name: 'Smartphones' },
      { id: 'c', parentId: 'a', name: 'Accessoires' },
      { id: 'd', parentId: null, name: 'Audio' },
    ]);
    expect(options).toEqual([
      { id: 'd', label: 'Audio' },
      { id: 'c', label: 'Téléphonie › Accessoires' },
      { id: 'b', label: 'Téléphonie › Smartphones' },
    ]);
  });

  it('does not loop on a broken parent chain', () => {
    const options = leafCategoryOptions([{ id: 'x', parentId: 'missing', name: 'Orphan' }]);
    expect(options).toEqual([{ id: 'x', label: 'Orphan' }]);
  });
});
