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

/** What the variant dialog does after a failed save. */
export function variantFailure(error: unknown): SaveFailure {
  const status = errorInfo(error)?.status;
  if (status === 401) return { kind: 'login' };
  if (status === 404) return { kind: 'form', message: 'Cette variante n’existe plus.' };
  if (status === 409) {
    const text = error instanceof Error ? error.message : '';
    if (/last active variant/i.test(text)) {
      return {
        kind: 'form',
        message: 'Un produit actif doit garder au moins une variante active.',
      };
    }
    return { kind: 'form', message: 'Un SKU ou un EAN existe déjà avec cette valeur.' };
  }
  if (status === 400) {
    return {
      kind: 'form',
      message:
        'Le serveur refuse ces valeurs. Avec plusieurs variantes, chacune doit avoir une valeur pour chaque axe, et deux variantes ne peuvent pas avoir la même combinaison.',
    };
  }
  return { kind: 'form', message: 'L’enregistrement a échoué. Réessayez dans un instant.' };
}
