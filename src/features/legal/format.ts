const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
] as const;

/** "2026-12-01" becomes "1er décembre 2026". Anything else is returned as it is. */
export function formatLegalDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const year = match?.[1];
  const month = MONTHS[Number(match?.[2]) - 1];
  const day = Number(match?.[3]);
  if (year === undefined || month === undefined || !Number.isInteger(day) || day < 1) return iso;
  return `${day === 1 ? '1er' : String(day)} ${month} ${year}`;
}
