import { describe, expect, it } from 'vitest';

import type { Address } from '@/features/checkout/schemas';

import {
  addressFormFrom,
  detailPaths,
  toAddressPatch,
  toProfilePatch,
  validateProfile,
  validateReview,
} from './validation';

const address: Address = {
  id: 'a1',
  label: null,
  firstName: 'Camille',
  lastName: 'Martin',
  line1: '14 rue des Lilas',
  line2: null,
  postalCode: '75011',
  city: 'Paris',
  country: 'FR',
  phone: '+33612345678',
  isDefault: false,
};

describe('profile validation', () => {
  it('flags empty names and an invalid phone, and accepts a blank phone', () => {
    expect(
      Object.keys(validateProfile({ firstName: ' ', lastName: '', phone: '06 12 34' })).sort(),
    ).toEqual(['firstName', 'lastName', 'phone']);
    expect(validateProfile({ firstName: 'Camille', lastName: 'Martin', phone: '' })).toEqual({});
  });

  it('builds a patch that trims and removes an empty phone', () => {
    expect(
      toProfilePatch({ firstName: ' Camille ', lastName: 'Martin', phone: '06 12 34 56 78' }),
    ).toEqual({
      firstName: 'Camille',
      lastName: 'Martin',
      phone: '0612345678',
    });
    expect(
      toProfilePatch({ firstName: 'Camille', lastName: 'Martin', phone: '  ' }).phone,
    ).toBeNull();
  });
});

describe('review validation', () => {
  it('requires a rating, a title and a text within the limits', () => {
    expect(validateReview({ rating: 5, title: 'Top', body: 'Très bien' })).toEqual({});
    expect(Object.keys(validateReview({ rating: 0, title: ' ', body: '' })).sort()).toEqual([
      'body',
      'rating',
      'title',
    ]);
    expect(validateReview({ rating: 4, title: 'a'.repeat(101), body: 'ok' }).title).toBeDefined();
    expect(validateReview({ rating: 4, title: 'ok', body: 'a'.repeat(2001) }).body).toBeDefined();
  });
});

describe('address editing helpers', () => {
  it('prefills the form from an address', () => {
    expect(addressFormFrom(address)).toMatchObject({
      label: '',
      line2: '',
      phone: '06 12 34 56 78',
    });
  });

  it('clears empty optional fields and only switches the default on', () => {
    const values = { ...addressFormFrom(address), isDefault: true };
    expect(toAddressPatch(values, { isDefault: false })).toMatchObject({
      label: '',
      line2: '',
      isDefault: true,
    });
    expect('isDefault' in toAddressPatch(values, { isDefault: true })).toBe(false);
    expect(
      'isDefault' in toAddressPatch({ ...values, isDefault: false }, { isDefault: false }),
    ).toBe(false);
  });
});

describe('detailPaths', () => {
  it('reads string and array paths and ignores anything else', () => {
    expect(
      detailPaths([{ path: 'phone' }, { path: ['firstName', 'x'] }, 'bad', { path: 3 }]),
    ).toEqual(['phone', 'firstName']);
    expect(detailPaths(undefined)).toEqual([]);
  });
});
