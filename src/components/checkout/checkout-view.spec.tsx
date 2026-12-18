// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCart } from '@/features/cart/fixtures';
import type { Address } from '@/features/checkout/schemas';

import { CheckoutView } from './checkout-view';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  fetchCheckoutCart: vi.fn(),
  fetchAddresses: vi.fn(),
  placeOrder: vi.fn(),
  createAddress: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('@/features/checkout/api', () => ({
  fetchCheckoutCart: mocks.fetchCheckoutCart,
  fetchAddresses: mocks.fetchAddresses,
  placeOrder: mocks.placeOrder,
  createAddress: mocks.createAddress,
}));

const address = (overrides: Partial<Address> = {}): Address => ({
  id: 'a1',
  label: null,
  firstName: 'Camille',
  lastName: 'Martin',
  line1: '12 rue de la Paix',
  line2: null,
  postalCode: '75002',
  city: 'Paris',
  country: 'FR',
  phone: '+33612345678',
  isDefault: true,
  ...overrides,
});

const result = {
  order: { id: 'o1', number: 'VX-1' },
  checkoutUrl: 'https://checkout.stripe.com/c/pay/x',
};
const payButton = () => screen.findByRole('button', { name: /Payer/ });

beforeEach(() => {
  mocks.fetchCheckoutCart.mockResolvedValue(makeCart());
  mocks.fetchAddresses.mockResolvedValue([
    address(),
    address({ id: 'a2', firstName: 'Paul', isDefault: false }),
  ]);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('CheckoutView', () => {
  it('pays with the default address and follows the Stripe URL', async () => {
    mocks.placeOrder.mockResolvedValue(result);
    const redirect = vi.fn();
    render(<CheckoutView cloudName="demo" redirect={redirect} />);
    const button = await payButton();
    expect(
      (screen.getByRole('radio', { name: /Camille Martin/ }) as HTMLInputElement).checked,
    ).toBe(true);
    fireEvent.click(button);
    await waitFor(() => expect(redirect).toHaveBeenCalledWith(result.checkoutUrl));
    expect(mocks.placeOrder).toHaveBeenCalledWith('a1', expect.any(String));
  });

  it('sends an empty cart back to the cart page', async () => {
    mocks.fetchCheckoutCart.mockResolvedValue({ ...makeCart(), lines: [] });
    render(<CheckoutView cloudName="demo" />);
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith('/panier'));
  });

  it('asks for an address first when none is saved', async () => {
    mocks.fetchAddresses.mockResolvedValue([]);
    render(<CheckoutView cloudName="demo" />);
    expect(
      await screen.findByRole('heading', { name: 'Ajoutez une adresse de livraison' }),
    ).toBeTruthy();
    expect((await payButton()).hasAttribute('disabled')).toBe(true);
  });

  it('blocks payment when the e-mail address is not verified', async () => {
    mocks.placeOrder.mockRejectedValue(
      Object.assign(new Error('x'), { status: 403, code: 'EMAIL_NOT_VERIFIED' }),
    );
    render(<CheckoutView cloudName="demo" />);
    fireEvent.click(await payButton());
    expect(await screen.findByText(/n’est pas vérifiée/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Vérifier mon e-mail' })).toBeTruthy();
    expect((await payButton()).hasAttribute('disabled')).toBe(true);
  });

  it('blocks payment when an item is out of stock', async () => {
    const cart = makeCart();
    mocks.fetchCheckoutCart.mockResolvedValue({
      ...cart,
      lines: cart.lines.map((line) => ({ ...line, issue: 'UNAVAILABLE' as const })),
    });
    render(<CheckoutView cloudName="demo" />);
    expect(await screen.findByText(/n’est plus disponible/)).toBeTruthy();
    expect((await payButton()).hasAttribute('disabled')).toBe(true);
    expect(mocks.placeOrder).not.toHaveBeenCalled();
  });
});
