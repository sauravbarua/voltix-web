import { isAddressField, type AddressField } from './validation';

export interface ErrorInfo {
  status: number;
  code: string;
  details: unknown;
}

/** Reads the shape of an ApiError without depending on its class. */
export function errorInfo(error: unknown): ErrorInfo | null {
  if (typeof error !== 'object' || error === null) return null;
  const { status, code, details } = error as {
    status?: unknown;
    code?: unknown;
    details?: unknown;
  };
  if (typeof status !== 'number' || typeof code !== 'string') return null;
  return { status, code, details };
}

export type CheckoutBannerKind =
  'unverified' | 'stock' | 'empty' | 'payment' | 'pending' | 'generic' | 'auth';

export interface CheckoutBanner {
  kind: CheckoutBannerKind;
  message: string;
}

export function checkoutBanner(error: unknown): CheckoutBanner {
  const info = errorInfo(error);
  if (!info)
    return {
      kind: 'generic',
      message: 'Le paiement n’a pas pu être lancé. Réessayez dans un instant.',
    };
  if (info.status === 401) return { kind: 'auth', message: 'Votre session a expiré.' };
  switch (info.code) {
    case 'EMAIL_NOT_VERIFIED':
      return {
        kind: 'unverified',
        message: 'Votre adresse e-mail n’est pas vérifiée. Vérifiez-la pour pouvoir payer.',
      };
    case 'CART_EMPTY':
      return { kind: 'empty', message: 'Votre panier est vide.' };
    case 'VARIANT_UNAVAILABLE':
      return {
        kind: 'stock',
        message: 'Un article n’est plus disponible. Retournez au panier pour le retirer.',
      };
    case 'CHECKOUT_IN_PROGRESS':
      return {
        kind: 'pending',
        message: 'Un paiement est déjà en cours pour cette commande. Réessayez dans un instant.',
      };
    case 'PAYMENT_PROVIDER_ERROR':
      return {
        kind: 'payment',
        message:
          'Le service de paiement est momentanément indisponible. Réessayez dans quelques minutes.',
      };
    case 'NETWORK_ERROR':
      return {
        kind: 'generic',
        message: 'Connexion impossible. Vérifiez votre réseau et réessayez.',
      };
    case 'TOO_MANY_REQUESTS':
      return {
        kind: 'generic',
        message: 'Trop de tentatives. Patientez une minute avant de réessayer.',
      };
    default:
      return {
        kind: 'generic',
        message: 'Le paiement n’a pas pu être lancé. Réessayez dans un instant.',
      };
  }
}

export interface AddressSaveFailure {
  message: string;
  fields: AddressField[];
}

function detailFields(details: unknown): AddressField[] {
  if (!Array.isArray(details)) return [];
  const fields: AddressField[] = [];
  for (const item of details as unknown[]) {
    if (typeof item !== 'object' || item === null) continue;
    const { path } = item as { path?: unknown };
    const first = Array.isArray(path) ? path[0] : path;
    if (typeof first === 'string' && isAddressField(first) && !fields.includes(first))
      fields.push(first);
  }
  return fields;
}

export function addressSaveError(error: unknown): AddressSaveFailure {
  const info = errorInfo(error);
  if (info?.code === 'VALIDATION_ERROR') {
    return {
      message: 'Certaines informations sont invalides. Corrigez les champs signalés.',
      fields: detailFields(info.details),
    };
  }
  if (info?.status === 401) {
    return { message: 'Votre session a expiré. Reconnectez-vous pour continuer.', fields: [] };
  }
  if (info?.code === 'NETWORK_ERROR') {
    return { message: 'Connexion impossible. Vérifiez votre réseau et réessayez.', fields: [] };
  }
  return {
    message: 'L’adresse n’a pas pu être enregistrée. Réessayez dans un instant.',
    fields: [],
  };
}
