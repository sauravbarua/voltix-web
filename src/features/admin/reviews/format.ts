import type { Visibility } from './query';

export const VISIBILITY_LABEL: Record<Visibility, string> = {
  ALL: 'Toutes',
  PUBLISHED: 'Visibles',
  HIDDEN: 'Masqués',
};

const DATE = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/Paris',
});

/** `8 déc. 2026` */
export function formatDate(iso: string): string {
  return DATE.format(new Date(iso));
}
