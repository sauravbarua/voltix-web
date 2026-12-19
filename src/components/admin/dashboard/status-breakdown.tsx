import {
  ORDER_STATUSES,
  type AdminStats,
  type OrderStatus,
} from '@/features/admin/dashboard/schemas';

const STATUS: Record<OrderStatus, { label: string; swatch: string }> = {
  PAID: { label: 'Payée', swatch: 'bg-ink' },
  SHIPPED: { label: 'Expédiée', swatch: 'bg-info-dot' },
  DELIVERED: { label: 'Livrée', swatch: 'bg-ok-dot' },
  PENDING_PAYMENT: { label: 'En attente', swatch: 'bg-warn-dot' },
  CANCELLED: { label: 'Annulée', swatch: 'bg-neutral-dot' },
  EXPIRED: { label: 'Expirée', swatch: 'bg-accent' },
};

/** The order of the design: from the healthiest to the lost orders. */
const ORDER: OrderStatus[] = [
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'PENDING_PAYMENT',
  'CANCELLED',
  'EXPIRED',
];

export function StatusBreakdown({ counts }: { counts: AdminStats['ordersByStatus'] }) {
  const total = ORDER_STATUSES.reduce((sum, status) => sum + counts[status], 0);
  return (
    <div className="p-5">
      <div
        className="flex h-4 overflow-hidden rounded-full bg-soft"
        role="img"
        aria-label="Répartition des commandes par statut"
      >
        {total > 0
          ? ORDER.filter((status) => counts[status] > 0).map((status) => (
              <span
                key={status}
                className={`${STATUS[status].swatch} border-r-2 border-white last:border-0`}
                style={{ width: `${(counts[status] / total) * 100}%` }}
              />
            ))
          : null}
      </div>
      <ul className="mt-4 flex flex-col gap-2 text-sm">
        {ORDER.map((status) => (
          <li key={status} className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className={`size-3 rounded-sm ${STATUS[status].swatch}`} aria-hidden="true" />
              {STATUS[status].label}
            </span>
            <strong>{counts[status]}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
