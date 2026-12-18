import { genericMessage } from '@/features/auth/error-messages';
import { ApiError } from '@/lib/api/errors';

function availableFrom(details: unknown): number | null {
  if (typeof details === 'object' && details !== null && 'available' in details) {
    const { available } = details;
    if (typeof available === 'number') return available;
  }
  return null;
}

/** A French message for a failed cart call. */
export function cartErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'INSUFFICIENT_STOCK') {
      const available = availableFrom(error.details);
      if (available === null) return 'Stock insuffisant pour cette quantité.';
      if (available <= 0) return 'Ce produit n’est plus en stock.';
      return `Stock insuffisant : ${available} disponible${available > 1 ? 's' : ''}.`;
    }
    if (error.code === 'VARIANT_UNAVAILABLE') return 'Ce produit n’est plus disponible.';
    if (error.status === 404) return 'Cet article n’est plus dans votre panier.';
  }
  return genericMessage(error);
}
