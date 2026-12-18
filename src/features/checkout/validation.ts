export const ADDRESS_FIELDS = [
  'firstName',
  'lastName',
  'label',
  'line1',
  'line2',
  'postalCode',
  'city',
  'phone',
] as const;

export type AddressField = (typeof ADDRESS_FIELDS)[number];
export type AddressErrors = Partial<Record<AddressField, string>>;

export interface AddressFormValues {
  firstName: string;
  lastName: string;
  label: string;
  line1: string;
  line2: string;
  postalCode: string;
  city: string;
  phone: string;
  isDefault: boolean;
}

export const emptyAddressForm: AddressFormValues = {
  firstName: '',
  lastName: '',
  label: '',
  line1: '',
  line2: '',
  postalCode: '',
  city: '',
  phone: '',
  isDefault: false,
};

export const ADDRESS_MESSAGES: Record<AddressField, string> = {
  firstName: 'Saisissez votre prénom.',
  lastName: 'Saisissez votre nom.',
  label: 'Ce libellé est invalide.',
  line1: 'Saisissez votre adresse.',
  line2: 'Ce complément d’adresse est invalide.',
  postalCode: 'Saisissez un code postal français valide (ex. 75011).',
  city: 'Saisissez votre ville.',
  phone: 'Saisissez un numéro de téléphone français valide (ex. 06 12 34 56 78).',
};

const MAX_LENGTH: Partial<Record<AddressField, number>> = {
  firstName: 100,
  lastName: 100,
  label: 50,
  line1: 100,
  line2: 100,
  city: 100,
};

// Metropolitan France only: the API rejects overseas codes.
const POSTAL_CODE = /^(?:0[1-9]|[1-8]\d|9[0-5])\d{3}$/;
const PHONE = /^(?:\+33|0033|0)[1-9]\d{8}$/;

export const compactPhone = (value: string): string => value.replace(/[\s.\-()]/g, '');

export function isAddressField(value: string): value is AddressField {
  return (ADDRESS_FIELDS as readonly string[]).includes(value);
}

export function validateAddress(values: AddressFormValues): AddressErrors {
  const errors: AddressErrors = {};
  for (const field of ['firstName', 'lastName', 'line1', 'city'] as const) {
    if (values[field].trim().length === 0) errors[field] = ADDRESS_MESSAGES[field];
  }
  for (const field of ADDRESS_FIELDS) {
    const max = MAX_LENGTH[field];
    if (max !== undefined && !errors[field] && values[field].trim().length > max) {
      errors[field] = `Ce champ est trop long (${max} caractères maximum).`;
    }
  }
  if (!POSTAL_CODE.test(values.postalCode.trim())) errors.postalCode = ADDRESS_MESSAGES.postalCode;
  if (!PHONE.test(compactPhone(values.phone))) errors.phone = ADDRESS_MESSAGES.phone;
  return errors;
}

export interface AddressBody {
  label?: string;
  firstName: string;
  lastName: string;
  line1: string;
  line2?: string;
  postalCode: string;
  city: string;
  country: 'FR';
  phone: string;
  isDefault: boolean;
}

export function toAddressBody(values: AddressFormValues): AddressBody {
  const label = values.label.trim();
  const line2 = values.line2.trim();
  return {
    ...(label ? { label } : {}),
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    line1: values.line1.trim(),
    ...(line2 ? { line2 } : {}),
    postalCode: values.postalCode.trim(),
    city: values.city.trim(),
    country: 'FR',
    phone: compactPhone(values.phone),
    isDefault: values.isDefault,
  };
}

export const isFrenchPhone = (value: string): boolean => PHONE.test(compactPhone(value));
