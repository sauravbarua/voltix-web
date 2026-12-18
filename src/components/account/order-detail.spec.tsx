// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { makeOrder } from '@/features/orders/fixtures';

import { OrderDetail } from './order-detail';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  fetchOrder: vi.fn(),
  cancelOrder: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('@/features/orders/api', () => ({
  fetchOrder: mocks.fetchOrder,
  cancelOrder: mocks.cancelOrder,
}));

const pending = makeOrder({
  status: 'PENDING_PAYMENT',
  paidAt: null,
  expiresAt: '2026-12-12T08:44:00.000Z',
  timeline: [{ status: 'PENDING_PAYMENT', at: '2026-12-12T08:14:00.000Z' }],
  canCancel: true,
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('OrderDetail', () => {
  it('offers the invoice of a paid order', async () => {
    mocks.fetchOrder.mockResolvedValue(makeOrder());
    render(<OrderDetail id="o1" cloudName="demo" />);
    const link = await screen.findByRole('link', { name: /Télécharger la facture/ });
    expect(link.getAttribute('href')).toBe('/api/v1/orders/o1/invoice');
  });

  it('cancels an order waiting for payment after a confirmation', async () => {
    mocks.fetchOrder.mockResolvedValue(pending);
    mocks.cancelOrder.mockResolvedValue(
      makeOrder({
        status: 'CANCELLED',
        paidAt: null,
        canCancel: false,
        timeline: [{ status: 'CANCELLED', at: '2026-12-12T08:20:00.000Z' }],
      }),
    );
    render(<OrderDetail id="o1" cloudName="demo" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Annuler la commande' }));
    const dialog = screen.getByRole('alertdialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Annuler la commande' }));
    await waitFor(() => expect(mocks.cancelOrder).toHaveBeenCalledWith('o1'));
    expect(await screen.findByText('Annulée')).toBeTruthy();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('shows the verification notice after the return from Stripe', async () => {
    mocks.fetchOrder.mockResolvedValue(pending);
    render(<OrderDetail id="o1" cloudName="demo" returning />);
    expect(await screen.findByText('Paiement en cours de vérification…')).toBeTruthy();
  });

  it('thanks the customer once the payment is confirmed', async () => {
    mocks.fetchOrder.mockResolvedValue(makeOrder());
    render(<OrderDetail id="o1" cloudName="demo" returning />);
    expect(await screen.findByText(/Merci pour votre commande/)).toBeTruthy();
  });

  it('shows a clear message when the order does not exist', async () => {
    mocks.fetchOrder.mockRejectedValue(
      Object.assign(new Error('x'), { status: 404, code: 'NOT_FOUND' }),
    );
    render(<OrderDetail id="nope" cloudName="demo" />);
    expect(await screen.findByText('Impossible de charger cette commande')).toBeTruthy();
  });
});
