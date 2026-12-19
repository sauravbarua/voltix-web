import { errorInfo } from '@/features/checkout/errors';

export type StockFailure = { kind: 'login' } | { kind: 'form'; message: string };

export function stockFailure(error: unknown): StockFailure {
  const info = errorInfo(error);
  if (info?.status === 401) return { kind: 'login' };
  if (info?.status === 404) return { kind: 'form', message: 'Cette variante n’existe plus.' };
  if (info?.status === 409)
    return { kind: 'form', message: 'Le stock ne peut pas devenir négatif.' };
  if (info?.status === 400) return { kind: 'form', message: 'Vérifiez la quantité et le motif.' };
  return { kind: 'form', message: 'L’enregistrement a échoué. Réessayez dans un instant.' };
}
