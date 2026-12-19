import { describe, expect, it } from 'vitest';

import { toCreateBody, toUpdateBody, validateCategory, type CategoryValues } from './form';

const values = (patch: Partial<CategoryValues> = {}): CategoryValues => ({
  name: 'Casques gamer',
  description: '',
  isActive: true,
  parentId: '',
  ...patch,
});

describe('validateCategory', () => {
  it('asks for a name and a short description', () => {
    expect(validateCategory(values())).toEqual({});
    expect(validateCategory(values({ name: '  ' })).name).toBe('Le nom est obligatoire.');
    expect(validateCategory(values({ description: 'x'.repeat(2001) })).description).toBeTruthy();
  });
});

describe('request bodies', () => {
  it('creates with a name and, when chosen, a parent', () => {
    expect(toCreateBody(values({ name: ' Casques ' }))).toEqual({ name: 'Casques' });
    expect(toCreateBody(values({ parentId: 'audio' }))).toEqual({
      name: 'Casques gamer',
      parentId: 'audio',
    });
  });

  it('updates the name, the description and the active flag', () => {
    expect(toUpdateBody(values({ isActive: false }))).toEqual({
      name: 'Casques gamer',
      description: null,
      isActive: false,
    });
    expect(toUpdateBody(values({ description: ' Audio ' })).description).toBe('Audio');
  });
});
