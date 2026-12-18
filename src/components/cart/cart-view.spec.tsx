// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeCart, makeLine } from '@/features/cart/fixtures';
import type { CartState } from '@/features/cart/store';

const mocks = vi.hoisted(() => ({
  cart: { status: 'ready', cart: null, busy: false } as CartState,
  session: { status: 'out' } as
    { status: 'out' } | { status: 'user'; user: { id: string; firstName: string } },
  changeQuantity: vi.fn(),
  removeLine: vi.fn(),
  retryCart: vi.fn(),
}));

vi.mock('@/features/cart/store', () => ({
  useCart: () => mocks.cart,
  changeQuantity: mocks.changeQuantity,
  removeLine: mocks.removeLine,
  retryCart: mocks.retryCart,
}));
vi.mock('@/features/auth/session', () => ({ useSession: () => mocks.session }));

import { CartView } from './cart-view';

const lines = [
  makeLine({ id: 'l1', productName: 'Câble HDMI', priceChanged: true }),
  makeLine({
    id: 'l2',
    productName: 'Chargeur USB-C',
    quantity: 2,
    availableQuantity: 1,
    issue: 'QUANTITY_EXCEEDS_STOCK',
  }),
  makeLine({
    id: 'l3',
    productName: 'Switch OLED',
    availability: 'OUT_OF_STOCK',
    availableQuantity: 0,
    issue: 'UNAVAILABLE',
  }),
];

function show(state: Partial<CartState>) {
  mocks.cart = { status: 'ready', cart: null, busy: false, ...state };
  return render(<CartView cloudName={undefined} />);
}

describe('CartView', () => {
  beforeEach(() => {
    mocks.session = { status: 'out' };
    vi.clearAllMocks();
  });
  afterEach(() => cleanup());

  it('shows the lines and the number of articles', () => {
    show({ cart: makeCart(lines) });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Mon panier (4 articles)');
    expect(screen.getByRole('heading', { name: 'Câble HDMI' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Switch OLED' })).toBeTruthy();
  });

  it('explains the three kinds of problem', () => {
    show({ cart: makeCart(lines) });
    expect(screen.getByText('Prix modifié depuis votre dernière visite.')).toBeTruthy();
    expect(screen.getByText(/Quantité supérieure au stock : 1 disponible\./)).toBeTruthy();
    expect(screen.getByText(/Indisponible : ce produit n’est plus en stock/)).toBeTruthy();
  });

  it('shows the empty cart', () => {
    show({ cart: makeCart([]) });
    expect(screen.getByText('Votre panier est vide')).toBeTruthy();
  });

  it('offers to try again when the cart cannot be loaded', () => {
    show({ status: 'error', cart: null });
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(mocks.retryCart).toHaveBeenCalledTimes(1);
  });

  it('removes a line and changes a quantity', () => {
    mocks.removeLine.mockResolvedValue(undefined);
    mocks.changeQuantity.mockResolvedValue(undefined);
    show({ cart: makeCart(lines) });
    fireEvent.click(screen.getByRole('button', { name: 'Retirer Câble HDMI du panier' }));
    expect(mocks.removeLine).toHaveBeenCalledWith('l1');
    fireEvent.click(screen.getByRole('button', { name: 'Augmenter la quantité de Câble HDMI' }));
    expect(mocks.changeQuantity).toHaveBeenCalledWith('l1', 2);
  });

  it('asks a guest to sign in before ordering', () => {
    show({ cart: makeCart([makeLine()]) });
    const link = screen.getByRole('link', { name: 'Se connecter pour commander' });
    expect(link.getAttribute('href')).toBe('/connexion?next=%2Fpanier');
  });

  it('lets a signed-in user order, unless a quantity exceeds the stock', () => {
    mocks.session = { status: 'user', user: { id: 'u1', firstName: 'Léa' } };
    const { unmount } = show({ cart: makeCart([makeLine()]) });
    expect(screen.getByRole('link', { name: 'Passer la commande' }).getAttribute('href')).toBe(
      '/commande',
    );
    unmount();

    show({ cart: makeCart(lines) });
    const button = screen.getByRole('button', { name: 'Passer la commande' });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole('link', { name: 'Passer la commande' })).toBeNull();
  });
});
