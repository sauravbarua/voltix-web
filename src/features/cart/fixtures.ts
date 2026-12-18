import type { Cart, CartLine } from './schemas';

export function makeLine(overrides: Partial<CartLine> = {}): CartLine {
  return {
    id: 'line-1',
    variantId: 'variant-1',
    productId: 'product-1',
    productName: 'Câble HDMI',
    productSlug: 'cable-hdmi',
    variantLabel: 'Longueur : 2 m',
    sku: 'SKU-1',
    image: null,
    unitPriceCents: 999,
    compareAtPriceCents: null,
    priceChanged: false,
    quantity: 1,
    lineTotalCents: 999,
    availability: 'IN_STOCK',
    availableQuantity: null,
    issue: null,
    ...overrides,
  };
}

export function makeCart(
  lines: CartLine[] = [makeLine()],
  totals: Partial<Cart['totals']> = {},
): Cart {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  return {
    id: 'cart-1',
    lines,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    totals: {
      subtotalCents: subtotal,
      shippingCents: 490,
      vatIncludedCents: Math.round((subtotal + 490) / 6),
      totalCents: subtotal + 490,
      freeShippingRemainingCents: Math.max(0, 5000 - subtotal),
      ...totals,
    },
  };
}
