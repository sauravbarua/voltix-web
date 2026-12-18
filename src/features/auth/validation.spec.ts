import { describe, expect, it } from 'vitest';
import {
  cleanOtp,
  passwordRules,
  validateConfirmation,
  validateEmail,
  validateName,
  validateNewPassword,
  validateOtp,
  validateSignUp,
} from './validation';

describe('validation', () => {
  it('checks e-mail addresses', () => {
    expect(validateEmail('')).toBe('Saisissez votre adresse e-mail.');
    expect(validateEmail('pas-un-email')).toBe('Saisissez une adresse e-mail valide.');
    expect(validateEmail(' a@b.fr ')).toBeNull();
  });

  it('checks names', () => {
    expect(validateName('  ', 'prénom')).toBe('Saisissez votre prénom.');
    expect(validateName('x'.repeat(101), 'nom')).toContain('trop long');
    expect(validateName('Léa', 'prénom')).toBeNull();
  });

  it('checks new passwords by length and bytes', () => {
    expect(validateNewPassword('')).toBe('Saisissez un mot de passe.');
    expect(validateNewPassword('1234567')).toBe(
      'Le mot de passe ne respecte pas toutes les règles.',
    );
    expect(validateNewPassword('12345678')).toBeNull();
    expect(validateNewPassword('é'.repeat(37))).toContain('72 octets');
  });

  it('checks the confirmation', () => {
    expect(validateConfirmation('a', 'b')).toBe('Les mots de passe ne correspondent pas.');
    expect(validateConfirmation('a', 'a')).toBeNull();
  });

  it('cleans and checks the one-time code', () => {
    expect(cleanOtp('12 34-56789')).toBe('123456');
    expect(validateOtp('12345')).toBe('Saisissez les 6 chiffres du code.');
    expect(validateOtp('123456')).toBeNull();
  });

  it('lists the password rules', () => {
    expect(passwordRules('1234567')).toEqual([{ label: '8 caractères minimum', met: false }]);
    expect(passwordRules('12345678')[0]?.met).toBe(true);
  });

  it('collects every sign-up error at once', () => {
    const errors = validateSignUp(
      { firstName: '', lastName: '', email: 'x', password: '1' },
      false,
    );
    expect(Object.keys(errors).sort()).toEqual(
      ['acceptsTerms', 'email', 'firstName', 'lastName', 'password'].sort(),
    );
    const none = validateSignUp(
      { firstName: 'Léa', lastName: 'Martin', email: 'lea@example.fr', password: '12345678' },
      true,
    );
    expect(none).toEqual({});
  });
});
