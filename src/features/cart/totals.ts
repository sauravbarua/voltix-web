import type { CartLine, CartTotals } from './schemas';

/** The most units of one variant in a cart (the API says the same). */
export const MAX_LINE_QUANTITY = 10;

export function itemsLabel(count: number): string {
  return count === 1 ? '1 article' : `${count} articles`;
}

export function productHref(slug: string): string {
  return `/produits/${slug}`;
}

export interface ShippingProgress {
  free: boolean;
  percent: number;
  remainingCents: number;
}

export function shippingProgress(totals: CartTotals): ShippingProgress {
  const remaining = totals.freeShippingRemainingCents;
  if (remaining <= 0) return { free: true, percent: 100, remainingCents: 0 };
  const threshold = totals.subtotalCents + remaining;
  const percent = Math.min(99, Math.max(0, Math.round((totals.subtotalCents / threshold) * 100)));
  return { free: false, percent, remainingCents: remaining };
}

/** A quantity above the stock must be fixed before ordering. An unavailable line is just left out. */
export function blocksCheckout(lines: readonly CartLine[]): boolean {
  return lines.some((line) => line.issue === 'QUANTITY_EXCEEDS_STOCK');
}

export function lineMaxQuantity(line: CartLine): number {
  return Math.max(1, Math.min(MAX_LINE_QUANTITY, line.availableQuantity ?? MAX_LINE_QUANTITY));
}
