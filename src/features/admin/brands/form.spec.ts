import { describe, expect, it } from 'vitest';

import {
  LOGO_MAX_BYTES,
  checkLogo,
  toCreateBody,
  toUpdateBody,
  validateBrand,
  type BrandValues,
} from './form';

const values = (patch: Partial<BrandValues> = {}): BrandValues => ({
  name: 'Philips',
  slug: '',
  description: '',
  ...patch,
});

describe('validateBrand', () => {
  it('accepts a name alone', () => {
    expect(validateBrand(values())).toEqual({});
  });

  it('asks for a name, a clean slug and a short description', () => {
    expect(validateBrand(values({ name: '   ' })).name).toBe('Le nom est obligatoire.');
    expect(validateBrand(values({ slug: 'Philips Hue' })).slug).toBeTruthy();
    expect(validateBrand(values({ slug: 'philips-hue' })).slug).toBeUndefined();
    expect(validateBrand(values({ description: 'x'.repeat(2001) })).description).toBeTruthy();
  });
});

describe('checkLogo', () => {
  it('refuses another type and a file above 2 MB', () => {
    expect(checkLogo({ type: 'image/png', size: 1000 })).toBeNull();
    expect(checkLogo({ type: 'image/gif', size: 1000 })).toMatch(/JPG, PNG, WebP ou AVIF/);
    expect(checkLogo({ type: 'image/png', size: LOGO_MAX_BYTES + 1 })).toMatch(/2 Mo/);
    expect(checkLogo({ type: 'image/png', size: LOGO_MAX_BYTES })).toBeNull();
  });
});

describe('request bodies', () => {
  it('leaves out what is empty when creating', () => {
    expect(toCreateBody(values({ name: ' Philips ' }))).toEqual({ name: 'Philips' });
    expect(toCreateBody(values({ slug: 'philips', description: ' Éclairage ' }))).toEqual({
      name: 'Philips',
      slug: 'philips',
      description: 'Éclairage',
    });
  });

  it('clears the description but keeps the slug when updating', () => {
    expect(toUpdateBody(values())).toEqual({ name: 'Philips', description: null });
    expect(toUpdateBody(values({ slug: 'philips' }))).toEqual({
      name: 'Philips',
      slug: 'philips',
      description: null,
    });
  });
});
