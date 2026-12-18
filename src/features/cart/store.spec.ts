// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeCart, makeLine } from './fixtures';

const api = vi.hoisted(() => ({
  getCart: vi.fn(),
  addToCart: vi.fn(),
  setLineQuantity: vi.fn(),
  removeFromCart: vi.fn(),
}));
vi.mock('./api', () => api);

import { addItem, changeQuantity, getCartState, removeLine, resetCart, syncCart } from './store';

describe('cart store', () => {
  beforeEach(() => {
    resetCart();
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('makes no request for a guest who never added anything', () => {
    syncCart(null);
    expect(getCartState().status).toBe('ready');
    expect(getCartState().cart).toBeNull();
    expect(api.getCart).not.toHaveBeenCalled();
  });

  it('loads the cart of a guest who has the marker', async () => {
    window.localStorage.setItem('voltix.cart', '1');
    const cart = makeCart();
    api.getCart.mockResolvedValue(cart);
    syncCart(null);
    await vi.waitFor(() => expect(getCartState().cart).toEqual(cart));
  });

  it('loads the cart of a signed-in user', async () => {
    const cart = makeCart([makeLine({ quantity: 2 })]);
    api.getCart.mockResolvedValue(cart);
    syncCart('user-1');
    await vi.waitFor(() => expect(getCartState().cart).toEqual(cart));
    expect(api.getCart).toHaveBeenCalledTimes(1);
  });

  it('adds a line, publishes the cart and remembers the visitor', async () => {
    const cart = makeCart([makeLine({ quantity: 2 })]);
    api.addToCart.mockResolvedValue(cart);
    await addItem('variant-1', 2);
    expect(api.addToCart).toHaveBeenCalledWith('variant-1', 2);
    expect(getCartState().cart).toEqual(cart);
    expect(getCartState().busy).toBe(false);
    expect(window.localStorage.getItem('voltix.cart')).toBe('1');
  });

  it('changes a quantity and removes a line', async () => {
    api.setLineQuantity.mockResolvedValue(makeCart([makeLine({ quantity: 3 })]));
    await changeQuantity('line-1', 3);
    expect(api.setLineQuantity).toHaveBeenCalledWith('line-1', 3);
    expect(getCartState().cart?.lines[0]?.quantity).toBe(3);

    api.removeFromCart.mockResolvedValue(makeCart([]));
    await removeLine('line-1');
    expect(api.removeFromCart).toHaveBeenCalledWith('line-1');
    expect(getCartState().cart?.lines).toEqual([]);
  });
});
