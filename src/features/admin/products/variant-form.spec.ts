import { describe, expect, it } from 'vitest';
import type { AdminVariant } from './schemas';
import type { ValueDef } from './spec-form';
import {
  centsToInput,
  emptyVariant,
  euroToCents,
  hasSwatch,
  readVariant,
  toUpdateVariantBody,
  variantValuesOf,
  type VariantValues,
} from './variant-form';

const COLOR: ValueDef = {
  key: 'color',
  label: 'Coloris',
  type: 'TEXT',
  unit: null,
  enumValues: null,
};
const STORAGE: ValueDef = {
  key: 'storage_gb',
  label: 'Stockage',
  type: 'NUMBER',
  unit: 'Go',
  enumValues: null,
};

const filled = (patch: Partial<VariantValues> = {}): VariantValues => ({
  ...emptyVariant(),
  sku: 'APL-1',
  price: '819',
  ...patch,
});

describe('euroToCents and centsToInput', () => {
  it('converts both ways', () => {
    expect(euroToCents('819')).toBe(81900);
    expect(euroToCents('819,9')).toBe(81990);
    expect(euroToCents('819.90 €')).toBe(81990);
    expect(euroToCents('0,05')).toBe(5);
    expect(euroToCents('819,999')).toBeNull();
    expect(euroToCents('abc')).toBeNull();
    expect(euroToCents('')).toBeNull();
    expect(centsToInput(81900)).toBe('819');
    expect(centsToInput(81990)).toBe('819,90');
    expect(centsToInput(5)).toBe('0,05');
  });
});

describe('hasSwatch', () => {
  it('is for colour axes only', () => {
    expect(hasSwatch(COLOR)).toBe(true);
    expect(hasSwatch({ key: 'colour_name', label: 'Teinte' })).toBe(true);
    expect(hasSwatch(STORAGE)).toBe(false);
  });
});

describe('readVariant', () => {
  it('builds the smallest valid body', () => {
    expect(readVariant(filled(), [], { requireAxes: false })).toEqual({
      body: {
        sku: 'APL-1',
        priceCents: 81900,
        stock: 0,
        isActive: true,
        attributes: {},
        swatches: {},
      },
      errors: {},
    });
  });

  it('adds the optional fields, the axes and the swatch of a colour', () => {
    const values = filled({
      ean: '0194253392033',
      compareAt: '969',
      stock: '24',
      position: '2',
      axes: { color: 'Noir', storage_gb: '128' },
      swatches: { color: '#111418', storage_gb: '#ffffff' },
    });
    expect(readVariant(values, [COLOR, STORAGE], { requireAxes: true }).body).toEqual({
      sku: 'APL-1',
      ean: '0194253392033',
      priceCents: 81900,
      compareAtPriceCents: 96900,
      stock: 24,
      position: 2,
      isActive: true,
      attributes: { color: 'Noir', storage_gb: 128 },
      swatches: { color: '#111418' },
    });
  });

  it('reports every mistake', () => {
    const { body, errors } = readVariant(
      filled({ sku: ' ', ean: '123', price: 'x', stock: '-1', position: '2000' }),
      [],
      { requireAxes: false },
    );
    expect(body).toBeNull();
    expect(Object.keys(errors).sort()).toEqual(['ean', 'position', 'price', 'sku', 'stock']);
  });

  it('wants a compare-at price above the price', () => {
    expect(
      readVariant(filled({ compareAt: '819' }), [], { requireAxes: false }).errors.compareAt,
    ).toBe('Le prix barré doit être supérieur au prix.');
    expect(
      readVariant(filled({ compareAt: '700' }), [], { requireAxes: false }).errors.compareAt,
    ).toBeTruthy();
  });

  it('asks for every axis only when required, and checks the swatch format', () => {
    expect(readVariant(filled(), [COLOR], { requireAxes: false }).errors).toEqual({});
    expect(readVariant(filled(), [COLOR], { requireAxes: true }).errors).toEqual({
      'axis:color': 'Renseignez Coloris.',
    });
    const bad = filled({ axes: { color: 'Noir' }, swatches: { color: 'black' } });
    expect(readVariant(bad, [COLOR], { requireAxes: false }).errors).toEqual({
      'swatch:color': 'Format attendu : #RRGGBB.',
    });
  });
});

describe('variantValuesOf', () => {
  it('turns a stored variant into field values', () => {
    const variant: AdminVariant = {
      id: 'v1',
      sku: 'APL-1',
      ean: null,
      priceCents: 81990,
      compareAtPriceCents: 96900,
      stockAvailable: 24,
      isActive: false,
      position: 1,
      attributes: { color: 'Noir', storage_gb: 128 },
      swatches: { color: '#111418' },
    };
    expect(variantValuesOf(variant)).toEqual({
      sku: 'APL-1',
      ean: '',
      price: '819,90',
      compareAt: '969',
      stock: '24',
      position: '1',
      isActive: false,
      axes: { color: 'Noir', storage_gb: '128' },
      swatches: { color: '#111418' },
    });
  });
});

describe('toUpdateVariantBody', () => {
  it('clears the optional prices and EAN with null, and leaves the stock out', () => {
    const { body } = readVariant(filled({ stock: '9' }), [], { requireAxes: false });
    expect(body && toUpdateVariantBody(body)).toEqual({
      sku: 'APL-1',
      ean: null,
      priceCents: 81900,
      compareAtPriceCents: null,
      isActive: true,
      attributes: {},
      swatches: {},
    });
  });

  it('keeps what was filled in', () => {
    const values = filled({
      ean: '0194253392033',
      compareAt: '969',
      position: '2',
      axes: { color: 'Noir' },
    });
    const { body } = readVariant(values, [COLOR], { requireAxes: false });
    expect(body && toUpdateVariantBody(body)).toEqual({
      sku: 'APL-1',
      ean: '0194253392033',
      priceCents: 81900,
      compareAtPriceCents: 96900,
      isActive: true,
      position: 2,
      attributes: { color: 'Noir' },
      swatches: {},
    });
  });
});
