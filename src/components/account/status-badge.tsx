import { StatusPill } from '@/components/ui/status-pill';
import type { OrderStatus } from '@/features/orders/schemas';
import { STATUS_LABELS } from '@/features/orders/status';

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
  return <StatusPill label={STATUS_LABELS[status]} badge={tone.badge} dot={tone.dot} />;
}
