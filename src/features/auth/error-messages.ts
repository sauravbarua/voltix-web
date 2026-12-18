import { ApiError } from '@/lib/api/errors';
import type { FieldErrors, FieldName } from './validation';

const GENERIC = 'Une erreur est survenue. Réessayez dans un instant.';
export const THROTTLED = 'Trop de tentatives. Réessayez dans quelques minutes.';
export const RESEND_TOO_SOON =
  'Un code vient d’être envoyé. Patientez une minute avant d’en demander un nouveau.';

function isThrottled(error: ApiError): boolean {
  return error.status === 429 || error.code === 'TOO_MANY_REQUESTS';
}

export function genericMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'NETWORK_ERROR') return error.message;
    if (isThrottled(error)) return THROTTLED;
  }
  return GENERIC;
}

export function resendMessage(error: unknown): string {
  return error instanceof ApiError && isThrottled(error) ? RESEND_TOO_SOON : genericMessage(error);
}

export type LoginFailureKind = 'invalid' | 'unverified' | 'other';
export interface LoginFailure {
  kind: LoginFailureKind;
  message: string;
}

export function classifyLogin(error: unknown): LoginFailure {
  if (error instanceof ApiError) {
    if (error.code === 'EMAIL_NOT_VERIFIED') {
      return {
        kind: 'unverified',
        message:
          'Votre adresse e-mail n’est pas encore vérifiée. Saisissez le code reçu pour activer votre compte.',
      };
    }
    if (error.status === 401)
      return { kind: 'invalid', message: 'E-mail ou mot de passe incorrect.' };
  }
  return { kind: 'other', message: genericMessage(error) };
}

export type CodeFailure = 'invalid' | 'expired' | 'locked' | 'other';

export function classifyCode(error: unknown): CodeFailure {
  if (error instanceof ApiError) {
    if (error.code === 'OTP_INVALID') return 'invalid';
    if (error.code === 'OTP_EXPIRED') return 'expired';
    if (isThrottled(error)) return 'locked';
  }
  return 'other';
}

const FIELD_MESSAGES: Record<FieldName, string> = {
  firstName: 'Saisissez votre prénom.',
  lastName: 'Saisissez votre nom.',
  email: 'Saisissez une adresse e-mail valide.',
  password: 'Le mot de passe ne respecte pas toutes les règles.',
  acceptsTerms: 'Vous devez accepter les conditions pour continuer.',
};

function isFieldName(value: string): value is FieldName {
  return Object.hasOwn(FIELD_MESSAGES, value);
}

/** The fields named by a 400 VALIDATION_ERROR (details: [{ path, message }]), in French. */
export function fieldErrorsFromApi(error: unknown): FieldErrors {
  if (!(error instanceof ApiError) || !Array.isArray(error.details)) return {};
  const details: unknown[] = error.details;
  const result: FieldErrors = {};
  for (const item of details) {
    if (typeof item !== 'object' || item === null || !('path' in item)) continue;
    const { path } = item;
    if (typeof path === 'string' && isFieldName(path)) result[path] = FIELD_MESSAGES[path];
  }
  return result;
}
