import { describe, expect, it } from 'vitest';

import { addressSaveError, checkoutBanner } from './errors';

const failure = (status: number, code: string, details?: unknown) =>
  Object.assign(new Error(code), { status, code, details });

describe('checkoutBanner', () => {
  it('asks to verify the e-mail address', () => {
    expect(checkoutBanner(failure(403, 'EMAIL_NOT_VERIFIED')).kind).toBe('unverified');
    expect(checkoutBanner(failure(409, 'CART_EMPTY')).kind).toBe('empty');
  });

  it('reports unavailable items and a payment already in progress', () => {
    expect(checkoutBanner(failure(409, 'VARIANT_UNAVAILABLE')).kind).toBe('stock');
    expect(checkoutBanner(failure(409, 'CHECKOUT_IN_PROGRESS')).kind).toBe('pending');
  });

  it('reports a payment provider outage and a lost connection', () => {
    expect(checkoutBanner(failure(502, 'PAYMENT_PROVIDER_ERROR')).kind).toBe('payment');
    expect(checkoutBanner(failure(0, 'NETWORK_ERROR')).message).toContain('Connexion impossible');
  });

  it('sends an expired session to sign-in and falls back to a generic message', () => {
    expect(checkoutBanner(failure(401, 'UNAUTHORIZED')).kind).toBe('auth');
    expect(checkoutBanner('boom').kind).toBe('generic');
  });
});

describe('addressSaveError', () => {
  it('maps API validation details to form fields', () => {
    const result = addressSaveError(
      failure(400, 'VALIDATION_ERROR', [
        { path: 'postalCode', message: 'invalid' },
        { path: ['phone'], message: 'invalid' },
        { path: 'unknown', message: 'invalid' },
      ]),
    );
    expect(result.fields).toEqual(['postalCode', 'phone']);
  });
});
