import { describe, expect, it } from 'vitest';
import { saveFailure, statusErrorMessage, variantFailure } from './errors';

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

describe('variantFailure', () => {
  const failing = (status: number, message: string): Error =>
    Object.assign(new Error(message), { status, code: 'ERR' });

  it('tells a duplicate from the rule about the last active variant', () => {
    expect(
      variantFailure(failing(409, 'A SKU or EAN with this value already exists')),
    ).toMatchObject({
      kind: 'form',
      message: expect.stringMatching(/SKU ou un EAN/),
    });
    expect(
      variantFailure(
        failing(409, 'The last active variant of an ACTIVE product cannot be deactivated'),
      ),
    ).toMatchObject({
      kind: 'form',
      message: expect.stringMatching(/au moins une variante active/),
    });
  });

  it('handles the other statuses', () => {
    expect(variantFailure(failing(401, 'x'))).toEqual({ kind: 'login' });
    expect(variantFailure(failing(404, 'x'))).toMatchObject({
      message: expect.stringMatching(/n’existe plus/),
    });
    expect(variantFailure(failing(400, 'x'))).toMatchObject({
      message: expect.stringMatching(/chaque axe/),
    });
    expect(variantFailure(new Error('down'))).toMatchObject({
      message: expect.stringMatching(/échoué/),
    });
  });
});
