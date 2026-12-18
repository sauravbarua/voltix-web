import type { RawSearchParams } from '@/features/catalog/listing-query';
import { validateEmail } from './validation';

export function firstParam(raw: RawSearchParams, key: string): string | undefined {
  const value = raw[key];
  return Array.isArray(value) ? value[0] : value;
}

/** The e-mail of a link such as /verification-email?email=..., only when it looks valid. */
export function emailParam(raw: RawSearchParams): string | undefined {
  const value = firstParam(raw, 'email')?.trim();
  return value && validateEmail(value) === null ? value : undefined;
}
