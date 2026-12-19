import { errorInfo } from '@/features/checkout/errors';

export type ReviewFailure = { kind: 'login' } | { kind: 'form'; message: string };

export function reviewFailure(error: unknown): ReviewFailure {
  const info = errorInfo(error);
  if (info?.status === 401) return { kind: 'login' };
  if (info?.status === 404) return { kind: 'form', message: 'Cet avis n’existe plus.' };
  return { kind: 'form', message: 'L’opération a échoué. Réessayez dans un instant.' };
}
