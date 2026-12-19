// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_PARAMS } from '@/features/admin/orders/query';
import type { AdminOrderPage } from '@/features/admin/orders/schemas';

import { AdminOrdersView } from './admin-orders-view';

const mocks = vi.hoisted(() => ({ fetchAdminOrders: vi.fn(), push: vi.fn(), replace: vi.fn() }));

vi.mock('@/features/admin/orders/api', () => ({ fetchAdminOrders: mocks.fetchAdminOrders }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
}));

const summary = (id: string, number: string, customerName: string) => ({
  id,
  number,
  status: 'PAID' as const,
  email: `${id}@exemple.fr`,
  customerName,
  itemCount: 1,
  totalCents: 129900,
  createdAt: '2026-12-17T09:14:00.000Z',
  paidAt: '2026-12-17T09:16:00.000Z',
  shippedAt: null,
  deliveredAt: null,
});

const page: AdminOrderPage = {
  items: [
    summary('o1', 'VX-2026-004230', 'Hugo Lambert'),
    summary('o2', 'VX-2026-004229', 'Inès Moreau'),
  ],
  page: 1,
  pageSize: 10,
  total: 2,
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AdminOrdersView', () => {
  it('lists the orders with a link to each one', async () => {
    mocks.fetchAdminOrders.mockResolvedValue(page);
    render(<AdminOrdersView params={DEFAULT_PARAMS} />);
    const link = await screen.findByRole('link', { name: 'VX-2026-004230' });
    expect(link.getAttribute('href')).toBe('/admin/commandes/o1');
    expect(screen.getByText('Inès Moreau')).toBeTruthy();
    expect(screen.getByText('2 commandes')).toBeTruthy();
  });

  it('puts the status in the URL when it changes', async () => {
    mocks.fetchAdminOrders.mockResolvedValue(page);
    render(<AdminOrdersView params={DEFAULT_PARAMS} />);
    await screen.findByText('Hugo Lambert');
    fireEvent.change(screen.getByLabelText('Statut'), { target: { value: 'SHIPPED' } });
    expect(mocks.push).toHaveBeenCalledWith('/admin/commandes?status=SHIPPED');
  });

  it('shows the empty state, and an error that can be retried', async () => {
    mocks.fetchAdminOrders.mockResolvedValueOnce({ ...page, items: [], total: 0 });
    const { unmount } = render(
      <AdminOrdersView params={{ ...DEFAULT_PARAMS, status: 'EXPIRED' }} />,
    );
    expect(await screen.findByText('Aucune commande trouvée')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Réinitialiser les filtres' }).getAttribute('href'),
    ).toBe('/admin/commandes');
    unmount();

    mocks.fetchAdminOrders.mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce(page);
    render(<AdminOrdersView params={DEFAULT_PARAMS} />);
    expect(await screen.findByText('Impossible de charger les commandes')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    await waitFor(() => expect(screen.getByText('Hugo Lambert')).toBeTruthy());
  });
});
