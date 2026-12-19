import { STATUS_LABEL, STATUS_TONE } from '@/features/admin/products/format';
import type { ProductStatus } from '@/features/admin/products/schemas';
import { cn } from '@/lib/utils';

export function StatusBadge({ status }: { status: ProductStatus }) {
  const tone = STATUS_TONE[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        tone.badge,
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', tone.dot)} />
      {STATUS_LABEL[status]}
    </span>
  );
}
