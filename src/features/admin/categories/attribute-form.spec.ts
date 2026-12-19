import { describe, expect, it } from 'vitest';

import {
  EMPTY_ATTRIBUTE,
  parseChoices,
  sortAttributes,
  toCreateAttributeBody,
  toUpdateAttributeBody,
  validateAttribute,
  type AttributeValues,
} from './attribute-form';
import type { AdminAttribute } from './schemas';

const values = (patch: Partial<AttributeValues> = {}): AttributeValues => ({
  ...EMPTY_ATTRIBUTE,
  key: 'poids',
  label: 'Poids',
  groupLabel: 'Dimensions',
  ...patch,
});

describe('validateAttribute', () => {
  it('accepts a complete definition', () => {
    expect(validateAttribute(values(), false)).toEqual({});
  });

  it('checks the key only when creating', () => {
    expect(validateAttribute(values({ key: 'Poids total' }), false).key).toBeTruthy();
    expect(validateAttribute(values({ key: '1poids' }), false).key).toBeTruthy();
    expect(validateAttribute(values({ key: 'Poids total' }), true).key).toBeUndefined();
  });

  it('asks for a label, a group and a whole position', () => {
    const errors = validateAttribute(
      values({ label: '', groupLabel: ' ', position: '1.5' }),
      false,
    );
    expect(errors.label).toBe('Saisissez un libellé.');
    expect(errors.groupLabel).toBe('Saisissez un groupe.');
    expect(errors.position).toBeTruthy();
    expect(validateAttribute(values({ position: '10001' }), false).position).toBeTruthy();
  });

  it('needs different choices for a Choix type, and ignores them for another type', () => {
    expect(validateAttribute(values({ type: 'ENUM', choices: '' }), false).choices).toBe(
      'Saisissez au moins un choix.',
    );
    expect(
      validateAttribute(values({ type: 'ENUM', choices: 'A\nA' }), false).choices,
    ).toBeTruthy();
    expect(
      validateAttribute(values({ type: 'ENUM', choices: 'A\nB' }), false).choices,
    ).toBeUndefined();
    expect(validateAttribute(values({ type: 'TEXT', choices: '' }), false).choices).toBeUndefined();
  });
});

describe('parseChoices', () => {
  it('keeps one trimmed choice per non-empty line', () => {
    expect(parseChoices(' OLED \n\n AMOLED\r\n')).toEqual(['OLED', 'AMOLED']);
  });
});

describe('request bodies', () => {
  it('creates with a number position and the choices of a Choix type only', () => {
    expect(toCreateAttributeBody(values({ unit: ' g ', position: '3' }))).toEqual({
      key: 'poids',
      label: 'Poids',
      type: 'TEXT',
      scope: 'PRODUCT',
      groupLabel: 'Dimensions',
      unit: 'g',
      isFilterable: false,
      isComparable: false,
      isHighlight: false,
      position: 3,
    });
    expect(toCreateAttributeBody(values({ type: 'ENUM', choices: 'A\nB' })).enumValues).toEqual([
      'A',
      'B',
    ]);
  });

  it('never sends the key, the type or the scope when updating', () => {
    const body = toUpdateAttributeBody(values({ type: 'ENUM', choices: 'A', unit: '' }));
    expect(body).toEqual({
      label: 'Poids',
      groupLabel: 'Dimensions',
      unit: null,
      isFilterable: false,
      isComparable: false,
      isHighlight: false,
      position: 0,
      enumValues: ['A'],
    });
  });
});

describe('sortAttributes', () => {
  it('sorts by scope, position and key', () => {
    const attribute = (
      key: string,
      scope: 'PRODUCT' | 'VARIANT',
      position: number,
    ): AdminAttribute => ({
      id: key,
      categoryId: 'c',
      key,
      label: key,
      type: 'TEXT',
      scope,
      groupLabel: 'G',
      unit: null,
      isFilterable: false,
      isComparable: false,
      isHighlight: false,
      position,
      enumValues: null,
    });
    const sorted = sortAttributes([
      attribute('b', 'VARIANT', 0),
      attribute('z', 'PRODUCT', 1),
      attribute('a', 'PRODUCT', 1),
      attribute('c', 'PRODUCT', 0),
    ]);
    expect(sorted.map((item) => item.key)).toEqual(['c', 'a', 'z', 'b']);
  });
});
