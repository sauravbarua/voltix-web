import { z } from 'zod';

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_BYTES = 72;
export const MAX_NAME_LENGTH = 100;
export const OTP_LENGTH = 6;

export type FieldName = 'firstName' | 'lastName' | 'email' | 'password' | 'acceptsTerms';
export type FieldErrors = Partial<Record<FieldName, string>>;

const emailSchema = z.email().max(254);

export function validateEmail(value: string): string | null {
  const email = value.trim();
  if (email === '') return 'Saisissez votre adresse e-mail.';
  return emailSchema.safeParse(email).success ? null : 'Saisissez une adresse e-mail valide.';
}

export function validateName(value: string, label: 'prénom' | 'nom'): string | null {
  const name = value.trim();
  if (name === '') return `Saisissez votre ${label}.`;
  return name.length > MAX_NAME_LENGTH
    ? `Votre ${label} est trop long (${MAX_NAME_LENGTH} caractères maximum).`
    : null;
}

export function validateLoginPassword(value: string): string | null {
  return value === '' ? 'Saisissez votre mot de passe.' : null;
}

/** The API only requires 8 characters (and at most 72 bytes); the form shows the same rule. */
export function validateNewPassword(value: string): string | null {
  if (value === '') return 'Saisissez un mot de passe.';
  if (value.length < MIN_PASSWORD_LENGTH)
    return 'Le mot de passe ne respecte pas toutes les règles.';
  if (new TextEncoder().encode(value).length > MAX_PASSWORD_BYTES) {
    return 'Le mot de passe est trop long (72 octets maximum).';
  }
  return null;
}

export function validateConfirmation(password: string, confirmation: string): string | null {
  return password === confirmation ? null : 'Les mots de passe ne correspondent pas.';
}

/** Keeps the digits only, at most six. */
export function cleanOtp(value: string): string {
  return value.replace(/\D/g, '').slice(0, OTP_LENGTH);
}

export function validateOtp(code: string): string | null {
  return /^\d{6}$/.test(code) ? null : 'Saisissez les 6 chiffres du code.';
}

export interface PasswordRule {
  label: string;
  met: boolean;
}

export function passwordRules(password: string): PasswordRule[] {
  return [
    {
      label: `${MIN_PASSWORD_LENGTH} caractères minimum`,
      met: password.length >= MIN_PASSWORD_LENGTH,
    },
  ];
}

export interface SignUpValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export function validateSignUp(values: SignUpValues, acceptedTerms: boolean): FieldErrors {
  const found: FieldErrors = {};
  const firstName = validateName(values.firstName, 'prénom');
  if (firstName) found.firstName = firstName;
  const lastName = validateName(values.lastName, 'nom');
  if (lastName) found.lastName = lastName;
  const email = validateEmail(values.email);
  if (email) found.email = email;
  const password = validateNewPassword(values.password);
  if (password) found.password = password;
  if (!acceptedTerms) found.acceptsTerms = 'Vous devez accepter les conditions pour continuer.';
  return found;
}
