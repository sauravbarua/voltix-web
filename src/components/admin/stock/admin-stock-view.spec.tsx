// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { InventoryPage } from '@/features/admin/stock/schemas';
import { AdminStockView } from './admin-stock-view';

const nav = vi.hoisted(() => ({ replace: vi.fn(), params: new URLSearchParams() }));
const api = vi.hoisted(() => ({ list: vi.fn(), change: vi.fn(), movements: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: nav.replace }),
  useSearchParams: () => nav.params,
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/admin/stock/api', () => ({
  listInventory: api.list,
  changeStock: api.change,
  listMovements: api.movements,
}));

const PAGE: InventoryPage = {
  items: [
    {
      variantId: 'v1',
      sku: 'APL-1',
      productId: 'p1',
      productName: 'iPhone 15',
      stockAvailable: 0,
      isActive: true,
    },
    {
      variantId: 'v2',
      sku: 'NOR-1',
      productId: 'p2',
      productName: 'Nordal Orbit',
      stockAvailable: 3,
      isActive: true,
    },
    {
      variantId: 'v3',
      sku: 'LG-1',
      productId: 'p3',
      productName: 'LG OLED',
      stockAvailable: 24,
      isActive: true,
    },
  ],
  page: 1,
  pageSize: 20,
  total: 3,
};

const openAdjust = async (sku: string) => {
  await screen.findByText('Nordal Orbit');
  fireEvent.click(screen.getByRole('button', { name: `Ajuster le stock de ${sku}` }));
};

beforeEach(() => {
  nav.replace.mockReset();
  nav.params = new URLSearchParams();
  api.list.mockReset().mockResolvedValue(PAGE);
  api.change.mockReset().mockResolvedValue({ variantId: 'v2', stockAvailable: 23 });
  api.movements.mockReset();
});
afterEach(cleanup);

describe('AdminStockView', () => {
  it('lists the variants with their status', async () => {
    render(<AdminStockView />);
    expect(await screen.findByText('iPhone 15')).toBeTruthy();
    expect(screen.getByText('Épuisé')).toBeTruthy();
    expect(screen.getByText('Stock faible')).toBeTruthy();
    expect(screen.getByText('OK')).toBeTruthy();
    expect(api.list).toHaveBeenCalledWith(expect.objectContaining({ page: 1, lowOnly: false }));
  });

  it('puts the low-stock filter in the URL', async () => {
    render(<AdminStockView />);
    await screen.findByText('iPhone 15');
    fireEvent.click(screen.getByLabelText('Stock faible uniquement'));
    expect(nav.replace).toHaveBeenCalledWith('/admin/stock?faible=1');
  });

  it('says so when nothing is low', async () => {
    nav.params = new URLSearchParams('faible=1');
    api.list.mockResolvedValue({ items: [], page: 1, pageSize: 20, total: 0 });
    render(<AdminStockView />);
    expect(await screen.findByText('Aucune variante en stock faible')).toBeTruthy();
    expect(api.list).toHaveBeenCalledWith(expect.objectContaining({ lowOnly: true }));
  });

  it('shows an error and loads again on retry', async () => {
    api.list.mockRejectedValueOnce(new Error('down'));
    render(<AdminStockView />);
    expect(await screen.findByText('Impossible de charger le stock')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('iPhone 15')).toBeTruthy();
  });

  it('opens the adjustment on the chosen variant and checks the fields', async () => {
    render(<AdminStockView />);
    await openAdjust('NOR-1');
    expect((screen.getByLabelText('Variante') as HTMLSelectElement).value).toBe('v2');
    expect(screen.getByText('Disponible actuellement : 3')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(screen.getByText('Saisissez une quantité entière, positive ou négative.')).toBeTruthy();
    expect(screen.getByText('Le motif est obligatoire.')).toBeTruthy();
    expect(api.change).not.toHaveBeenCalled();
  });

  it('receives stock, closes and loads the list again', async () => {
    render(<AdminStockView />);
    await openAdjust('NOR-1');
    fireEvent.change(screen.getByLabelText(/^Variation de quantité/), { target: { value: '20' } });
    fireEvent.change(screen.getByLabelText(/^Motif/), {
      target: { value: 'Réception fournisseur' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() =>
      expect(api.change).toHaveBeenCalledWith('v2', {
        type: 'RECEIPT',
        quantity: 20,
        reason: 'Réception fournisseur',
      }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(api.list).toHaveBeenCalledTimes(2));
  });

  it('keeps the dialog open when the stock would go negative', async () => {
    api.change.mockRejectedValue(
      Object.assign(new Error('x'), { status: 409, code: 'INSUFFICIENT_STOCK' }),
    );
    render(<AdminStockView />);
    await openAdjust('NOR-1');
    fireEvent.change(screen.getByLabelText(/^Variation de quantité/), { target: { value: '-9' } });
    fireEvent.change(screen.getByLabelText(/^Motif/), { target: { value: 'Casse' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Le stock ne peut pas devenir négatif.')).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('shows the movement history of a variant', async () => {
    api.movements.mockResolvedValue({
      items: [
        {
          id: 'm1',
          delta: -2,
          type: 'RESERVE',
          reason: null,
          orderId: 'o1',
          actorUserId: null,
          createdAt: '2026-12-17T08:14:00.000Z',
        },
      ],
      page: 1,
      pageSize: 20,
      total: 1,
    });
    render(<AdminStockView />);
    await screen.findByText('Nordal Orbit');
    fireEvent.click(screen.getByRole('button', { name: 'Historique des mouvements de NOR-1' }));
    expect(await screen.findByText('Réservation')).toBeTruthy();
    expect(screen.getByText('−2')).toBeTruthy();
    expect(screen.getByText('Système')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Voir la commande' }).getAttribute('href')).toBe(
      '/admin/commandes/o1',
    );
    expect(api.movements).toHaveBeenCalledWith('v2', expect.objectContaining({ page: 1 }));
  });
});
