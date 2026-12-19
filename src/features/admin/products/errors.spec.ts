import { describe, expect, it } from 'vitest';
import { saveFailure, statusErrorMessage } from './errors';

const failure = (status: number): Error => Object.assign(new Error('x'), { status, code: 'ERR' });

describe('statusErrorMessage', () => {
  it('explains a missing active variant and a vanished product', () => {
    expect(statusErrorMessage(failure(409))).toMatch(/variante active/);
    expect(statusErrorMessage(failure(404))).toMatch(/n’existe plus/);
    expect(statusErrorMessage(new Error('down'))).toMatch(/n’a pas pu être modifié/);
  });
});

describe('saveFailure', () => {
  it('sends the user to the login page on a 401', () => {
    expect(saveFailure(failure(401))).toEqual({ kind: 'login' });
  });

  it('gives a message for the other cases', () => {
    expect(saveFailure(failure(409))).toMatchObject({
      kind: 'form',
      message: expect.stringMatching(/existe déjà/),
    });
    expect(saveFailure(failure(404))).toMatchObject({
      kind: 'form',
      message: expect.stringMatching(/n’existe plus/),
    });
    expect(saveFailure(failure(400))).toMatchObject({ kind: 'form' });
    expect(saveFailure(new Error('down'))).toMatchObject({
      kind: 'form',
      message: expect.stringMatching(/échoué/),
    });
  });
});
