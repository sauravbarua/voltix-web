import type { Address } from '@/features/checkout/schemas';
import {
  compactPhone,
  isFrenchPhone,
  type AddressFormValues,
} from '@/features/checkout/validation';
import { formatPhone } from '@/features/orders/display';

/** The `path` of every API validation detail ({path, message}[]), as plain strings. */
export function detailPaths(details: unknown): string[] {
  if (!Array.isArray(details)) return [];
  const paths: string[] = [];
  for (const item of details as unknown[]) {
    if (typeof item !== 'object' || item === null) continue;
    const { path } = item as { path?: unknown };
    const first = Array.isArray(path) ? path[0] : path;
    if (typeof first === 'string') paths.push(first);
  }
  return paths;
}

// ---- Profile ----

export interface ProfileValues {
  firstName: string;
  lastName: string;
  phone: string;
}
export type ProfileField = keyof ProfileValues;
export type ProfileErrors = Partial<Record<ProfileField, string>>;

export const PROFILE_MESSAGES: Record<ProfileField, string> = {
  firstName: 'Saisissez votre prénom.',
  lastName: 'Saisissez votre nom.',
  phone: 'Saisissez un numéro de téléphone valide (30 caractères maximum).',
};

export function validateProfile(values: ProfileValues): ProfileErrors {
  const errors: ProfileErrors = {};
  if (values.firstName.trim() === '') errors.firstName = PROFILE_MESSAGES.firstName;
  if (values.lastName.trim() === '') errors.lastName = PROFILE_MESSAGES.lastName;
  const phone = values.phone.trim();
  if (phone !== '' && (phone.length > 30 || !isFrenchPhone(phone)))
    errors.phone = PROFILE_MESSAGES.phone;
  return errors;
}

/** An empty phone removes the number (the API takes null for that). */
export function toProfilePatch(values: ProfileValues): {
  firstName: string;
  lastName: string;
  phone: string | null;
} {
  const phone = values.phone.trim();
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    phone: phone === '' ? null : compactPhone(phone),
  };
}

export const profileValuesFrom = (user: {
  firstName: string;
  lastName: string;
  phone: string | null;
}): ProfileValues => ({
  firstName: user.firstName,
  lastName: user.lastName,
  phone: user.phone ? formatPhone(user.phone) : '',
});

// ---- Addresses (edit) ----

export interface AddressPatch {
  label: string;
  firstName: string;
  lastName: string;
  line1: string;
  line2: string;
  postalCode: string;
  city: string;
  phone: string;
  isDefault?: true;
}

export const addressFormFrom = (address: Address): AddressFormValues => ({
  firstName: address.firstName,
  lastName: address.lastName,
  label: address.label ?? '',
  line1: address.line1,
  line2: address.line2 ?? '',
  postalCode: address.postalCode,
  city: address.city,
  phone: formatPhone(address.phone),
  isDefault: address.isDefault,
});

/** Empty label and line 2 are sent as '' (the API stores that as none). The default can only be switched on. */
export function toAddressPatch(
  values: AddressFormValues,
  current: { isDefault: boolean },
): AddressPatch {
  return {
    label: values.label.trim(),
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    line1: values.line1.trim(),
    line2: values.line2.trim(),
    postalCode: values.postalCode.trim(),
    city: values.city.trim(),
    phone: compactPhone(values.phone),
    ...(values.isDefault && !current.isDefault ? { isDefault: true as const } : {}),
  };
}

// ---- Reviews ----

export interface ReviewValues {
  rating: number;
  title: string;
  body: string;
}
export type ReviewField = keyof ReviewValues;
export type ReviewErrors = Partial<Record<ReviewField, string>>;

export function validateReview(values: ReviewValues): ReviewErrors {
  const errors: ReviewErrors = {};
  if (!Number.isInteger(values.rating) || values.rating < 1 || values.rating > 5) {
    errors.rating = 'Choisissez une note de 1 à 5.';
  }
  const title = values.title.trim();
  if (title === '') errors.title = 'Le titre est obligatoire.';
  else if (title.length > 100) errors.title = 'Le titre est trop long (100 caractères maximum).';
  const body = values.body.trim();
  if (body === '') errors.body = 'Votre avis est obligatoire.';
  else if (body.length > 2000) errors.body = 'Votre avis est trop long (2 000 caractères maximum).';
  return errors;
}
