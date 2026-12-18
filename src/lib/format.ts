const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const oneDecimal = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** 81900 -> "819,00 €" (French separators; the spaces are non-breaking). */
export function formatEuros(cents: number): string {
  return euros.format(cents / 100);
}

/** 4 -> "4,0" */
export function formatRating(average: number): string {
  return oneDecimal.format(average);
}

/** Whole-percent reduction, or null when there is no real reduction to show. */
export function discountPercent(priceCents: number, compareAtCents: number | null): number | null {
  if (compareAtCents === null || compareAtCents <= priceCents) return null;
  const percent = Math.round((1 - priceCents / compareAtCents) * 100);
  return percent > 0 ? percent : null;
}
