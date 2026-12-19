import { errorInfo } from '@/features/checkout/errors';

export function statusErrorMessage(error: unknown): string {
  const status = errorInfo(error)?.status;
  if (status === 409) return 'Un produit actif a besoin d’au moins une variante active.';
  if (status === 404) return 'Ce produit n’existe plus.';
  return 'Le statut n’a pas pu être modifié. Réessayez.';
}

export type SaveFailure = { kind: 'login' } | { kind: 'form'; message: string };

/** What the form does after a failed save. */
export function saveFailure(error: unknown): SaveFailure {
  const status = errorInfo(error)?.status;
  if (status === 401) return { kind: 'login' };
  if (status === 404) return { kind: 'form', message: 'Ce produit n’existe plus.' };
  if (status === 409) {
    return { kind: 'form', message: 'Un produit, un SKU ou un EAN existe déjà avec cette valeur.' };
  }
  if (status === 400) {
    return {
      kind: 'form',
      message: 'Le serveur refuse certaines valeurs. Vérifiez les champs puis réessayez.',
    };
  }
  return { kind: 'form', message: 'L’enregistrement a échoué. Réessayez dans un instant.' };
}
