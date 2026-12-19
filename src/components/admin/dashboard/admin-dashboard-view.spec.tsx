// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardData } from '@/features/admin/dashboard/api';
import type { AdminStats } from '@/features/admin/dashboard/schemas';
import { AdminDashboardView } from './admin-dashboard-view';

const nav = vi.hoisted(() => ({ replace: vi.fn(), params: new URLSearchParams() }));
const api = vi.hoisted(() => ({ load: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: nav.replace }),
  useSearchParams: () => nav.params,
}));
vi.mock('@/features/admin/dashboard/api', () => ({ loadDashboard: api.load }));

const stats = (revenueCents: number, orders: number): AdminStats => ({
  from: '2026-12-15',
  to: '2026-12-17',
  totals: { revenueCents, orders, newCustomers: 2 },
  days: [
    {
      date: '2026-12-15',
      revenueCents: Math.round(revenueCents * 0.3),
      orders: 3,
      newCustomers: 1,
    },
    {
      date: '2026-12-16',
      revenueCents: Math.round(revenueCents * 0.4),
      orders: 4,
      newCustomers: 1,
    },
    {
      date: '2026-12-17',
      revenueCents: Math.round(revenueCents * 0.3),
      orders: 3,
      newCustomers: 0,
    },
  ],
  ordersByStatus: {
    PENDING_PAYMENT: 1,
    PAID: 3,
    SHIPPED: 2,
    DELIVERED: 4,
    CANCELLED: 0,
    EXPIRED: 0,
  },
  topProducts: [
    { id: 'p1', name: 'iPhone 15', slug: 'iphone-15', units: 12, revenueCents: 900000 },
  ],
  topCategories: [],
  topBrands: [],
  lowStockCount: 2,
  hiddenReviewsCount: 0,
});

const DATA: DashboardData = {
  current: stats(1_000_000, 10),
  previous: stats(800_000, 8),
  lowStock: {
    items: [
      {
        variantId: 'v1',
        sku: 'NOR-1',
        productId: 'p2',
        productName: 'Nordal Orbit',
        stockAvailable: 1,
        isActive: true,
      },
      {
        variantId: 'v2',
        sku: 'LG-1',
        productId: 'p3',
        productName: 'LG OLED',
        stockAvailable: 0,
        isActive: true,
      },
    ],
    page: 1,
    pageSize: 20,
    total: 2,
  },
};

beforeEach(() => {
  nav.replace.mockReset();
  nav.params = new URLSearchParams();
  api.load.mockReset().mockResolvedValue(DATA);
});
afterEach(cleanup);

describe('AdminDashboardView', () => {
  it('shows the indicators, the trends and the lists', async () => {
    render(<AdminDashboardView />);
    expect(await screen.findByText('Panier moyen')).toBeTruthy();
    expect(screen.getByText('Produits en stock faible')).toBeTruthy();
    expect(screen.getAllByText('+25,0 %')).toHaveLength(2);
    expect(screen.getByText('0 %')).toBeTruthy();
    expect(screen.getByText('iPhone 15')).toBeTruthy();
    expect(screen.getByText('Nordal Orbit')).toBeTruthy();
    expect(screen.getByText('1 dispo.')).toBeTruthy();
    expect(screen.getByText('Épuisé')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Voir le stock' }).getAttribute('href')).toBe(
      '/admin/stock?faible=1',
    );
    expect(api.load).toHaveBeenCalledWith(30, expect.anything());
  });

  it('puts the period in the URL', async () => {
    render(<AdminDashboardView />);
    await screen.findByText('Panier moyen');
    expect(screen.getByRole('button', { name: '30 jours' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: '7 jours' }));
    expect(nav.replace).toHaveBeenCalledWith('/admin?periode=7');
  });

  it('loads the period named in the URL', async () => {
    nav.params = new URLSearchParams('periode=90');
    render(<AdminDashboardView />);
    await screen.findByText('Panier moyen');
    expect(api.load).toHaveBeenCalledWith(90, expect.anything());
    expect(screen.getByRole('button', { name: '90 jours' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('says so when the period has no order', async () => {
    api.load.mockResolvedValue({ ...DATA, current: stats(0, 0) });
    render(<AdminDashboardView />);
    expect(await screen.findByText('Pas encore de données')).toBeTruthy();
  });

  it('shows an error and loads again on retry', async () => {
    api.load.mockRejectedValueOnce(new Error('down'));
    render(<AdminDashboardView />);
    expect(await screen.findByText('Impossible de charger les statistiques')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('Panier moyen')).toBeTruthy();
  });
});
