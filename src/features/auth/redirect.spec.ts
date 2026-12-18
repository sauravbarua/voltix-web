import { describe, expect, it } from 'vitest';
import { safeNextPath } from './redirect';

describe('safeNextPath', () => {
  it('keeps paths of this site', () => {
    expect(safeNextPath('/produits/x?a=1')).toBe('/produits/x?a=1');
  });

  it('refuses other sites, odd paths and auth pages', () => {
    expect(safeNextPath(undefined)).toBe('/');
    expect(safeNextPath('https://evil.example')).toBe('/');
    expect(safeNextPath('//evil.example')).toBe('/');
    expect(safeNextPath('/\\evil')).toBe('/');
    expect(safeNextPath('/connexion?next=/')).toBe('/');
  });
});
