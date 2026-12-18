import { formatDateTime, formatTime } from './display';
import type { Order } from './schemas';

export type StepState = 'done' | 'current' | 'future' | 'cancelled' | 'expired';

export interface Step {
  key: string;
  label: string;
  detail: string;
  state: StepState;
}

/**
 * The four-step tracking shown on the order page. The API timeline only lists what has
 * happened; the steps still to come are added here. `verifying` is true while the customer
 * has just come back from Stripe and the payment is not confirmed yet.
 */
export function buildSteps(order: Order, verifying = false): Step[] {
  const at = (status: string): string | null =>
    order.timeline.find((entry) => entry.status === status)?.at ?? null;
  const when = (iso: string | null): string => (iso ? formatDateTime(iso) : '—');
  const future = (key: string, label: string): Step => ({
    key,
    label,
    detail: '—',
    state: 'future',
  });

  const created: Step = {
    key: 'created',
    label: 'Commande créée',
    detail: when(at('PENDING_PAYMENT') ?? order.createdAt),
    state: 'done',
  };
  const paid: Step = {
    key: 'paid',
    label: 'Paiement confirmé',
    detail: when(at('PAID') ?? order.paidAt),
    state: 'done',
  };
  const shipped = (state: 'done' | 'current'): Step => ({
    key: 'shipped',
    label: 'Expédiée',
    detail: state === 'done' ? when(at('SHIPPED')) : '—',
    state,
  });

  switch (order.status) {
    case 'PENDING_PAYMENT':
      return [
        created,
        verifying
          ? {
              key: 'pay',
              label: 'Paiement en cours de vérification',
              detail: 'Veuillez patienter',
              state: 'current',
            }
          : {
              key: 'pay',
              label: 'En attente de paiement',
              detail: order.expiresAt
                ? `Paiement attendu avant ${formatTime(order.expiresAt)}`
                : '—',
              state: 'current',
            },
        future('shipped', 'Expédiée'),
        future('delivered', 'Livrée'),
      ];
    case 'PAID':
      return [created, paid, shipped('current'), future('delivered', 'Livrée')];
    case 'SHIPPED':
      return [
        created,
        paid,
        shipped('done'),
        { key: 'delivered', label: 'Livrée', detail: '—', state: 'current' },
      ];
    case 'DELIVERED':
      return [
        created,
        paid,
        shipped('done'),
        { key: 'delivered', label: 'Livrée', detail: when(at('DELIVERED')), state: 'done' },
      ];
    case 'CANCELLED':
      return [
        created,
        {
          key: 'cancelled',
          label: order.paidAt ? 'Commande annulée et remboursée' : 'Commande annulée',
          detail: when(at('CANCELLED')),
          state: 'cancelled',
        },
        future('shipped', 'Expédiée'),
        future('delivered', 'Livrée'),
      ];
    case 'EXPIRED':
      return [
        created,
        {
          key: 'expired',
          label: 'Commande expirée',
          detail: when(at('EXPIRED')),
          state: 'expired',
        },
        future('shipped', 'Expédiée'),
        future('delivered', 'Livrée'),
      ];
  }
}
