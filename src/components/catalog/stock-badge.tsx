import { stockView } from '@/features/catalog/stock';
import type { Availability } from '@/features/catalog/schemas';
import { cn } from '@/lib/utils';

interface StockBadgeProps {
  availability: Availability;
  lowStockQuantity: number | null;
}

export function StockBadge({ availability, lowStockQuantity }: StockBadgeProps) {
  const view = stockView(availability, lowStockQuantity);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold',
        view.pill,
      )}
    >
      <span className={cn('size-2 rounded-full', view.dot)} aria-hidden="true" />
      {view.label}
    </span>
  );
}
