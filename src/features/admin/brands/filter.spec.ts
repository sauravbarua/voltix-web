import { describe, expect, it } from 'vitest';

import { filterBrands, upsertBrand } from './filter';
import type { AdminBrand } from './schemas';

const brand = (id: string, name: string): AdminBrand => ({
  id,
  name,
  slug: name.toLowerCase(),
  description: null,
  logo: null,
});

const list = [brand('1', 'Apple'), brand('2', 'Électrolux'), brand('3', 'Sony')];

describe('filterBrands', () => {
  it('ignores case and accents', () => {
    expect(filterBrands(list, 'electro').map((item) => item.name)).toEqual(['Électrolux']);
    expect(filterBrands(list, ' APP ').map((item) => item.name)).toEqual(['Apple']);
    expect(filterBrands(list, '')).toHaveLength(3);
    expect(filterBrands(list, 'zzz')).toHaveLength(0);
  });
});

describe('upsertBrand', () => {
  it('adds in name order and replaces by id', () => {
    expect(upsertBrand(list, brand('4', 'Dyson')).map((item) => item.name)).toEqual([
      'Apple',
      'Dyson',
      'Électrolux',
      'Sony',
    ]);
    const renamed = upsertBrand(list, brand('3', 'Samsung'));
    expect(renamed.map((item) => item.name)).toEqual(['Apple', 'Électrolux', 'Samsung']);
  });
});
