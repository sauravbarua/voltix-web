import { describe, expect, it } from 'vitest';
import { reviewFailure } from './errors';

const failure = (status: number) => Object.assign(new Error('x'), { status, code: 'X' });

describe('reviewFailure', () => {
  it('sends a signed-out admin to the login page', () => {
    expect(reviewFailure(failure(401))).toEqual({ kind: 'login' });
  });

  it('explains a vanished review and falls back to a generic message', () => {
    expect(reviewFailure(failure(404))).toEqual({
      kind: 'form',
      message: 'Cet avis n’existe plus.',
    });
    expect(reviewFailure(new Error('boom'))).toEqual({
      kind: 'form',
      message: 'L’opération a échoué. Réessayez dans un instant.',
    });
  });
});
