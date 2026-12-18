import type { Availability } from '@/features/catalog/schemas';

export interface StockView {
  label: string;
  /** Tailwind classes for the pill and for its dot. */
  pill: string;
  dot: string;
}

export function stockView(availability: Availability, lowStockQuantity: number | null): StockView {
  switch (availability) {
    case 'IN_STOCK':
      return { label: 'En stock', pill: 'bg-ok-bg text-ok-ink', dot: 'bg-ok-dot' };
    case 'LOW_STOCK':
      return {
        label:
          lowStockQuantity === null
            ? 'Stock faible'
            : `Stock faible : plus que ${lowStockQuantity}`,
        pill: 'bg-warn-bg text-warn-ink',
        dot: 'bg-warn-dot',
      };
    case 'OUT_OF_STOCK':
      return { label: 'Rupture de stock', pill: 'bg-soft text-neutral-ink', dot: 'bg-neutral-dot' };
  }
}
