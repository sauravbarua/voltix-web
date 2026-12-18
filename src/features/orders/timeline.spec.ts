import { describe, expect, it } from 'vitest';

import { makeOrder } from './fixtures';
import { buildSteps } from './timeline';

const pending = makeOrder({
  status: 'PENDING_PAYMENT',
  paidAt: null,
  expiresAt: '2026-12-12T08:44:00.000Z',
  timeline: [{ status: 'PENDING_PAYMENT', at: '2026-12-12T08:14:00.000Z' }],
  canCancel: true,
});

describe('buildSteps', () => {
  it('waits for payment, with the deadline', () => {
    const steps = buildSteps(pending);
    expect(steps.map((step) => step.label)).toEqual([
      'Commande créée',
      'En attente de paiement',
      'Expédiée',
      'Livrée',
    ]);
    expect(steps[1]?.detail).toBe('Paiement attendu avant 09:44');
    expect(steps[1]?.state).toBe('current');
  });

  it('shows the verification step after the return from Stripe', () => {
    expect(buildSteps(pending, true)[1]?.label).toBe('Paiement en cours de vérification');
  });

  it('marks every step as done once delivered', () => {
    const steps = buildSteps(
      makeOrder({
        status: 'DELIVERED',
        timeline: [
          { status: 'PENDING_PAYMENT', at: '2026-12-12T08:14:00.000Z' },
          { status: 'PAID', at: '2026-12-12T08:16:00.000Z' },
          { status: 'SHIPPED', at: '2026-12-13T09:40:00.000Z' },
          { status: 'DELIVERED', at: '2026-12-16T13:20:00.000Z' },
        ],
      }),
    );
    expect(steps.every((step) => step.state === 'done')).toBe(true);
    expect(steps[3]?.detail).toBe('16 déc. 2026, 14:20');
  });

  it('only talks about a refund when the order had been paid', () => {
    const cancelled = {
      status: 'CANCELLED' as const,
      timeline: [{ status: 'CANCELLED', at: '2026-12-12T10:02:00.000Z' }],
    };
    expect(buildSteps(makeOrder({ ...cancelled, paidAt: null }))[1]?.label).toBe(
      'Commande annulée',
    );
    expect(buildSteps(makeOrder(cancelled))[1]?.label).toBe('Commande annulée et remboursée');
  });
});
