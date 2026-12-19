import { describe, expect, it } from 'vitest';
import {
  defLabel,
  formatInput,
  parseDecimal,
  readSpecs,
  readValue,
  specInputsOf,
  type ValueDef,
} from './spec-form';

const def = (patch: Partial<ValueDef> & Pick<ValueDef, 'key' | 'type'>): ValueDef => ({
  label: patch.key,
  unit: null,
  enumValues: null,
  ...patch,
});

describe('parseDecimal', () => {
  it('accepts a comma or a dot, and refuses text', () => {
    expect(parseDecimal('6,1')).toBe(6.1);
    expect(parseDecimal(' 6.1 ')).toBe(6.1);
    expect(parseDecimal('1 024')).toBe(1024);
    expect(parseDecimal('-3')).toBe(-3);
    expect(parseDecimal('6,1,2')).toBeNull();
    expect(parseDecimal('abc')).toBeNull();
    expect(parseDecimal('')).toBeNull();
  });
});

describe('formatInput', () => {
  it('shows numbers with a comma', () => {
    expect(formatInput(6.1)).toBe('6,1');
    expect(formatInput(true)).toBe('true');
    expect(formatInput('OLED')).toBe('OLED');
  });
});

describe('readValue', () => {
  it('returns null for an empty field', () => {
    expect(readValue(def({ key: 'a', type: 'TEXT' }), '   ')).toBeNull();
  });

  it('reads each type', () => {
    expect(readValue(def({ key: 'a', type: 'NUMBER' }), '6,1')).toEqual({ value: 6.1 });
    expect(readValue(def({ key: 'a', type: 'NUMBER' }), 'six')).toEqual({
      error: 'Saisissez un nombre.',
    });
    expect(readValue(def({ key: 'a', type: 'BOOLEAN' }), 'false')).toEqual({ value: false });
    expect(readValue(def({ key: 'a', type: 'BOOLEAN' }), 'maybe')).toEqual({
      error: 'Choisissez Oui ou Non.',
    });
    expect(readValue(def({ key: 'a', type: 'TEXT' }), ' Apple A16 ')).toEqual({
      value: 'Apple A16',
    });
    expect(readValue(def({ key: 'a', type: 'TEXT' }), 'x'.repeat(201))).toHaveProperty('error');
  });

  it('only accepts a listed value for an ENUM', () => {
    const tech = def({ key: 'tech', type: 'ENUM', enumValues: ['OLED', 'LCD'] });
    expect(readValue(tech, 'OLED')).toEqual({ value: 'OLED' });
    expect(readValue(tech, 'CRT')).toEqual({ error: 'Choisissez une valeur de la liste.' });
  });
});

describe('readSpecs', () => {
  const defs = [
    def({ key: 'screen', type: 'NUMBER' }),
    def({ key: 'cpu', type: 'TEXT' }),
    def({ key: 'five_g', type: 'BOOLEAN' }),
  ];

  it('leaves empty fields out and collects the errors', () => {
    expect(readSpecs(defs, { screen: '6,1', cpu: '', five_g: 'true' })).toEqual({
      specs: { screen: 6.1, five_g: true },
      errors: {},
    });
    expect(readSpecs(defs, { screen: 'big' }).errors).toEqual({ screen: 'Saisissez un nombre.' });
  });
});

describe('specInputsOf and defLabel', () => {
  it('turns stored specs into field values', () => {
    expect(specInputsOf({ screen: 6.1, five_g: false, cpu: 'A16' })).toEqual({
      screen: '6,1',
      five_g: 'false',
      cpu: 'A16',
    });
    expect(defLabel({ label: 'Diagonale', unit: 'pouces' })).toBe('Diagonale (pouces)');
    expect(defLabel({ label: 'Processeur', unit: null })).toBe('Processeur');
  });
});
