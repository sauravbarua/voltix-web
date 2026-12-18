const TIME_ZONE = 'Europe/Paris';

const dayFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TIME_ZONE,
});
const shortDayFormat = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: TIME_ZONE,
});
const timeFormat = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

/** "17 décembre 2026" */
export const formatDay = (iso: string): string => dayFormat.format(new Date(iso));

/** "09:44" */
export const formatTime = (iso: string): string => timeFormat.format(new Date(iso));

/** "12 déc. 2026, 09:14" */
export const formatDateTime = (iso: string): string => {
  const date = new Date(iso);
  return `${shortDayFormat.format(date)}, ${timeFormat.format(date)}`;
};

/** "+33612345678" becomes "06 12 34 56 78"; anything else is shown as it is. */
export function formatPhone(phone: string): string {
  const national = /^\+33(\d{9})$/.exec(phone)?.[1];
  if (!national) return phone;
  return `0${national}`.replace(/(\d{2})(?=\d)/g, '$1 ');
}
