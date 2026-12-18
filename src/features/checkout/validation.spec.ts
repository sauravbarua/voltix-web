import { describe, expect, it } from 'vitest';

import {
  emptyAddressForm,
  toAddressBody,
  validateAddress,
  type AddressFormValues,
} from './validation';

const valid: AddressFormValues = {
  ...emptyAddressForm,
  firstName: 'Camille',
  lastName: 'Martin',
  line1: '12 rue de la Paix',
  postalCode: '75002',
  city: 'Paris',
  phone: '06 12 34 56 78',
};

describe('validateAddress', () => {
  it('accepts a complete address', () => {
    expect(validateAddress(valid)).toEqual({});
  });

  it('flags every empty required field', () => {
    expect(Object.keys(validateAddress(emptyAddressForm)).sort()).toEqual(
      ['city', 'firstName', 'lastName', 'line1', 'phone', 'postalCode'].sort(),
    );
  });

  it('accepts metropolitan postal codes only', () => {
    for (const postalCode of ['01000', '75011', '95880']) {
      expect(validateAddress({ ...valid, postalCode }).postalCode).toBeUndefined();
    }
    for (const postalCode of ['97400', '00100', '7501', '75O11', '96000']) {
      expect(validateAddress({ ...valid, postalCode }).postalCode).toBeDefined();
    }
  });

  it('accepts French phone numbers in common formats', () => {
    for (const phone of ['06 12 34 56 78', '+33 6 12 34 56 78', '06.12.34.56.78']) {
      expect(validateAddress({ ...valid, phone }).phone).toBeUndefined();
    }
    for (const phone of ['0612345', '00 12 34 56 78', '+44 7700 900123']) {
      expect(validateAddress({ ...valid, phone }).phone).toBeDefined();
    }
  });

  it('rejects a label longer than 50 characters', () => {
    expect(validateAddress({ ...valid, label: 'a'.repeat(51) }).label).toBeDefined();
    expect(validateAddress({ ...valid, label: 'a'.repeat(50) }).label).toBeUndefined();
  });

  it('builds a trimmed body without empty optional fields', () => {
    expect(
      toAddressBody({
        ...valid,
        firstName: '  Camille ',
        phone: '06 12 34 56 78',
        isDefault: true,
      }),
    ).toEqual({
      firstName: 'Camille',
      lastName: 'Martin',
      line1: '12 rue de la Paix',
      postalCode: '75002',
      city: 'Paris',
      country: 'FR',
      phone: '0612345678',
      isDefault: true,
    });
  });
});
