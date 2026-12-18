import { STATUS_LABELS } from '@/features/orders/status';
import type { OrderStatus } from '@/features/orders/schemas';

const TONES: Record<OrderStatus, { badge: string; dot: string }> = {
  PENDING_PAYMENT: { badge: 'bg-warn-bg text-warn-ink', dot: 'bg-warn-dot' },
  PAID: { badge: 'bg-ok-bg text-ok-ink', dot: 'bg-ok-dot' },
  SHIPPED: { badge: 'bg-info-bg text-info-ink', dot: 'bg-info-dot' },
  DELIVERED: { badge: 'bg-ok-bg text-ok-ink', dot: 'bg-ok-dot' },
  CANCELLED: { badge: 'bg-soft text-neutral-ink', dot: 'bg-neutral-dot' },
  EXPIRED: { badge: 'bg-bad-bg text-bad-ink', dot: 'bg-bad-dot' },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const tone = TONES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold ${tone.badge}`}
    >
      <span className={`size-2 rounded-full ${tone.dot}`} aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
