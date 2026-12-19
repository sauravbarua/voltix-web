const shortDay = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/Paris',
});

/** "17 déc. 2026" */
export const formatShortDay = (iso: string): string => shortDay.format(new Date(iso));
