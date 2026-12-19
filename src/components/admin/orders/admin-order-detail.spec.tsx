// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AdminOrder } from '@/features/admin/orders/schemas';

import { AdminOrderDetail } from './admin-order-detail';

const mocks = vi.hoisted(() => ({
  fetchAdminOrder: vi.fn(),
  shipOrder: vi.fn(),
  deliverOrder: vi.fn(),
  replace: vi.fn(),
}));

vi.mock('@/features/admin/orders/api', () => ({
  fetchAdminOrder: mocks.fetchAdminOrder,
  shipOrder: mocks.shipOrder,
  deliverOrder: mocks.deliverOrder,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));

const order = (status: AdminOrder['status']): AdminOrder => ({
  id: 'o1',
  number: 'VX-2026-004218',
  status,
  createdAt: '2026-12-12T09:14:00.000Z',
  expiresAt: null,
  paidAt: '2026-12-12T09:16:00.000Z',
  items: [
    {
      id: 'i1',
      productName: 'WH-1000XM5 Casque sans fil',
      productSlug: 'wh-1000xm5',
      variantLabel: 'Noir',
      sku: 'SON-WH1000XM5-NOI',
      image: null,
      unitPriceCents: 32999,
      quantity: 1,
      lineTotalCents: 32999,
      canReview: false,
    },
  ],
  subtotalCents: 32999,
  shippingCents: 0,
  vatIncludedCents: 5500,
  totalCents: 32999,
  shippingAddress: {
    firstName: 'Camille',
    lastName: 'Martin',
    line1: '14 rue des Lilas',
    line2: null,
    postalCode: '75011',
    city: 'Paris',
    country: 'FR',
    phone: '+33612345678',
  },
  timeline: [
    { status: 'PENDING_PAYMENT', at: '2026-12-12T09:14:00.000Z' },
    { status: 'PAID', at: '2026-12-12T09:16:00.000Z' },
  ],
  tracking: null,
  canCancel: false,
  email: 'camille.martin@exemple.fr',
  customer: { id: 'u1', firstName: 'Camille', lastName: 'Martin' },
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AdminOrderDetail', () => {
  it('shows the order with the customer and a link to their orders', async () => {
    mocks.fetchAdminOrder.mockResolvedValue(order('PAID'));
    render(<AdminOrderDetail id="o1" cloudName="demo" />);
    expect(await screen.findByRole('heading', { level: 1 })).toBeTruthy();
    expect(screen.getByText('camille.martin@exemple.fr')).toBeTruthy();
    expect(screen.getByText('Réf. SON-WH1000XM5-NOI')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Voir ses commandes' }).getAttribute('href')).toBe(
      '/admin/commandes?search=camille.martin%40exemple.fr',
    );
  });

  it('ships a paid order with the typed carrier, then offers the delivery', async () => {
    mocks.fetchAdminOrder.mockResolvedValue(order('PAID'));
    mocks.shipOrder.mockResolvedValue(order('SHIPPED'));
    render(<AdminOrderDetail id="o1" cloudName="demo" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Marquer comme expédiée' }));
    fireEvent.change(screen.getByLabelText(/Transporteur/), { target: { value: ' Colissimo ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmer l’expédition' }));
    await waitFor(() =>
      expect(mocks.shipOrder).toHaveBeenCalledWith('o1', { carrier: 'Colissimo' }),
    );
    expect(await screen.findByRole('button', { name: 'Marquer comme livrée' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Marquer comme expédiée' })).toBeNull();
  });

  it('says so when another admin changed the status first', async () => {
    mocks.fetchAdminOrder.mockResolvedValue(order('PAID'));
    mocks.shipOrder.mockRejectedValue(
      Object.assign(new Error('conflict'), { status: 409, code: 'INVALID_ORDER_TRANSITION' }),
    );
    render(<AdminOrderDetail id="o1" cloudName="demo" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Marquer comme expédiée' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmer l’expédition' }));
    expect(await screen.findByText(/vient de changer/)).toBeTruthy();
  });
});
