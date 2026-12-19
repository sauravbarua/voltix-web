import { StatusPill } from '@/components/ui/status-pill';
import { STATUS_LABEL, STATUS_TONE } from '@/features/admin/products/format';
import type { ProductStatus } from '@/features/admin/products/schemas';

export function StatusBadge({ status }: { status: ProductStatus }) {
  const tone = STATUS_TONE[status];
  return <StatusPill label={STATUS_LABEL[status]} badge={tone.badge} dot={tone.dot} />;
}
