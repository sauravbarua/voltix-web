// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { makeOrder } from '@/features/orders/fixtures';

import { OrdersList } from './orders-list';

const mocks = vi.hoisted(() => ({ replace: vi.fn(), fetchOrders: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('@/features/orders/api', () => ({ fetchOrders: mocks.fetchOrders }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('OrdersList', () => {
  it('lists the orders with their status and a link to each one', async () => {
    mocks.fetchOrders.mockResolvedValue({
      items: [
        makeOrder({ id: 'o1', number: 'VX-1' }),
        makeOrder({ id: 'o2', number: 'VX-2', status: 'PENDING_PAYMENT', paidAt: null }),
      ],
      page: 1,
      pageSize: 10,
      total: 2,
    });
    render(<OrdersList page={1} cloudName="demo" />);
    expect(await screen.findByText('N° VX-1')).toBeTruthy();
    expect(screen.getByText('Payée')).toBeTruthy();
    expect(screen.getByText('En attente de paiement')).toBeTruthy();
    const link = screen.getByRole('link', { name: 'Voir la commande VX-1' });
    expect(link.getAttribute('href')).toBe('/compte/commandes/o1');
  });

  it('shows the empty state when there is no order', async () => {
    mocks.fetchOrders.mockResolvedValue({ items: [], page: 1, pageSize: 10, total: 0 });
    render(<OrdersList page={1} cloudName="demo" />);
    expect(await screen.findByText('Aucune commande pour le moment')).toBeTruthy();
  });

  it('shows an error and loads again on retry', async () => {
    mocks.fetchOrders.mockRejectedValueOnce(
      Object.assign(new Error('x'), { status: 500, code: 'INTERNAL' }),
    );
    mocks.fetchOrders.mockResolvedValue({ items: [], page: 1, pageSize: 10, total: 0 });
    render(<OrdersList page={1} cloudName="demo" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Réessayer' }));
    await waitFor(() => expect(mocks.fetchOrders).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Aucune commande pour le moment')).toBeTruthy();
  });
});
