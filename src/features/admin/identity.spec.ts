import { describe, expect, it } from 'vitest';

import { displayName, initials } from './identity';

describe('displayName', () => {
  it('joins the first and last name', () => {
    expect(displayName('Camille', 'Martin')).toBe('Camille Martin');
  });

  it('keeps whatever part exists and trims it', () => {
    expect(displayName(' Camille ', null)).toBe('Camille');
    expect(displayName(null, 'Martin')).toBe('Martin');
  });

  it('is empty without a name', () => {
    expect(displayName(null, undefined)).toBe('');
    expect(displayName('  ', '')).toBe('');
  });
});

describe('initials', () => {
  it('takes the first letter of each part, capitalised', () => {
    expect(initials('camille', 'martin')).toBe('CM');
    expect(initials('Camille', null)).toBe('C');
  });

  it('falls back to "A" without a name', () => {
    expect(initials(null, null)).toBe('A');
    expect(initials(' ', '')).toBe('A');
  });
});
