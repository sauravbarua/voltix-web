// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminProductSummary } from '@/features/admin/products/schemas';
import { AdminProductsView } from './admin-products-view';

const nav = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn(), search: '' }));
const api = vi.hoisted(() => ({ list: vi.fn(), categories: vi.fn(), change: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: nav.push, replace: nav.replace }),
  useSearchParams: () => new URLSearchParams(nav.search),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/admin/products/api', () => ({
  listAdminProducts: api.list,
  listAdminCategoryOptions: api.categories,
  changeProductStatus: api.change,
}));

const PHONES = '11111111-1111-4111-8111-111111111111';
const SMARTPHONES = '22222222-2222-4222-8222-222222222222';

const active: AdminProductSummary = {
  id: 'p1',
  slug: 'galaxy-aria',
  name: 'Galaxy Aria',
  status: 'ACTIVE',
  brand: { id: 'b1', name: 'Nova' },
  category: { id: SMARTPHONES, name: 'Smartphones' },
  minPriceCents: 72900,
  variantCount: 3,
  updatedAt: '2026-12-01T10:00:00.000Z',
};
const archived: AdminProductSummary = {
  id: 'p2',
  slug: 'casque-ondes',
  name: 'Casque Ondes',
  status: 'ARCHIVED',
  brand: { id: 'b2', name: 'Sonia' },
  category: { id: 'c2', name: 'Audio' },
  minPriceCents: 12900,
  variantCount: 1,
  updatedAt: '2026-11-01T10:00:00.000Z',
};

const pageOf = (items: AdminProductSummary[]) => ({
  items,
  page: 1,
  pageSize: 20,
  total: items.length,
});

beforeEach(() => {
  nav.search = '';
  nav.replace.mockReset();
  api.list.mockReset().mockResolvedValue(pageOf([active, archived]));
  api.categories.mockReset().mockResolvedValue([
    { id: PHONES, parentId: null, name: 'Téléphonie' },
    { id: SMARTPHONES, parentId: PHONES, name: 'Smartphones' },
  ]);
  api.change.mockReset().mockResolvedValue(undefined);
});
afterEach(cleanup);

describe('AdminProductsView', () => {
  it('lists the products with their price, variants and status', async () => {
    render(<AdminProductsView />);
    await screen.findByText('Galaxy Aria');
    const table = within(screen.getByRole('table'));
    expect(table.getByText(/729,00/)).toBeTruthy();
    expect(table.getByText('Nova · 3 variantes')).toBeTruthy();
    expect(table.getByText('Actif')).toBeTruthy();
    expect(table.getByText('Archivé')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Modifier Galaxy Aria' }).getAttribute('href')).toBe(
      '/admin/produits/p1',
    );
    expect(screen.getByRole('link', { name: 'Voir sur la boutique : Galaxy Aria' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Voir sur la boutique : Casque Ondes' })).toBeNull();
    expect(screen.getByText('2 produits')).toBeTruthy();
  });

  it('shows the empty state, with a way out when filters are set', async () => {
    nav.search = 'statut=DRAFT';
    api.list.mockResolvedValue(pageOf([]));
    render(<AdminProductsView />);
    await screen.findByText('Aucun produit trouvé');
    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser les filtres' }));
    expect(nav.replace).toHaveBeenCalledWith('/admin/produits');
  });

  it('shows an error that can be retried', async () => {
    api.list.mockRejectedValueOnce(new Error('boom'));
    render(<AdminProductsView />);
    await screen.findByText('Impossible de charger les produits');
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    await screen.findByText('Galaxy Aria');
    expect(api.list).toHaveBeenCalledTimes(2);
  });

  it('asks for the page, search and filters found in the URL', async () => {
    nav.search = `page=2&q=casque&statut=ACTIVE&categorie=${SMARTPHONES}`;
    render(<AdminProductsView />);
    await screen.findByText('Galaxy Aria');
    expect(api.list.mock.calls[0]?.[0]).toEqual({
      page: 2,
      q: 'casque',
      status: 'ACTIVE',
      categoryId: SMARTPHONES,
    });
  });

  it('puts a typed search in the URL after a short pause', async () => {
    render(<AdminProductsView />);
    await screen.findByText('Galaxy Aria');
    fireEvent.change(screen.getByLabelText('Rechercher un produit'), {
      target: { value: 'casque' },
    });
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith('/admin/produits?q=casque'), {
      timeout: 1500,
    });
  });

  it('filters by category and by status', async () => {
    render(<AdminProductsView />);
    await screen.findByText('Galaxy Aria');
    await screen.findByRole('option', { name: 'Téléphonie › Smartphones' });
    fireEvent.change(screen.getByLabelText('Catégorie'), { target: { value: SMARTPHONES } });
    expect(nav.replace).toHaveBeenLastCalledWith(`/admin/produits?categorie=${SMARTPHONES}`);
    fireEvent.change(screen.getByLabelText('Statut'), { target: { value: 'DRAFT' } });
    expect(nav.replace).toHaveBeenLastCalledWith('/admin/produits?statut=DRAFT');
  });

  it('archives a product after a confirmation, then reloads the list', async () => {
    render(<AdminProductsView />);
    await screen.findByText('Galaxy Aria');
    fireEvent.click(screen.getByRole('button', { name: 'Archiver Galaxy Aria' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Archiver' }));
    await waitFor(() => expect(api.change).toHaveBeenCalledWith('p1', 'ARCHIVED'));
    await waitFor(() => expect(api.list).toHaveBeenCalledTimes(2));
  });

  it('reactivates an archived product at once', async () => {
    render(<AdminProductsView />);
    await screen.findByText('Casque Ondes');
    fireEvent.click(screen.getByRole('button', { name: 'Réactiver Casque Ondes' }));
    await waitFor(() => expect(api.change).toHaveBeenCalledWith('p2', 'ACTIVE'));
  });
});
