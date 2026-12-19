import { describe, expect, it } from 'vitest';
import { stockFailure } from './errors';

const failure = (status: number) => Object.assign(new Error('x'), { status, code: 'X' });

describe('stockFailure', () => {
  it('sends a signed-out admin to the login page', () => {
    expect(stockFailure(failure(401))).toEqual({ kind: 'login' });
  });

  it('explains a negative stock and a vanished variant', () => {
    expect(stockFailure(failure(409))).toEqual({
      kind: 'form',
      message: 'Le stock ne peut pas devenir négatif.',
    });
    expect(stockFailure(failure(404))).toEqual({
      kind: 'form',
      message: 'Cette variante n’existe plus.',
    });
  });

  it('falls back to a generic message', () => {
    expect(stockFailure(new Error('boom'))).toEqual({
      kind: 'form',
      message: 'L’enregistrement a échoué. Réessayez dans un instant.',
    });
  });
});
